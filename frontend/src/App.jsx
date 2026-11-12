import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  // --- Estados para controlar o fluxo ---
  const [passo, setPasso] = useState(1); // 1: CPF, 2: Cadastro, 3: Bem-vindo
  const [cpf, setCpf] = useState('');
  const [formData, setFormData] = useState({
    nomeCompleto: '',
    telefone: '',
    interesses: '',
    ehAluno: false,
    ra: ''
  });
  const [mensagemFinal, setMensagemFinal] = useState('');
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // --- PASSO 1: Enviar CPF para o backend decidir o fluxo ---
  const handleCpfSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:3001/visita', { cpf });
      const { tipo, nome, mensagemGamificacao } = response.data;

      if (tipo === 'novo_usuario') {
        setPasso(2); // CPF não encontrado, ir para tela de cadastro
      } else {
        // Usuário encontrado! Ir para tela de boas-vindas
        setNomeUsuario(nome);
        setMensagemFinal(mensagemGamificacao);
        setPasso(3);
      }
    } catch (error) {
      alert('Erro ao comunicar com o servidor. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // --- PASSO 2: Enviar o formulário de um novo usuário ---
  const handleRegisterSubmit = async (e) => {
      e.preventDefault();
      setIsLoading(true);
      const payload = {
          cpf,
          ...formData,
          interesses: formData.interesses.split(',').map(item => item.trim()),
      };
      try {
          const response = await axios.post('http://localhost:3001/visita', payload);
          const { nome, mensagemGamificacao } = response.data;
          setNomeUsuario(nome);
          setMensagemFinal(mensagemGamificacao);
          setPasso(3); // Cadastro concluído, ir para tela de boas-vindas
      } catch (error) {
          alert('Erro ao registrar. Verifique os dados.');
      } finally {
          setIsLoading(false);
      }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };
  
  const resetFlow = () => {
      setCpf('');
      setPasso(1);
      setNomeUsuario('');
      setMensagemFinal('');
  }

  return (
    <div className="container">
      <header>
        <h1>SAVE POINT</h1>
        {passo !== 3 && <h2>Portal de Acesso</h2>}
      </header>
      <main className="card">
        {isLoading && <div className="loading">Carregando...</div>}

        {/* --- TELA 1: CAMPO DE CPF --- */}
        {passo === 1 && !isLoading && (
          <form onSubmit={handleCpfSubmit}>
            <label htmlFor="cpf">Digite seu CPF para entrar</label>
            <input
              type="text"
              id="cpf"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              placeholder="Apenas números..."
              required
            />
            <button type="submit">Avançar</button>
          </form>
        )}

        {/* --- TELA 2: FORMULÁRIO DE CADASTRO --- */}
        {passo === 2 && !isLoading && (
          <form onSubmit={handleRegisterSubmit}>
            <h3>Bem-vindo, novo aventureiro! Complete seu registro:</h3>
            <label htmlFor="nomeCompleto">Nome Completo</label>
            <input type="text" name="nomeCompleto" onChange={handleInputChange} required />
            
            <label htmlFor="telefone">Telefone</label>
            <input type="text" name="telefone" onChange={handleInputChange} required />

            <label htmlFor="interesses">Interesses (separe por vírgula)</label>
            <input type="text" name="interesses" placeholder="Cartas, Tabuleiro, RPG..." onChange={handleInputChange} />
            
            <div className="aluno-check">
              <input type="checkbox" name="ehAluno" id="ehAluno" checked={formData.ehAluno} onChange={handleInputChange} />
              <label htmlFor="ehAluno">Você é aluno?</label>
            </div>
            
            {formData.ehAluno && (
              <>
                <label htmlFor="ra">RA (Registro Acadêmico)</label>
                <input type="text" name="ra" onChange={handleInputChange} required />
              </>
            )}

            <button type="submit">Finalizar Cadastro</button>
          </form>
        )}

        {/* --- TELA 3: BEM-VINDO E GAMIFICAÇÃO --- */}
        {passo === 3 && !isLoading && (
          <div className="resultado">
            <h2>Olá, {nomeUsuario}!</h2>
            <p>Que bom te ver de novo!</p>
            <div className="mensagem gamificacao-msg">
              {mensagemFinal}
            </div>
            <button onClick={resetFlow}>Finalizar</button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;