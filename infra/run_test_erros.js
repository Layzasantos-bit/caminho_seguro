import { RepositorioLocal } from "./repositorio_local.ts";
import { TipoProfissional } from "../shared/tipos.ts";
const repo = new RepositorioLocal();
repo.seed();
let total = 0;
let passou = 0;
function esperarErro(nome, acao, mensagemEsperada) {
    total++;
    try {
        acao();
        console.log(`❌ FALHOU: "${nome}" deveria ter lançado erro, mas não lançou.`);
    }
    catch (e) {
        const msg = e.message;
        const ok = !mensagemEsperada || msg.includes(mensagemEsperada);
        if (ok) {
            passou++;
            console.log(`✅ OK: "${nome}" -> ${msg}`);
        }
        else {
            console.log(`❌ FALHOU: "${nome}" lançou erro diferente do esperado -> ${msg}`);
        }
    }
}
// 1. Buscar caso inexistente
esperarErro("caso inexistente", () => {
    // @ts-ignore acesso via método público que usa exigirCaso internamente
    repo.atribuirProfissionalAoCaso(9999, 1, "teste");
}, "Caso 9999 não encontrado");
// 2. Buscar profissional inexistente
esperarErro("profissional inexistente", () => {
    repo.atribuirProfissionalAoCaso(1, 9999, "teste");
}, "Profissional 9999 não encontrado");
// 3. Abrigo duplicado
esperarErro("abrigo com ID duplicado", () => {
    repo.criarAbrigo("ABR-001", "Abrigo Duplicado", "Endereço X", 10, "Geral");
}, "Já existe um abrigo com o ID ABR-001");
// 4. Abrigo lotado (ABR-001 já tem 4/5 vagas ocupadas após o seed; lotamos e estouramos)
esperarErro("admitir em abrigo lotado", () => {
    const abrigo = repo.obterAbrigoPorId("ABR-001");
    abrigo.Admitir({ id: 9101, nome: "Ocupante extra", isExterno: true }); // ocupa a última vaga
    abrigo.Admitir({ id: 9102, nome: "Vai estourar", isExterno: true }); // aqui deve estourar
}, "O abrigo está lotado");
// 5. Admitir a mesma pessoa duas vezes no abrigo
esperarErro("admitir ocupante duplicado no abrigo", () => {
    const abrigo = repo.obterAbrigoPorId("ABR-002");
    abrigo.Admitir({ id: 500, nome: "Fulana", isExterno: true });
    abrigo.Admitir({ id: 500, nome: "Fulana", isExterno: true });
}, "A pessoa já está no abrigo");
// 6. Dispensar ocupante que não existe
esperarErro("dispensar ocupante inexistente", () => {
    repo.dispensarVitimaDoAbrigo("ABR-002", 123456);
}, "Ocupante não encontrado no abrigo");
// 7. Solicitar medida protetiva com um profissional que não é advogado
esperarErro("medida protetiva solicitada por não-advogado", () => {
    const psicologa = repo.listarProfissionais().find(p => p.constructor.name === "Psicologo");
    repo.solicitarMedidaProtetiva(1, psicologa.id_profissional, "Afastamento do lar");
}, "Somente um Advogado pode solicitar medida protetiva");
// 8. Encaminhar para abrigo com um profissional que não é assistente social
esperarErro("encaminhamento a abrigo por não-assistente-social", () => {
    const policial = repo.listarProfissionais().find(p => p.constructor.name === "Policial");
    repo.encaminharVitimaParaAbrigo(2, "ABR-002", policial.id_profissional);
}, "Somente um Assistente Social pode encaminhar a vítima para um abrigo");
// 9. Profissional atinge o limite de atendimentos (Psicólogo: limite 15)
esperarErro("profissional além do limite de atendimento", () => {
    const psicologa = repo.criarProfissional(TipoProfissional.PSICOLOGO, "Dra. Sobrecarregada");
    for (let i = 1; i <= 15; i++) {
        psicologa.admitirCaso(i); // preenche o limite
    }
    psicologa.admitirCaso(16); // aqui deve estourar
}, "atingiu o limite de atendimento");
// 10. Vítima inexistente ao abrir caso
esperarErro("abrir caso para vítima inexistente", () => {
    repo.abrirCaso(9999, {
        descricaoFatos: "teste",
        localizacao: "teste",
        grauRisco: "baixo",
        tiposViolencia: [],
        fatoresRisco: {
            temDependentes: false,
            agressorNaCasa: false,
            ameacasDeMorte: false,
            usoDrogas: false,
            isolamentoSocial: false,
            dependenciaEconomica: false,
            violenciaReincidente: false,
        },
    });
}, "Vítima 9999 não encontrada");
console.log(`\n${passou}/${total} testes de erro passaram.`);
