
import { useQuery } from '@tanstack/react-query'

import {
  Users,
  Apple,
  ClipboardList,
  Utensils,
  ShieldCheck,
  RefreshCw
} from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'
import StatCard from '../components/StatCard'
import { buscarDadosAdmin } from '../services/adminService'

export default function Admin() {
  const { user, isAdmin } = useAuth()

  const {
    data,
    isLoading,
    isError,
    isFetching,
    error,
    refetch
  } = useQuery({
    queryKey: ['admin', user.id],
    queryFn: buscarDadosAdmin,
    enabled: isAdmin
  })

  if (!isAdmin) {
    return (
      <p className="erro">
        Acesso não autorizado.
      </p>
    )
  }

  if (isLoading) {
    return (
      <p className="status">
        Carregando painel administrativo...
      </p>
    )
  }

  if (isError) {
    return (
      <div className="panel status">
        <p>Erro ao carregar os indicadores.</p>
        <p>{error.message}</p>

        <button onClick={() => refetch()}>
          Tentar novamente
        </button>
      </div>
    )
  }

  if (!data) return null

  const tipos = [
    'Café da manhã',
    'Almoço',
    'Lanche',
    'Jantar',
    'Ceia',
    'Outro'
  ]

  const distribuicao = tipos.map(tipo => ({
    tipo,
    total: data.refeicoes.filter(
      refeicao => refeicao.tipo === tipo
    ).length
  }))

  function formatarData(data) {
    return new Date(data).toLocaleDateString('pt-BR')
  }

  return (
    <>
      <header className="page-header">
        <h1>Administração</h1>
        <p>
          Acompanhe os indicadores gerais do NutriControl.
        </p>
      </header>

      <div className="toolbar">
        <button
          className="button-icon"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          <RefreshCw size={18} />

          {isFetching
            ? 'Atualizando...'
            : 'Atualizar indicadores'}
        </button>
      </div>

      <div className="stats-grid">

        <StatCard
          titulo="Usuários cadastrados"
          valor={data.totalUsuarios}
          icon={Users}
        />

        <StatCard
          titulo="Alimentos cadastrados"
          valor={data.totalAlimentos}
          icon={Apple}
        />

        <StatCard
          titulo="Refeições cadastradas"
          valor={data.totalRefeicoes}
          icon={ClipboardList}
        />

        <StatCard
          titulo="Itens cadastrados"
          valor={data.totalItens}
          icon={Utensils}
        />

      </div>

      <div className="panel">
        <h2>Distribuição de refeições por tipo</h2>

        {data.totalRefeicoes === 0 ? (
          <p className="status">
            Nenhuma refeição cadastrada no sistema.
          </p>
        ) : (
          <div className="grafico-barras">

            {distribuicao.map(item => (
              <div
                className="grafico-item"
                key={item.tipo}
              >
                <div className="grafico-label">
                  <span>{item.tipo}</span>
                  <strong>{item.total}</strong>
                </div>

                <div className="grafico-fundo">
                  <div
                    className="grafico-preenchimento"
                    style={{
                      width: `${
                        item.total /
                        data.totalRefeicoes * 100
                      }%`
                    }}
                  />
                </div>
              </div>
            ))}

          </div>
        )}
      </div>

      <div className="panel">
        <h2>Usuários cadastrados</h2>

        <div className="table-container">
          <table className="data-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Perfil</th>
                <th>Data de cadastro</th>
              </tr>
            </thead>

            <tbody>
              {data.usuarios.map(usuario => (
                <tr key={usuario.id_perfil}>

                  <td>{usuario.id_perfil}</td>

                  <td>{usuario.nome}</td>

                  <td>
                    <span
                      className={
                        usuario.perfil === 'admin'
                          ? 'perfil-admin'
                          : 'perfil-usuario'
                      }
                    >
                      {usuario.perfil === 'admin'
                        ? 'Administrador'
                        : 'Usuário comum'}
                    </span>
                  </td>

                  <td>
                    {formatarData(usuario.created_at)}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </div>

      <div className="panel">
        <div className="admin-seguranca">
          <ShieldCheck size={40} />

          <div>
            <h3>Área administrativa protegida</h3>

            <p>
              Acesso exclusivo para administradores,
              com autenticação e políticas de segurança
              no banco de dados.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

