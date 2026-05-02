import { supabase } from './supabase'

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function register(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data
}

export async function loginOrRegister(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (!error) return { data, isNew: false }

  // Usuário não existe — tenta cadastrar
  if (error.message.toLowerCase().includes('invalid login credentials')) {
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password })
    if (signUpError) throw signUpError
    return { data: signUpData, isNew: true }
  }

  throw error
}

export async function logout() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function getProgresso(userId, data) {
  const { data: rows, error } = await supabase
    .from('progresso')
    .select('exercicio_id, feito')
    .eq('user_id', userId)
    .eq('data', data)

  if (error) throw error
  return rows
}

export async function salvarProgresso(userId, data, exercicioId, feito) {
  const { error } = await supabase
    .from('progresso')
    .upsert(
      { user_id: userId, data, exercicio_id: exercicioId, feito, updated_at: new Date().toLocaleString('sv-SE') },
      { onConflict: 'user_id,data,exercicio_id' }
    )

  if (error) throw error
}

export async function getPlanoAlimentar(dia) {
  const { data, error } = await supabase
    .from('plano_alimentar')
    .select('tipo_refeicao, descricao')
    .eq('dia', dia)
    .order('tipo_refeicao')

  if (error) throw error
  return data
}

export async function getPesos(userId) {
  const { data, error } = await supabase
    .from('peso')
    .select('data, peso')
    .eq('user_id', userId)
    .order('data', { ascending: true })
    .limit(30)

  if (error) throw error
  return data
}

export async function getHorariosRefeicao(userId) {
  const { data, error } = await supabase
    .from('horarios_refeicao')
    .select('tipo_refeicao, horario')
    .eq('user_id', userId)

  if (error) throw error
  return data
}

export async function salvarHorarioRefeicao(tipo, horario) {
  const { data: { user } } = await supabase.auth.getUser()
  const horarioFormatado = horario.length === 5 ? `${horario}:00` : horario

  const registro = { user_id: user.id, tipo_refeicao: tipo, horario: horarioFormatado }
  console.log('salvarHorarioRefeicao', registro)

  const { error } = await supabase
    .from('horarios_refeicao')
    .upsert(registro, { onConflict: 'user_id,tipo_refeicao' })

  if (error) {
    console.log(error.message, error.details, error.hint)
    throw error
  }
}

export async function salvarPeso(userId, data, valor) {
  const { data: existente, error: errorSelect } = await supabase
    .from('peso')
    .select('id')
    .eq('user_id', userId)
    .eq('data', data)
    .maybeSingle()

  if (errorSelect) throw errorSelect

  if (existente) {
    const { error: errorUpdate } = await supabase
      .from('peso')
      .update({ peso: valor })
      .eq('id', existente.id)
    if (errorUpdate) throw errorUpdate
  } else {
    const { error: errorInsert } = await supabase
      .from('peso')
      .insert({ user_id: userId, data, peso: valor })
    if (errorInsert) throw errorInsert
  }
}
