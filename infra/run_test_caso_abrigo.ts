import { Caso }            from "../core/domain_A/caso.js";
import { Abrigo }           from "./../core/domain_B/abrigo.js";
import { MedidaProtetiva } from "./../core/domain_B/medidaprotetiva.js";
import { NivelRisco, TipoViolencia, StatusAtendimento, FatoresRisco } from "../shared/tipos.js";

let total = 0;
let passou = 0;

function checar(nome: string, condicao: boolean, detalhe?: string) {
  total++;
  if (condicao) {
    passou++;
    console.log(`✅ OK: ${nome}${detalhe ? " -> " + detalhe : ""}`);
  } else {
    console.log(`❌ FALHOU: ${nome}${detalhe ? " -> " + detalhe : ""}`);
  }
}

function fatoresBase(overrides: Partial<FatoresRisco> = {}): FatoresRisco {
  return {
    temDependentes: false,
    agressorNaCasa: false,
    ameacasDeMorte: false,
    usoDrogas: false,
    isolamentoSocial: false,
    dependenciaEconomica: false,
    violenciaReincidente: false,
    ...overrides,
  };
}

// =============================================================================
console.log("=== Teste dos retornos de Caso ===\n");

// --- 1. Caso de risco BAIXO: nenhum fator, violência leve ---
const casoBaixo = new Caso(
  1, new Date().toISOString(), "Relato inicial baixo risco", "Bairro X",
  "baixo", 10, [TipoViolencia.MORAL], fatoresBase()
);
checar("nivelRisco calculado como BAIXO", casoBaixo.nivelRisco === NivelRisco.BAIXO, casoBaixo.nivelRisco);
checar("grauRisco retorna o valor passado no construtor", casoBaixo.grauRisco === "baixo");
checar("vitimaEmAbrigo começa false", casoBaixo.vitimaEmAbrigo === false);
checar("medidasAtivas começa vazio", casoBaixo.medidasAtivas.length === 0);
checar("obterHistorico já tem 1 entrada (a de abertura do caso)", casoBaixo.obterHistorico().length === 1);
checar("obterHistorico retorna cópia (não a referência interna)", (() => {
  const h1 = casoBaixo.obterHistorico();
  h1.push({} as any); // tenta poluir
  return casoBaixo.obterHistorico().length === 1; // não deve ter afetado o array interno
})());

// --- 2. Caso de risco CRÍTICO: várias violências + fatores graves ---
const casoCritico = new Caso(
  2, new Date().toISOString(), "Relato grave com ameaças de morte", "Bairro Y",
  "alto", 20,
  [TipoViolencia.FISICA, TipoViolencia.SEXUAL, TipoViolencia.CARCERE, TipoViolencia.PSICOLOGICA],
  fatoresBase({ agressorNaCasa: true, ameacasDeMorte: true, violenciaReincidente: true, temDependentes: true })
);
checar("nivelRisco calculado como CRÍTICO", casoCritico.nivelRisco === NivelRisco.CRITICO, casoCritico.nivelRisco);

// verificarAlertas: crítico sem abrigo -> deve gerar alerta URGENTE
const alertasCriticoSemAbrigo = casoCritico.verificarAlertas();
checar(
  "caso CRÍTICO sem abrigo gera alerta URGENTE",
  alertasCriticoSemAbrigo.some(a => a.tipo === "URGENTE" && a.mensagem.includes("CRÍTICO sem abrigo")),
  JSON.stringify(alertasCriticoSemAbrigo.map(a => a.mensagem))
);

// Define abrigo e reavalia: o alerta de "sem abrigo" deve sumir
casoCritico.definirAbrigoAtual(999);
checar("vitimaEmAbrigo vira true após definirAbrigoAtual", casoCritico.vitimaEmAbrigo === true);
checar(
  "após definir abrigo, o alerta de crítico-sem-abrigo some",
  !casoCritico.verificarAlertas().some(a => a.mensagem.includes("sem abrigo definido"))
);
checar(
  "definirAbrigoAtual registra entrada CONCLUÍDA no histórico",
  casoCritico.obterHistorico().some(h => h.status === StatusAtendimento.CONCLUIDO && h.descricao.includes("abrigo ID 999"))
);

