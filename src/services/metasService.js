
import { supabase } from './supabase'

export async function listarMetas(userId) {
  const { data, error } = await supabase
    .from('metas_alimentares')
    .select('*')
    .eq('user_id', userId)
    .order('data_inicio', { ascending: false })

  if (error) throw error

  return data
}

export async function cadastrarMeta(meta) {
  const { error } = await supabase
    .from('metas_alimentares')
    .insert(meta)

  if (error) throw error
}

export async function atualizarMeta(id, meta) {
  const { error } = await supabase
    .from('metas_alimentares')
    .update(meta)
    .eq('id_meta_alimentar', id)

  if (error) throw error
}

export async function excluirMeta(id) {
  const { error } = await supabase
    .from('metas_alimentares')
    .delete()
    .eq('id_meta_alimentar', id)

  if (error) throw error
}
