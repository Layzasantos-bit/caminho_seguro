export const NivelRisco = {
  BAIXO:   "Baixo",
  MEDIO:   "Médio",
  ALTO:    "Alto",
  CRITICO: "Crítico",
} as const;
export type NivelRisco = typeof NivelRisco[keyof typeof NivelRisco];

export const StatusAtendimento = {
  CONCLUIDO:     "Concluído",
  EM_ANDAMENTO:  "Em andamento",
} as const;
export type StatusAtendimento = typeof StatusAtendimento[keyof typeof StatusAtendimento];

export const StatusVigencia = {
  ATIVA:    "Ativa",
  EXPIRADA: "Expirada",
  REVOGADA: "Revogada",
} as const;
export type StatusVigencia = typeof StatusVigencia[keyof typeof StatusVigencia];

export const TipoViolencia = {
  FISICA:       "Violência Física",
  PSICOLOGICA:  "Violência Psicológica",
  PATRIMONIAL:  "Violência Patrimonial",
  SEXUAL:       "Violência Sexual",
  MORAL:        "Violência Moral",
  DIGITAL:      "Violência Digital",
  STALKING:     "Stalking",
  CARCERE:      "Cárcere Privado",
} as const;
export type TipoViolencia = typeof TipoViolencia[keyof typeof TipoViolencia];

export const TipoProfissional = {
  PSICOLOGO:         "Psicologia",
  ASSISTENTE_SOCIAL: "Assistência Social",
  ADVOGADO:          "Direito Penal",
  POLICIAL:          "Polícia",
} as const;
export type TipoProfissional = typeof TipoProfissional[keyof typeof TipoProfissional];

export interface FatoresRisco {
  temDependentes:       boolean;  
  agressorNaCasa:       boolean;  
  ameacasDeMorte:       boolean;
  usoDrogas:            boolean;
  isolamentoSocial:     boolean;
  dependenciaEconomica: boolean;
  violenciaReincidente: boolean;
}