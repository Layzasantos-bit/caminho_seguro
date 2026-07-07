import { createClient } from "@supabase/supabase-js";

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  as string;
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseKey);



export async function listarCasos() {
  const { data, error } = await supabase
    .from("casos")
    .select("*, vitimas(nome)")
    .order("data_relato", { ascending: false });

  if (error) throw error;
  return data;
}

export async function buscarCasoPorId(id: number) {
  const { data, error } = await supabase
    .from("casos")
    .select("*, vitimas(*), historico(*), medidas_protetivas(*)")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function criarCaso(payload: {
  vitima_id:       number;
  localizacao:     string;
  grau_risco:      string;
  tipos_violencia: string[];
  fatores_risco:   object;
}) {
  const { data, error } = await supabase
    .from("casos")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}