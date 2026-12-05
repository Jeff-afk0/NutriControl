
import { supabase } from './supabase'

export async function listarAlimentos() {
  const { data, error } = await supabase
    .from('alimentos')
    .select('*')
    .order('nome')

  if (error) throw error

  return data
}

export async function cadastrarAlimento(alimento) {
  const { error } = await supabase
    .from('alimentos')
    .insert(alimento)

  if (error) throw error
}

export async function atualizarAlimento(id, alimento) {
  const { error } = await supabase
    .from('alimentos')
    .update(alimento)
    .eq('id_alimento', id)

  if (error) throw error
}

export async function excluirAlimento(id) {
  const { error } = await supabase
    .from('alimentos')
    .delete()
    .eq('id_alimento', id)

  if (error) throw error
}
