
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2 } from 'lucide-react'

import { listarAlimentos } from '../services/alimentosService'

import {
  adicionarItem,
  atualizarItem,
  excluirItem
} from '../services/refeicoesService'

export default function ItensRefeicao({ refeicao }) {
  const queryClient = useQueryClient()

  const [alimentoId, setAlimentoId] = useState('')
  const [editando, setEditando] = useState(null)
  const [erro, setErro] = useState('')

  const {
    data: alimentos = [],
    isLoading,
    isError
  } = useQuery({
    queryKey: ['alimentos'],
    queryFn: listarAlimentos
  })

  const salvar = useMutation({
    mutationFn: item => {
      if (editando !== null) {
        return atualizarItem(editando, {
          id_alimento: item.id_alimento
        })
      }

      return adicionarItem(item)
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['refeicoes']
      })

      setAlimentoId('')
      setEditando(null)
      setErro('')
    },

    onError: error => setErro(error.message)
  })

  const excluir = useMutation({
    mutationFn: excluirItem,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['refeicoes']
      })
      setErro('')
    },

    onError: error => setErro(error.message)
  })

  function handleSubmit(event) {
    event.preventDefault()

    if (!alimentoId) return

    setErro('')

    salvar.mutate({
      id_refeicao: refeicao.id_refeicao,
      id_alimento: Number(alimentoId),
      quantidade: 1
    })
  }

  return (
    <div className="itens-refeicao">

      <h3>Alimentos da refeição</h3>

      {erro && <div className="erro">{erro}</div>}

      {refeicao.itens_refeicoes?.length === 0 && (
        <p>Nenhum alimento adicionado.</p>
      )}

      {refeicao.itens_refeicoes?.map(item => (
        <div
          className="item-refeicao"
          key={item.id_item_refeicao}
        >
          <span>{item.alimentos?.nome}</span>

          <div className="table-actions">
            <button
              className="button-edit"
              aria-label="Editar item"
              onClick={() => {
                setEditando(item.id_item_refeicao)
                setAlimentoId(String(item.id_alimento))
              }}
            >
              <Pencil size={16} />
            </button>

            <button
              className="button-delete"
              aria-label="Excluir item"
              disabled={excluir.isPending}
              onClick={() => {
                if (window.confirm('Remover este alimento?')) {
                  excluir.mutate(item.id_item_refeicao)
                }
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}

      {isLoading && <p>Carregando alimentos...</p>}

      {isError && (
        <p>Não foi possível carregar os alimentos.</p>
      )}

      <form
        className="form-content"
        onSubmit={handleSubmit}
      >
        <label>Selecionar alimento</label>

        <select
          value={alimentoId}
          onChange={e => setAlimentoId(e.target.value)}
          required
        >
          <option value="">Selecione um alimento</option>

          {alimentos.map(alimento => (
            <option
              key={alimento.id_alimento}
              value={alimento.id_alimento}
            >
              {alimento.nome}
            </option>
          ))}
        </select>

        <button
          className="button-icon"
          disabled={salvar.isPending || isLoading || isError}
        >
          <Plus size={18} />

          {salvar.isPending
            ? 'Salvando...'
            : editando !== null
              ? 'Salvar alteração'
              : 'Adicionar alimento'}
        </button>

        {editando !== null && (
          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              setEditando(null)
              setAlimentoId('')
            }}
          >
            Cancelar edição
          </button>
        )}

      </form>
    </div>
  )
}
