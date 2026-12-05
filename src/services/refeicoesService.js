
import { supabase } from './supabase'

export async function listarRefeicoes(userId) {
  const { data, error } = await supabase
    .from('refeicoes')
    .select(`
      *,
      itens_refeicoes (
        id_item_refeicao,
        id_alimento,
        quantidade,
        alimentos (
          id_alimento,
          nome
        )
      )
    `)
    .eq('user_id', userId)
    .order('data_refeicao', { ascending: false })
    .order('horario', { ascending: false })

  if (error) throw error

  return data
}

export async function cadastrarRefeicao(refeicao) {
  const { error } = await supabase
    .from('refeicoes')
    .insert(refeicao)

  if (error) throw error
}

export async function atualizarRefeicao(id, refeicao) {
  const { error } = await supabase
    .from('refeicoes')
    .update(refeicao)
    .eq('id_refeicao', id)

  if (error) throw error
}

export async function excluirRefeicao(id) {
  const { error } = await supabase
    .from('refeicoes')
    .delete()
    .eq('id_refeicao', id)

  if (error) throw error
}

export async function adicionarItem(item) {
  const { error } = await supabase
    .from('itens_refeicoes')
    .insert(item)

  if (error) throw error
}

export async function atualizarItem(id, item) {
  const { error } = await supabase
    .from('itens_refeicoes')
    .update(item)
    .eq('id_item_refeicao', id)

  if (error) throw error
}

export async function excluirItem(id) {
  const { error } = await supabase
    .from('itens_refeicoes')
    .delete()
    .eq('id_item_refeicao', id)

  if (error) throw error
}
