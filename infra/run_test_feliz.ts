import { RepositorioLocal } from "./repositorio_local.js";

const repo = new RepositorioLocal();
repo.seed();

console.log("=== Casos ===");
for (const c of repo.listarCasos()) {
  console.log(`Caso #${c.id} | risco: ${c.nivelRisco} | vitimaId: ${c.vitimaId} | em abrigo: ${c.vitimaEmAbrigo}`);
}

console.log("\n=== Alertas ===");
for (const a of repo.obterAlertas()) {
  console.log(`[${a.tipo}] (${a.origem}) ${a.mensagem}`);
}

console.log("\n=== Estatísticas ===");
console.log(repo.estatisticas());

for (const caso of repo.listarCasos()) {
  console.log(`\n=== Histórico do caso ${caso.id} ===`);
  for (const h of caso.obterHistorico()) {
    console.log(`[${h.dataFormatada} ${h.horaFormatada}] (${h.status}) ${h.autor}: ${h.descricao}`);
  }
}
