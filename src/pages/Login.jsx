
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Utensils } from 'lucide-react'

export default function Login() {
  const { login, user, loading } = useAuth()

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErro('')
    setEnviando(true)

    try {
      await login(email, senha)
    } catch (error) {
      setErro(error.message)
    } finally {
      setEnviando(false)
    }
  }

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="login-container">
      <div className="login-card">

        <div style={{
          textAlign: 'center',
          color: '#166534'
        }}>
          <Utensils size={40} />
          <h1>NutriControl</h1>
        </div>

        <p style={{
          textAlign: 'center',
          marginBottom: '25px',
          color: '#64748b'
        }}>
          Controle Alimentar e Refeições
        </p>

        <form onSubmit={handleSubmit}>

          <label>E-mail</label>
          <input
            type="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Senha</label>
          <input
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={e => setSenha(e.target.value)}
            required
          />

          {erro && <div className="erro">{erro}</div>}

          <button disabled={enviando || loading}>
            {enviando
              ? 'Entrando...'
              : loading
                ? 'Carregando...'
                : 'Entrar'}
          </button>

        </form>
      </div>
    </div>
  )
}