// --- 3. Caso de risco ALTO sem profissional -> alerta URGENTE ---
// FISICA(3) + PSICOLOGICA(2) + DIGITAL(2) = 7, + bônus de 3 tipos diferentes(2) = 9 pontos -> ALTO
const casoAlto = new Caso(
  3, new Date().toISOString(), "Relato de risco alto", "Bairro Z",
  "alto", 30,
  [TipoViolencia.FISICA, TipoViolencia.PSICOLOGICA, TipoViolencia.DIGITAL],
  fatoresBase()
);
checar("nivelRisco calculado como ALTO", casoAlto.nivelRisco === NivelRisco.ALTO, casoAlto.nivelRisco);
checar(
  "caso ALTO sem profissional gera alerta URGENTE",
  casoAlto.verificarAlertas().some(a => a.mensagem.includes("sem profissional atribuído"))
);

casoAlto.atribuirProfissional(1, "Dra. Teste", "Psicologia");
checar(
  "após atribuir profissional, o alerta de 'sem profissional' some",
  !casoAlto.verificarAlertas().some(a => a.mensagem.includes("sem profissional atribuído"))
);

// atribuir o mesmo profissional de novo não deve duplicar entrada no histórico
const totalHistoricoAntes = casoAlto.obterHistorico().length;
casoAlto.atribuirProfissional(1, "Dra. Teste", "Psicologia");
checar(
  "atribuir o mesmo profissional 2x não duplica a entrada de histórico",
  casoAlto.obterHistorico().length === totalHistoricoAntes,
  `antes=${totalHistoricoAntes} depois=${casoAlto.obterHistorico().length}`
);

// --- 4. reavaliarsRisco: sobe de risco e registra no histórico ---
const casoParaReavaliar = new Caso(
  4, new Date().toISOString(), "Relato inicial leve", "Bairro W",
  "baixo", 40, [TipoViolencia.MORAL], fatoresBase()
);
const fatoresIniciais = fatoresBase();
checar("nivelRisco inicial é BAIXO antes da reavaliação", casoParaReavaliar.nivelRisco === NivelRisco.BAIXO);

casoParaReavaliar.reavaliarsRisco({ ameacasDeMorte: true, agressorNaCasa: true }, fatoresIniciais);
checar("nivelRisco sobe após reavaliarsRisco com fatores graves", casoParaReavaliar.nivelRisco !== NivelRisco.BAIXO, casoParaReavaliar.nivelRisco);
checar(
  "reavaliarsRisco registra a mudança no histórico",
  casoParaReavaliar.obterHistorico().some(h => h.descricao.includes("Risco atualizado"))
);

// reavaliar de novo sem mudar nada -> não deve duplicar entrada de "Risco atualizado"
const qtdAntesSegunda = casoParaReavaliar.obterHistorico().filter(h => h.descricao.includes("Risco atualizado")).length;
casoParaReavaliar.reavaliarsRisco({}, { ...fatoresIniciais, ameacasDeMorte: true, agressorNaCasa: true });
const qtdDepoisSegunda = casoParaReavaliar.obterHistorico().filter(h => h.descricao.includes("Risco atualizado")).length;
checar(
  "reavaliar sem mudança de nível não gera nova entrada de 'Risco atualizado'",
  qtdAntesSegunda === qtdDepoisSegunda,
  `antes=${qtdAntesSegunda} depois=${qtdDepoisSegunda}`
);

