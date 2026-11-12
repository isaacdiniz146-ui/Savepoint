// --- index.js (A Nova Forja da Savepoint) ---

// 1. IMPORTAÇÕES
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const csv = require('csv-parser'); // Nosso novo leitor de pergaminhos .csv

// 2. CONFIGURAÇÃO
const app = express();
app.use(cors());
app.use(express.json());

const USUARIOS_DB = './usuarios.json';
const ALUNOS_CSV = './base_alunos.csv';

// 3. MEMÓRIA DO REINO (Carregando a base de alunos)
const baseAlunos = [];
fs.createReadStream(ALUNOS_CSV)
  .pipe(csv())
  .on('data', (data) => baseAlunos.push(data))
  .on('end', () => {
    console.log('📜 O Tomo da Academia foi lido e memorizado.');
  });

// 4. FUNÇÃO AUXILIAR: O MESTRE DA GUILDA (Lógica de Gamificação)
const checarGamificacao = (jogador) => {
  const visitas = jogador.contador_visitas;

  if (visitas === 5) {
    return "Parabéns! Você alcançou 5 visitas e ganhou um prêmio! Mostre esta tela no balcão para retirar o seu bombom. Continue jogando conosco!";
  }
  if (visitas === 15) {
    return "UAU! Você chegou a 15 visitas e desbloqueou uma recompensa épica: um bottom exclusivo! Resgate seu prêmio no balcão.";
  }
  // Mensagem de progresso para o próximo prêmio
  if (visitas > 1 && visitas < 5) {
    return `Visita registrada! Faltam apenas ${5 - visitas} visitas para você desbloquear seu próximo prêmio. Até a próxima!`;
  }
  if (visitas > 5 && visitas < 15) {
      return `Visita registrada! Faltam apenas ${15 - visitas} visitas para você desbloquear seu próximo prêmio. Até a próxima!`;
  }

  // Mensagem padrão
  return "Visita registrada! Lembre-se que aqui na Save Point suas visitas valem prêmios. Continue frequentando para ganhar!";
};


// 5. O GRANDE PORTAL: Endpoint Único `POST /visita`
app.post('/visita', (req, res) => {
  const { cpf, nomeCompleto, telefone, interesses, ehAluno, ra } = req.body;

  if (!cpf) {
    return res.status(400).json({ mensagem: "CPF é obrigatório para entrar no reino." });
  }

  const db = JSON.parse(fs.readFileSync(USUARIOS_DB, 'utf-8'));

  // --- CENÁRIO A: É um novo aventureiro se registrando? ---
  if (nomeCompleto) {
    const novoJogador = {
      cpf,
      nomeCompleto,
      telefone,
      interesses: interesses || [],
      ehAluno: ehAluno || false,
      ra: ra || null,
      contador_visitas: 1, // Primeira visita!
      dataCriacao: new Date().toISOString()
    };
    db.jogadores.push(novoJogador);
    fs.writeFileSync(USUARIOS_DB, JSON.stringify(db, null, 2));
    
    return res.status(201).json({
        tipo: 'novo_usuario_criado',
        nome: novoJogador.nomeCompleto,
        mensagemGamificacao: "Sua primeira visita foi registrada! Bem-vindo à Save Point. Suas próximas visitas podem render prêmios!"
    });
  }

  // --- LÓGICA DE LOGIN/CHECK-IN ---
  
  // É um aluno da base?
  const alunoInfo = baseAlunos.find(aluno => aluno.CPF === cpf);
  if (alunoInfo) {
    let jogador = db.jogadores.find(j => j.cpf === cpf);
    if (!jogador) { // Se é a primeira vez dele no app, mas é aluno
      jogador = { cpf, nomeCompleto: alunoInfo.NOME, ra: alunoInfo.RA, contador_visitas: 0, ehAluno: true };
      db.jogadores.push(jogador);
    }
    jogador.contador_visitas++; // Incrementa a visita
    fs.writeFileSync(USUARIOS_DB, JSON.stringify(db, null, 2));

    return res.status(200).json({
      tipo: 'aluno_existente',
      nome: jogador.nomeCompleto,
      mensagemGamificacao: checarGamificacao(jogador)
    });
  }

  // É um visitante já cadastrado?
  let visitante = db.jogadores.find(j => j.cpf === cpf);
  if (visitante) {
    visitante.contador_visitas++; // Incrementa a visita
    fs.writeFileSync(USUARIOS_DB, JSON.stringify(db, null, 2));

    return res.status(200).json({
      tipo: 'visitante_existente',
      nome: visitante.nomeCompleto,
      mensagemGamificacao: checarGamificacao(visitante)
    });
  }

  // Se chegou até aqui, não está em nenhuma base. É um novo usuário.
  return res.status(200).json({ tipo: 'novo_usuario' });
});


// 6. INICIALIZAÇÃO
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🔥 O Grande Portal da Savepoint está aberto na porta ${PORT}!`);
});