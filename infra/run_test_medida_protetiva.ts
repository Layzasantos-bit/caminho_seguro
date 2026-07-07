import { RepositorioLocal } from "./repositorio_local.js";
import { MedidaProtetiva } from "../core/domain_B/medidaprotetiva.js";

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

function addDias(base: Date, dias: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + dias);
  return d;
}

console.log("=== Teste isolado da classe MedidaProtetiva ===\n");

// --- 1. Medida recém-criada, vencimento em 30 dias: deve estar vigente e sem alerta ---
const hoje = new Date();
const medida30 = new MedidaProtetiva(
  "1",
  "Afastamento do lar",
  "Medida de teste com 30 dias de vigência",
  hoje,
  addDias(hoje, 30),
  0,
  true
);
checar("medida com 30 dias está vigente", medida30.estaVigente);
checar("dias restantes ~30", medida30.diasRestantes >= 29 && medida30.diasRestantes <= 30, `diasRestantes=${medida30.diasRestantes}`);
checar("sem alerta quando falta muito tempo", medida30.verificarAlertas().length === 0);

// --- 2. Medida perto do vencimento (3 dias): deve gerar alerta de AVISO ---
const medidaPertoDeVencer = new MedidaProtetiva(
  "1",
  "Afastamento do lar",
  "Medida de teste perto do vencimento",
  hoje,
  addDias(hoje, 3),
  0,
  true
);
const alertasPerto = medidaPertoDeVencer.verificarAlertas();
checar("gera alerta quando faltam <= 5 dias", alertasPerto.length === 1, JSON.stringify(alertasPerto));
if (alertasPerto.length === 1) {
  checar("alerta é do tipo AVISO", alertasPerto[0].tipo === "AVISO", alertasPerto[0].tipo);
}

// --- 3. Medida já vencida: não deve estar vigente e não deve gerar alerta (a lógica atual só alerta se ainda vigente) ---
const medidaVencida = new MedidaProtetiva(
  "1",
  "Afastamento do lar",
  "Medida de teste já vencida",
  addDias(hoje, -40),
  addDias(hoje, -10),
  0,
  true
);
checar("medida vencida não está vigente", !medidaVencida.estaVigente);
checar("medida vencida não gera alerta (verificarAlertas só olha vigentes)", medidaVencida.verificarAlertas().length === 0);

// --- 4. Medida cancelada manualmente: não deve estar vigente mesmo dentro do prazo ---
const medidaCancelavel = new MedidaProtetiva(
  "1",
  "Afastamento do lar",
  "Medida de teste para cancelamento",
  hoje,
  addDias(hoje, 30),
  0,
  true
);
checar("antes de cancelar, está vigente", medidaCancelavel.estaVigente);
medidaCancelavel.cancelarMedida();
checar("depois de cancelarMedida(), não está mais vigente", !medidaCancelavel.estaVigente);

// --- 5. Renovação: estende o vencimento e incrementa o contador de renovações ---
const medidaParaRenovar = new MedidaProtetiva(
  "1",
  "Afastamento do lar",
  "Medida de teste para renovação",
  hoje,
  addDias(hoje, 3), // perto de vencer
  0,
  true
);
const diasAntes = medidaParaRenovar.diasRestantes;
medidaParaRenovar.renovarMedida(30);
checar(
  "renovarMedida(30) estende o prazo em ~30 dias",
  medidaParaRenovar.diasRestantes >= diasAntes + 28,
  `antes=${diasAntes} depois=${medidaParaRenovar.diasRestantes}`
);
checar("depois de renovar, não gera mais alerta de vencimento próximo", medidaParaRenovar.verificarAlertas().length === 0);

// --- 6. Renovação em medida inativa não deve ter efeito (só renova se this.ativa) ---
const medidaInativaParaRenovar = new MedidaProtetiva(
  "1",
  "Afastamento do lar",
  "Medida inativa",
  hoje,
  addDias(hoje, 3),
  0,
  false // já criada inativa
);
const vencimentoAntes = medidaInativaParaRenovar.diasRestantes;
medidaInativaParaRenovar.renovarMedida(30);
checar(
  "renovarMedida em medida inativa não altera o vencimento",
  medidaInativaParaRenovar.diasRestantes === vencimentoAntes,
  `antes=${vencimentoAntes} depois=${medidaInativaParaRenovar.diasRestantes}`
);

console.log("\n=== Teste integrado via RepositorioLocal (Advogado -> solicitarMedidaProtetiva -> Caso) ===\n");

const repo = new RepositorioLocal();
repo.seed();

// O seed já cria uma medida "Afastamento do lar" com 15 dias de vigência para o caso 1
const caso1 = repo.obterCasoPorId(1)!;
checar("caso 1 tem 1 medida protetiva após o seed", caso1.medidas.length === 1, `total=${caso1.medidas.length}`);
checar("a medida do seed está vigente", caso1.medidasAtivas.length === 1);

// Solicitar uma segunda medida protetiva para o mesmo caso, agora já vencendo em 2 dias, para forçar alerta
const advogado = repo.listarProfissionais().find(p => p.constructor.name === "Advogado")!;
const novaMedida = repo.solicitarMedidaProtetiva(1, advogado.id_profissional, "Proibição de aproximação", 2);
checar("nova medida foi anexada ao caso", caso1.medidas.length === 2, `total=${caso1.medidas.length}`);

const alertasCaso1 = caso1.verificarAlertas();
checar(
  "verificarAlertas do caso propaga o alerta da medida perto de vencer",
  alertasCaso1.some(a => a.mensagem.includes("Proibição de aproximação")),
  JSON.stringify(alertasCaso1.map(a => a.mensagem))
);

const alertasGerais = repo.obterAlertas();
checar(
  "obterAlertas() do repositório também inclui o alerta da medida",
  alertasGerais.some(a => a.mensagem.includes("Proibição de aproximação"))
);

// Cancelar a medida recém-criada e checar que ela some das ativas e dos alertas
novaMedida.cancelarMedida();
checar("após cancelar, medida não conta mais como ativa", caso1.medidasAtivas.length === 1, `ativas=${caso1.medidasAtivas.length}`);
checar(
  "após cancelar, o alerta dessa medida não aparece mais",
  !caso1.verificarAlertas().some(a => a.mensagem.includes("Proibição de aproximação"))
);

console.log(`\n${passou}/${total} verificações passaram.`);
