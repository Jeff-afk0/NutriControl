
import { supabase } from './supabase'

export async function buscarDadosAdmin() {
  const [
    usuarios,
    alimentos,
    refeicoes,
    itens
  ] = await Promise.all([

    supabase
      .from('perfis')
      .select('id_perfil, nome, perfil, created_at')
      .order('nome'),

    supabase
      .from('alimentos')
      .select('*', { count: 'exact', head: true }),

    supabase
      .from('refeicoes')
      .select('id_refeicao, tipo'),

    supabase
      .from('itens_refeicoes')
      .select('*', { count: 'exact', head: true })

  ])

  for (const resultado of [
    usuarios,
    alimentos,
    refeicoes,
    itens
  ]) {
    if (resultado.error) {
      throw resultado.error
    }
  }

  return {
    usuarios: usuarios.data,
    totalUsuarios: usuarios.data.length,
    totalAlimentos: alimentos.count,
    totalRefeicoes: refeicoes.data.length,
    totalItens: itens.count,
    refeicoes: refeicoes.data
  }
}
