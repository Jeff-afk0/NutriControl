
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import {
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  Clock,
  Utensils
} from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'
import ItensRefeicao from '../components/ItensRefeicao'

import {
  listarRefeicoes,
  cadastrarRefeicao,
  atualizarRefeicao,
  excluirRefeicao
} from '../services/refeicoesService'

const formularioInicial = {
  nome: '',
  data_refeicao: '',
  horario: '',
  tipo: 'Almoço'
}

export default function Refeicoes() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [formulario, setFormulario] = useState({
    ...formularioInicial
  })

  const [editando, setEditando] = useState(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [refeicaoAberta, setRefeicaoAberta] = useState(null)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')

  const {
    data: refeicoes = [],
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['refeicoes', user.id],
    queryFn: () => listarRefeicoes(user.id)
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
      queryKey: ['refeicoes']
    })

    queryClient.invalidateQueries({
      queryKey: ['dashboard']
    })
  }

  const salvar = useMutation({
    mutationFn: ({ id, dados }) => {
      if (id !== null) {
        return atualizarRefeicao(id, dados)
      }

      return cadastrarRefeicao(dados)
    },

    onSuccess: () => {
      atualizarConsultas()
      setMensagem('Refeição salva com sucesso!')
      setErro('')
      limparFormulario()
    },

    onError: error => setErro(error.message)
  })

  const excluir = useMutation({
    mutationFn: excluirRefeicao,

    onSuccess: () => {
      atualizarConsultas()
      setMensagem('Refeição excluída com sucesso!')
      setErro('')
      setRefeicaoAberta(null)
    },

    onError: error => setErro(error.message)
  })

  function handleSubmit(event) {
    event.preventDefault()

    setErro('')
    setMensagem('')

    if (!formulario.nome.trim()) {
      setErro('Informe o nome da refeição.')
      return
    }

    salvar.mutate({
      id: editando,
      dados: {
        ...formulario,
        nome: formulario.nome.trim(),
        user_id: user.id
      }
    })
  }

  function handleEditar(refeicao) {
    setEditando(refeicao.id_refeicao)

    setFormulario({
      nome: refeicao.nome,
      data_refeicao: refeicao.data_refeicao,
      horario: refeicao.horario.slice(0, 5),
      tipo: refeicao.tipo
    })

    setMostrarFormulario(true)
    setMensagem('')
    setErro('')
  }

  function handleExcluir(refeicao) {
    if (window.confirm(
      `Deseja excluir a refeição "${refeicao.nome}"?`
    )) {
      setMensagem('')
      setErro('')
      excluir.mutate(refeicao.id_refeicao)
    }
  }

  function formatarData(data) {
    return data.split('-').reverse().join('/')
  }

  return (
    <>
      <header className="page-header">
        <h1>Minhas refeições</h1>
        <p>Cadastre e organize suas refeições.</p>
      </header>

      {mensagem && (
        <div className="sucesso">{mensagem}</div>
      )}

      {erro && (
        <div className="erro">{erro}</div>
      )}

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
          Nova refeição
        </button>
      </div>

      {mostrarFormulario && (
        <div className="panel">

          <h2>
            {editando !== null
              ? 'Editar refeição'
              : 'Cadastrar refeição'}
          </h2>

          <form
            className="form-content"
            onSubmit={handleSubmit}
          >
            <label>Nome da refeição</label>

            <input
              value={formulario.nome}
              placeholder="Ex: Almoço de domingo"
              maxLength={150}
              onChange={e =>
                atualizarCampo('nome', e.target.value)
              }
              required
            />

            <div className="form-grid">

              <div className="form-content">
                <label>Data</label>

                <input
                  type="date"
                  value={formulario.data_refeicao}
                  onChange={e =>
                    atualizarCampo(
                      'data_refeicao',
                      e.target.value
                    )
                  }
                  required
                />
              </div>

              <div className="form-content">
                <label>Horário</label>

                <input
                  type="time"
                  value={formulario.horario}
                  onChange={e =>
                    atualizarCampo('horario', e.target.value)
                  }
                  required
                />
              </div>

            </div>

            <label>Tipo de refeição</label>

            <select
              value={formulario.tipo}
              onChange={e =>
                atualizarCampo('tipo', e.target.value)
              }
            >
              <option>Café da manhã</option>
              <option>Almoço</option>
              <option>Lanche</option>
              <option>Jantar</option>
              <option>Ceia</option>
              <option>Outro</option>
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

      {isLoading ? (
        <p className="status">Carregando refeições...</p>
      ) : isError ? (
        <div className="panel status">
          <p>Erro ao carregar refeições.</p>

          <button onClick={() => refetch()}>
            Tentar novamente
          </button>
        </div>
      ) : refeicoes.length === 0 ? (
        <div className="panel status">
          <Utensils size={40} />
          <h3>Nenhuma refeição cadastrada</h3>
          <p>Cadastre sua primeira refeição.</p>
        </div>
      ) : (
        <div className="refeicoes-grid">

          {refeicoes.map(refeicao => (
            <div
              className="panel refeicao-card"
              key={refeicao.id_refeicao}
            >
              <div className="refeicao-header">
                <div>
                  <span className="tipo-refeicao">
                    {refeicao.tipo}
                  </span>

                  <h2>{refeicao.nome}</h2>
                </div>

                <div className="table-actions">
                  <button
                    className="button-edit"
                    aria-label="Editar refeição"
                    onClick={() => handleEditar(refeicao)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="button-delete"
                    aria-label="Excluir refeição"
                    disabled={excluir.isPending}
                    onClick={() => handleExcluir(refeicao)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="refeicao-info">
                <span>
                  <CalendarDays size={17} />
                  {formatarData(refeicao.data_refeicao)}
                </span>

                <span>
                  <Clock size={17} />
                  {refeicao.horario.slice(0, 5)}
                </span>
              </div>

              <button
                className="button-secondary"
                onClick={() =>
                  setRefeicaoAberta(
                    refeicaoAberta === refeicao.id_refeicao
                      ? null
                      : refeicao.id_refeicao
                  )
                }
              >
                {refeicaoAberta === refeicao.id_refeicao
                  ? 'Fechar alimentos'
                  : 'Gerenciar alimentos'}
              </button>

              {refeicaoAberta === refeicao.id_refeicao && (
                <ItensRefeicao refeicao={refeicao} />
              )}

            </div>
          ))}

        </div>
      )}
    </>
  )
}
