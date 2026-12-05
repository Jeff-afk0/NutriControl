
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

import {
  listarAlimentos,
  cadastrarAlimento,
  atualizarAlimento,
  excluirAlimento
} from '../services/alimentosService'

export default function Alimentos() {
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()

  const [pesquisa, setPesquisa] = useState('')
  const [nome, setNome] = useState('')
  const [editando, setEditando] = useState(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const {
    data: alimentos = [],
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['alimentos'],
    queryFn: listarAlimentos
  })

  function limparFormulario() {
    setNome('')
    setEditando(null)
    setMostrarFormulario(false)
  }

  const salvarMutation = useMutation({
    mutationFn: ({ id, alimento }) => {
      if (id !== null) {
        return atualizarAlimento(id, alimento)
      }

      return cadastrarAlimento(alimento)
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['alimentos']
      })

      queryClient.invalidateQueries({
        queryKey: ['dashboard']
      })

      setMensagem('Alimento salvo com sucesso!')
      setErro('')
      limparFormulario()
    },

    onError: error => {
      setErro(error.message)
    }
  })

  const excluirMutation = useMutation({
    mutationFn: excluirAlimento,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['alimentos']
      })

      queryClient.invalidateQueries({
        queryKey: ['dashboard']
      })

      setMensagem('Alimento excluído com sucesso!')
      setErro('')
    },

    onError: error => {
      setErro(error.message)
    }
  })

  function handleSubmit(event) {
    event.preventDefault()

    setMensagem('')
    setErro('')

    if (!nome.trim()) {
      setErro('Informe o nome do alimento.')
      return
    }

    salvarMutation.mutate({
      id: editando,
      alimento: {
        nome: nome.trim()
      }
    })
  }

  function handleEditar(alimento) {
    setEditando(alimento.id_alimento)
    setNome(alimento.nome)
    setMostrarFormulario(true)
    setMensagem('')
    setErro('')
  }

  function handleExcluir(alimento) {
    const confirmou = window.confirm(
      `Deseja excluir ${alimento.nome}?`
    )

    if (confirmou) {
      setMensagem('')
      setErro('')
      excluirMutation.mutate(alimento.id_alimento)
    }
  }

  const alimentosFiltrados = alimentos.filter(alimento =>
    alimento.nome.toLowerCase().includes(
      pesquisa.toLowerCase()
    )
  )

  return (
    <>
      <header className="page-header">
        <h1>Alimentos</h1>
        <p>Consulte os alimentos cadastrados no sistema.</p>
      </header>

      {mensagem && (
        <div className="sucesso">{mensagem}</div>
      )}

      {erro && (
        <div className="erro">{erro}</div>
      )}

      <div className="toolbar">

        <div className="search-box">
          <Search size={20} />

          <input
            type="text"
            placeholder="Pesquisar alimento..."
            value={pesquisa}
            onChange={e => setPesquisa(e.target.value)}
          />
        </div>

        {isAdmin && (
          <button
            className="button-icon"
            onClick={() => {
              setEditando(null)
              setNome('')
              setErro('')
              setMensagem('')
              setMostrarFormulario(true)
            }}
          >
            <Plus size={20} />
            Novo alimento
          </button>
        )}

      </div>

      {isAdmin && mostrarFormulario && (
        <div className="panel">

          <div className="form-header">
            <h2>
              {editando !== null
                ? 'Editar alimento'
                : 'Cadastrar alimento'}
            </h2>

            <button
              className="button-secondary"
              onClick={limparFormulario}
            >
              <X size={20} />
            </button>
          </div>

          <form
            className="form-content"
            onSubmit={handleSubmit}
          >
            <label htmlFor="nome-alimento">
              Nome do alimento
            </label>

            <input
              id="nome-alimento"
              type="text"
              placeholder="Ex: Arroz branco"
              value={nome}
              maxLength={150}
              onChange={e => setNome(e.target.value)}
              required
            />

            <div className="form-actions">
              <button disabled={salvarMutation.isPending}>
                {salvarMutation.isPending
                  ? 'Salvando...'
                  : 'Salvar'}
              </button>

              <button
                type="button"
                className="button-secondary"
                onClick={limparFormulario}
              >
                Cancelar
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="panel">

        <h2>Alimentos cadastrados</h2>

        {isLoading ? (
          <p className="status">Carregando alimentos...</p>
        ) : isError ? (
          <div className="status">
            <p>Erro ao carregar alimentos.</p>
            <button onClick={() => refetch()}>
              Tentar novamente
            </button>
          </div>
        ) : alimentosFiltrados.length === 0 ? (
          <p className="status">
            Nenhum alimento encontrado.
          </p>
        ) : (
          <div className="table-container">

            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  {isAdmin && <th>Ações</th>}
                </tr>
              </thead>

              <tbody>
                {alimentosFiltrados.map(alimento => (
                  <tr key={alimento.id_alimento}>

                    <td>{alimento.id_alimento}</td>
                    <td>{alimento.nome}</td>

                    {isAdmin && (
                      <td>
                        <div className="table-actions">

                          <button
                            className="button-edit"
                            title="Editar"
                            aria-label="Editar alimento"
                            onClick={() =>
                              handleEditar(alimento)
                            }
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="button-delete"
                            title="Excluir"
                            aria-label="Excluir alimento"
                            disabled={excluirMutation.isPending}
                            onClick={() =>
                              handleExcluir(alimento)
                            }
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    )}

                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}

      </div>
    </>
  )
}