// --- 5. medidasAtivas reflete só medidas vigentes ---
const casoComMedidas = new Caso(
  5, new Date().toISOString(), "Relato com medidas", "Bairro V",
  "medio", 50, [TipoViolencia.PSICOLOGICA], fatoresBase()
);
const hoje = new Date();
const medidaAtiva = new MedidaProtetiva("50", "Afastamento", "", hoje, new Date(hoje.getTime() + 30 * 86400000), 0, true);
const medidaVencida = new MedidaProtetiva("50", "Proibição de aproximação", "", hoje, new Date(hoje.getTime() - 10 * 86400000), 0, true);
casoComMedidas.adicionarMedidaProtetiva(medidaAtiva);
casoComMedidas.adicionarMedidaProtetiva(medidaVencida);
checar("medidas guarda as 2 medidas adicionadas", casoComMedidas.medidas.length === 2);
checar("medidasAtivas filtra e retorna só a vigente", casoComMedidas.medidasAtivas.length === 1);
checar("verificarAlertas do caso propaga alertas das medidas (nenhuma aqui, ambas fora da janela de 5 dias)", casoComMedidas.verificarAlertas().length === 0);

// =============================================================================
console.log("\n=== Teste dos retornos de Abrigo ===\n");

const abrigo = new Abrigo("ABR-TESTE", "Abrigo de Teste", "Endereço sigiloso", 5, "Geral");

checar("id retorna o id_abrigo passado no construtor", abrigo.id === "ABR-TESTE");
checar("vagasDisponiveis começa igual à capacidade", abrigo.vagasDisponiveis === 5);
checar("TaxaOcupacao começa em 0%", abrigo.TaxaOcupacao === 0);
checar("estaLotado começa false", abrigo.estaLotado === false);
checar("verificarAlertas sem ocupantes não gera alerta", abrigo.verificarAlertas().length === 0);

abrigo.Admitir({ id: 1, nome: "Ocupante 1", isExterno: false });
abrigo.Admitir({ id: 2, nome: "Ocupante 2", isExterno: false });
abrigo.Admitir({ id: 3, nome: "Ocupante 3", isExterno: false });
checar("vagasDisponiveis diminui a cada admissão", abrigo.vagasDisponiveis === 2, `vagas=${abrigo.vagasDisponiveis}`);
checar("TaxaOcupacao reflete 3/5 = 60%", abrigo.TaxaOcupacao === 60, `taxa=${abrigo.TaxaOcupacao}`);
checar("ainda sem alerta com 60% de ocupação (limiar é 90%)", abrigo.verificarAlertas().length === 0);

abrigo.Admitir({ id: 4, nome: "Ocupante 4", isExterno: false });
checar("TaxaOcupacao em 80% ainda sem alerta", abrigo.TaxaOcupacao === 80 && abrigo.verificarAlertas().length === 0, `taxa=${abrigo.TaxaOcupacao}`);

abrigo.Admitir({ id: 5, nome: "Ocupante 5", isExterno: false });
checar("com 5/5 (100%) o abrigo fica lotado", abrigo.estaLotado === true);
checar("vagasDisponiveis chega a 0", abrigo.vagasDisponiveis === 0);
const alertasLotado = abrigo.verificarAlertas();
checar(
  "verificarAlertas dispara AVISO quando ocupação >= 90%",
  alertasLotado.length === 1 && alertasLotado[0].tipo === "AVISO",
  JSON.stringify(alertasLotado.map(a => a.mensagem))
);
checar("o alerta traz a origem como o id do abrigo", alertasLotado[0].origem === "ABR-TESTE");

// Admitir além da capacidade deve lançar erro (já coberto em outro teste, aqui só confirmando o retorno None em caso de sucesso)
checar("Admitir retorna void em caso de sucesso (não lança)", (() => {
  const outro = new Abrigo("ABR-TESTE-2", "Outro", "End", 2, "Geral");
  const retorno = outro.Admitir({ id: 10, nome: "X", isExterno: true });
  return retorno === undefined;
})());

// dispensar libera vaga corretamente
abrigo.dispensar(5);
checar("dispensar libera 1 vaga", abrigo.vagasDisponiveis === 1, `vagas=${abrigo.vagasDisponiveis}`);
checar("estaLotado volta a false após dispensar", abrigo.estaLotado === false);
checar("TaxaOcupacao recalcula para 80% após dispensar", abrigo.TaxaOcupacao === 80, `taxa=${abrigo.TaxaOcupacao}`);

console.log(`\n${passou}/${total} verificações passaram.`);
