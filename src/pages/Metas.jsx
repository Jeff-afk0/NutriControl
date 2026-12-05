
import { useState } from 'react'
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query'

import {
  Plus,
  Pencil,
  Trash2,
  Target,
  CalendarDays
} from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'

import {
  listarMetas,
  cadastrarMeta,
  atualizarMeta,
  excluirMeta
} from '../services/metasService'

const formularioInicial = {
  descricao: '',
  data_inicio: '',
  ativo: true
}

export default function Metas() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [formulario, setFormulario] = useState({
    ...formularioInicial
  })

  const [editando, setEditando] = useState(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const {
    data: metas = [],
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['metas', user.id],
    queryFn: () => listarMetas(user.id)
  })

  function limparFormulario() {
    setFormulario({ ...formularioInicial })
    setEditando(null)
    setMostrarFormulario(false)
  }

  function atualizarCampo(campo, valor) {
    setFormulario(anterior => ({
      ...anterior,
      [campo]: valor
    }))
  }

  function atualizarConsultas() {
    queryClient.invalidateQueries({
      queryKey: ['metas', user.id]
    })
  }

  const salvar = useMutation({
    mutationFn: ({ id, dados }) => {
      if (id !== null) {
        return atualizarMeta(id, dados)
      }

      return cadastrarMeta(dados)
    },

    onSuccess: () => {
      atualizarConsultas()
      setMensagem('Meta salva com sucesso!')
      setErro('')
      limparFormulario()
    },

    onError: error => setErro(error.message)
  })

  const excluir = useMutation({
    mutationFn: excluirMeta,

    onSuccess: () => {
      atualizarConsultas()
      setMensagem('Meta excluída com sucesso!')
      setErro('')
    },

    onError: error => setErro(error.message)
  })

  const alterarStatus = useMutation({
    mutationFn: meta =>
      atualizarMeta(meta.id_meta_alimentar, {
        ativo: !meta.ativo
      }),

    onSuccess: () => {
      atualizarConsultas()
      setMensagem('Situação da meta atualizada!')
      setErro('')
    },

    onError: error => setErro(error.message)
  })

  function handleSubmit(event) {
    event.preventDefault()

    setMensagem('')
    setErro('')

    if (!formulario.descricao.trim()) {
      setErro('Informe a descrição da meta.')
      return
    }

    salvar.mutate({
      id: editando,
      dados: {
        ...formulario,
        descricao: formulario.descricao.trim(),
        user_id: user.id
      }
    })
  }

  function handleEditar(meta) {
    setEditando(meta.id_meta_alimentar)

    setFormulario({
      descricao: meta.descricao,
      data_inicio: meta.data_inicio,
      ativo: meta.ativo
    })

    setMostrarFormulario(true)
    setMensagem('')
    setErro('')
  }

  function handleExcluir(meta) {
    if (window.confirm('Deseja excluir esta meta?')) {
      setMensagem('')
      setErro('')
      excluir.mutate(meta.id_meta_alimentar)
    }
  }

  const metasAtivas = metas.filter(meta => meta.ativo)

  return (
    <>
      <header className="page-header">
        <h1>Minhas metas</h1>
        <p>Organize seus objetivos e sua rotina.</p>
      </header>

      {mensagem && (
        <div className="sucesso">{mensagem}</div>
      )}

      {erro && (
        <div className="erro">{erro}</div>
      )}

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon">
            <Target size={26} />
          </div>

          <div>
            <p>Metas cadastradas</p>
            <h2>{metas.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Target size={26} />
          </div>

          <div>
            <p>Metas ativas</p>
            <h2>{metasAtivas.length}</h2>
          </div>
        </div>

      </div>

      <div className="toolbar">
        <button
          className="button-icon"
          onClick={() => {
            setFormulario({ ...formularioInicial })
            setEditando(null)
            setMensagem('')
            setErro('')
            setMostrarFormulario(true)
          }}
        >
          <Plus size={20} />
          Nova meta
        </button>
      </div>

      {mostrarFormulario && (
        <div className="panel">

          <h2>
            {editando !== null
              ? 'Editar meta'
              : 'Cadastrar meta'}
          </h2>

          <form
            className="form-content"
            onSubmit={handleSubmit}
          >

            <label>Descrição da meta</label>

            <input
              type="text"
              placeholder="Ex: Organizar refeições da semana"
              value={formulario.descricao}
              maxLength={200}
              onChange={e =>
                atualizarCampo(
                  'descricao',
                  e.target.value
                )
              }
              required
            />

            <label>Data de início</label>

            <input
              type="date"
              value={formulario.data_inicio}
              onChange={e =>
                atualizarCampo(
                  'data_inicio',
                  e.target.value
                )
              }
              required
            />

            <label>Situação</label>

            <select
              value={String(formulario.ativo)}
              onChange={e =>
                atualizarCampo(
                  'ativo',
                  e.target.value === 'true'
                )
              }
            >
              <option value="true">Ativa</option>
              <option value="false">Inativa</option>
            </select>

            <div className="form-actions">

              <button disabled={salvar.isPending}>
                {salvar.isPending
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

        <h2>Metas cadastradas</h2>

        {isLoading ? (
          <p className="status">
            Carregando metas...
          </p>
        ) : isError ? (
          <div className="status">
            <p>Erro ao carregar metas.</p>

            <button onClick={() => refetch()}>
              Tentar novamente
            </button>
          </div>
        ) : metas.length === 0 ? (
          <div className="status">
            <Target size={40} />
            <h3>Nenhuma meta cadastrada</h3>
            <p>Cadastre sua primeira meta.</p>
          </div>
        ) : (
          <div className="metas-lista">

            {metas.map(meta => (
              <div
                className="meta-card"
                key={meta.id_meta_alimentar}
              >

                <div className="meta-info">

                  <span
                    className={
                      meta.ativo
                        ? 'meta-ativa'
                        : 'meta-inativa'
                    }
                  >
                    {meta.ativo ? 'Ativa' : 'Inativa'}
                  </span>

                  <h3>{meta.descricao}</h3>

                  <p>
                    <CalendarDays size={16} />

                    Início: {
                      meta.data_inicio
                        .split('-')
                        .reverse()
                        .join('/')
                    }
                  </p>

                </div>

                <div className="meta-acoes">

                  <button
                    className="button-secondary"
                    disabled={alterarStatus.isPending}
                    onClick={() => {
                      setMensagem('')
                      setErro('')
                      alterarStatus.mutate(meta)
                    }}
                  >
                    {meta.ativo
                      ? 'Desativar'
                      : 'Ativar'}
                  </button>

                  <button
                    className="button-edit"
                    aria-label="Editar meta"
                    onClick={() => handleEditar(meta)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="button-delete"
                    aria-label="Excluir meta"
                    disabled={excluir.isPending}
                    onClick={() => handleExcluir(meta)}
                  >
                    <Trash2 size={16} />
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </>
  )
}
