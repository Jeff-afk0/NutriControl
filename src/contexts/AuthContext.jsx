
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    let versao = 0

    async function carregarUsuario(session) {
      const atual = ++versao
      const usuario = session?.user ?? null

      if (!ativo) return

      setLoading(true)
      setUser(usuario)
      setPerfil(null)
      setErro('')

      try {
        if (usuario) {
          const { data, error } = await supabase
            .from('perfis')
            .select('*')
            .eq('user_id', usuario.id)
            .single()

          if (error) throw error

          if (ativo && atual === versao) {
            setPerfil(data)
          }
        }
      } catch (error) {
        if (ativo && atual === versao) {
          setErro(error.message)
        }
      } finally {
        if (ativo && atual === versao) {
          setLoading(false)
        }
      }
    }

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setTimeout(() => {
          if (ativo) carregarUsuario(session)
        }, 0)
      })

    return () => {
      ativo = false
      subscription.unsubscribe()
    }
  }, [])

  async function login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) throw error
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) throw error
  }

  return (
    <AuthContext.Provider value={{
      user,
      perfil,
      loading,
      erro,
      login,
      logout,
      isAdmin: perfil?.perfil === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
