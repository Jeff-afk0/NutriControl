
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import StatCard from '../components/StatCard'

import {
  Apple,
  ClipboardList,
  Users,
  CalendarDays
} from 'lucide-react'

async function buscarIndicadores(userId, isAdmin) {

  const alimentos = await supabase
    .from('alimentos')
    .select('*', { count: 'exact', head: true })

  if (alimentos.error) throw alimentos.error

  let consultaRefeicoes = supabase
    .from('refeicoes')
    .select('*', { count: 'exact', head: true })

  if (!isAdmin) {
    consultaRefeicoes = consultaRefeicoes
      .eq('user_id', userId)
  }

  const refeicoes = await consultaRefeicoes

  if (refeicoes.error) throw refeicoes.error

  let totalUsuarios = 0

  if (isAdmin) {
    const usuarios = await supabase
      .from('perfis')
      .select('*', { count: 'exact', head: true })

    if (usuarios.error) throw usuarios.error

    totalUsuarios = usuarios.count
  }

  return {
    alimentos: alimentos.count ?? 0,
    refeicoes: refeicoes.count ?? 0,
    usuarios: totalUsuarios
  }
}

export default function Dashboard() {
  const { user, perfil, isAdmin } = useAuth()

  const {
    data,
    isPending,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['dashboard', user.id, isAdmin],
    queryFn: () => buscarIndicadores(user.id, isAdmin)
  })

  if (isPending) {
    return <p className="status">Carregando indicadores...</p>
  }

  if (isError) {
    return (
      <div className="erro">
        <p>{error.message}</p>
        <button onClick={() => refetch()}>
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div>

      <header className="page-header">
        <h1>Dashboard</h1>
        <p>Bem-vindo, {perfil?.nome}!</p>
      </header>

      <div className="stats-grid">

        <StatCard
          titulo="Alimentos cadastrados"
          valor={data.alimentos}
          icon={Apple}
        />

        <StatCard
          titulo={isAdmin ? 'Total de refeições' : 'Minhas refeições'}
          valor={data.refeicoes}
          icon={ClipboardList}
        />

        {isAdmin && (
          <StatCard
            titulo="Usuários cadastrados"
            valor={data.usuarios}
            icon={Users}
          />
        )}

      </div>

      <section className="panel">

        <h2>Visão geral</h2>

        <div className="welcome-content">

          <CalendarDays size={42} />

          <h3>Bem-vindo ao NutriControl</h3>

          <p>
            {isAdmin
              ? 'Acompanhe os indicadores e gerencie os alimentos do sistema.'
              : 'Organize suas refeições e consulte seus registros.'}
          </p>

        </div>

      </section>

    </div>
  )
}
