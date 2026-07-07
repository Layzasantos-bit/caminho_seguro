// =============================================================================
// Caminho Seguro — Repositório Local (in-memory)
// -----------------------------------------------------------------------------
// Substitui o Repositorio.ts baseado em Supabase por uma versão 100% em
// memória, útil para testar as regras de negócio (Caso, Vítima, Abrigo,
// MedidaProtetiva, Profissionais) sem depender de banco de dados.
//
// Local sugerido: src/data/repositorio_local.ts
// (mantém os mesmos caminhos relativos usados pelo restante do projeto)
// =============================================================================
import { Caso } from "../core/domain_A/caso.ts";
import { Vitima } from "../core/domain_A/vitima.ts";
import { Abrigo } from "../core/domain_B/abrigo.ts";
import { MedidaProtetiva } from "../core/domain_B/medidaprotetiva.ts";
import { Psicologo } from "../core/domain_B/profissionais/psicologo.ts";
import { Advogado } from "../core/domain_B/profissionais/advogado.ts";
import { Policial } from "../core/domain_B/profissionais/policial.ts";
import { AssistenteSocial } from "../core/domain_B/profissionais/assistente_social.ts";
import { TipoViolencia, TipoProfissional, StatusAtendimento, } from "../shared/tipos.ts";
// -----------------------------------------------------------------------------
// Repositório local
// -----------------------------------------------------------------------------
export class RepositorioLocal {
    casos = new Map();
    vitimas = new Map();
    abrigos = new Map();
    profissionais = new Map();
    proximoIdCaso = 1;
    proximoIdVitima = 1;
    proximoIdProfissional = 1;
    // ---------------------------------------------------------------------
    // VÍTIMAS
    // ---------------------------------------------------------------------
    criarVitima(dados) {
        const id = this.proximoIdVitima++;
        // idOcorrencia / idMedida / idAtendimento / idDependente ainda não
        // existem nesse ponto, então usamos 0 como "sem vínculo" até que o
        // caso seja aberto (registrarOcorrencia atualiza o histórico interno).
        const vitima = new Vitima(id, dados.nome, dados.cpf, dados.dataNascimento, dados.telefone, dados.endereco, 0, // idOcorrencia
        0, // idMedida
        0, // idAtendimento
        0 // idDependente
        );
        this.vitimas.set(id, vitima);
        return vitima;
    }
    obterVitimaPorId(id) {
        return this.vitimas.get(id);
    }
    listarVitimas() {
        return [...this.vitimas.values()];
    }
    // ---------------------------------------------------------------------
    // CASOS
    // ---------------------------------------------------------------------
    abrirCaso(vitimaId, dados) {
        const vitima = this.vitimas.get(vitimaId);
        if (!vitima) {
            throw new Error(`Vítima ${vitimaId} não encontrada.`);
        }
        const id = this.proximoIdCaso++;
        const dataRelato = new Date().toISOString();
        const caso = new Caso(id, dataRelato, dados.descricaoFatos, dados.localizacao, dados.grauRisco, vitimaId, dados.tiposViolencia, dados.fatoresRisco);
        this.casos.set(id, caso);
        vitima.registrarOcorrencia(id);
        return caso;
    }
    obterCasoPorId(id) {
        return this.casos.get(id);
    }
    listarCasos() {
        return [...this.casos.values()];
    }
    reavaliarRisco(casoId, fatoresAtuais, novosFatores) {
        const caso = this.exigirCaso(casoId);
        caso.reavaliarsRisco(novosFatores, fatoresAtuais);
    }
    // ---------------------------------------------------------------------
    // PROFISSIONAIS
    // ---------------------------------------------------------------------
    criarProfissional(tipo, nome) {
        const id = this.proximoIdProfissional++;
        let profissional;
        switch (tipo) {
            case TipoProfissional.PSICOLOGO:
                profissional = new Psicologo(id, nome, 15);
                break;
            case TipoProfissional.ADVOGADO:
                profissional = new Advogado(id, nome, 20);
                break;
            case TipoProfissional.ASSISTENTE_SOCIAL:
                profissional = new AssistenteSocial(id, nome, 20);
                break;
            case "Policial":
                profissional = new Policial(id, nome, 25);
                break;
            default:
                throw new Error(`Tipo de profissional "${tipo}" ainda não possui classe implementada.`);
        }
        this.profissionais.set(id, profissional);
        return profissional;
    }
    obterProfissionalPorId(id) {
        return this.profissionais.get(id);
    }
    listarProfissionais() {
        return [...this.profissionais.values()];
    }
    atribuirProfissionalAoCaso(casoId, profissionalId, especialidade) {
        const caso = this.exigirCaso(casoId);
        const profissional = this.exigirProfissional(profissionalId);
        profissional.admitirCaso(casoId);
        caso.atribuirProfissional(profissionalId, profissional.nome, especialidade);
    }
    realizarIntervencao(casoId, profissionalId) {
        const caso = this.exigirCaso(casoId);
        const profissional = this.exigirProfissional(profissionalId);
        profissional.realizarIntervencao(caso);
    }
    // ---------------------------------------------------------------------
    // ABRIGOS
    // ---------------------------------------------------------------------
    criarAbrigo(idAbrigo, nome, endereco, capacidade, especialidade) {
        if (this.abrigos.has(idAbrigo)) {
            throw new Error(`Já existe um abrigo com o ID ${idAbrigo}.`);
        }
        const abrigo = new Abrigo(idAbrigo, nome, endereco, capacidade, especialidade);
        this.abrigos.set(idAbrigo, abrigo);
        return abrigo;
    }
    obterAbrigoPorId(id) {
        return this.abrigos.get(id);
    }
    listarAbrigos() {
        return [...this.abrigos.values()];
    }
    encaminharVitimaParaAbrigo(casoId, abrigoId, assistenteSocialId) {
        const caso = this.exigirCaso(casoId);
        const abrigo = this.exigirAbrigo(abrigoId);
        const vitima = this.exigirVitima(caso.vitimaId);
        const assistente = this.exigirProfissional(assistenteSocialId);
        if (!(assistente instanceof AssistenteSocial)) {
            throw new Error("Somente um Assistente Social pode encaminhar a vítima para um abrigo.");
        }
        // Caso implementa a superfície mínima esperada por
        // AssistenteSocial.encaminharParaAbrigo (adicionarEntrada, vitimaId,
        // definirAbrigoAtual), então pode ser usado diretamente.
        assistente.encaminharParaAbrigo(caso, abrigo);
        void vitima; // mantido para eventual auditoria futura (ex.: registrar no histórico da vítima)
    }
    dispensarVitimaDoAbrigo(abrigoId, vitimaId) {
        const abrigo = this.exigirAbrigo(abrigoId);
        abrigo.dispensar(vitimaId);
    }
    // ---------------------------------------------------------------------
    // MEDIDAS PROTETIVAS
    // ---------------------------------------------------------------------
    solicitarMedidaProtetiva(casoId, advogadoId, tipo, diasVigencia = 30) {
        const caso = this.exigirCaso(casoId);
        const advogado = this.exigirProfissional(advogadoId);
        if (!(advogado instanceof Advogado)) {
            throw new Error("Somente um Advogado pode solicitar medida protetiva.");
        }
        const dataEmissao = new Date();
        const dataVencimento = new Date();
        dataVencimento.setDate(dataVencimento.getDate() + diasVigencia);
        const medida = new MedidaProtetiva(String(caso.vitimaId), tipo, "", dataEmissao, dataVencimento, 0, true);
        caso.adicionarMedidaProtetiva(medida);
        caso.adicionarEntrada(0, `Medida protetiva ${tipo} solicitada`, "Advogado " + advogado.nome, StatusAtendimento.EM_ANDAMENTO);
        return medida;
    }
    // ---------------------------------------------------------------------
    // ALERTAS
    // ---------------------------------------------------------------------
    obterAlertas() {
        const alertas = [];
        for (const caso of this.casos.values()) {
            alertas.push(...caso.verificarAlertas());
        }
        for (const abrigo of this.abrigos.values()) {
            alertas.push(...abrigo.verificarAlertas());
        }
        return alertas;
    }
    // ---------------------------------------------------------------------
    // ESTATÍSTICAS (equivalente ao antigo método baseado em SQL)
    // ---------------------------------------------------------------------
    estatisticas() {
        const casos = this.listarCasos();
        const casosPorNivelRisco = {};
        for (const caso of casos) {
            casosPorNivelRisco[caso.nivelRisco] = (casosPorNivelRisco[caso.nivelRisco] ?? 0) + 1;
        }
        const vitimas = this.listarVitimas();
        const abrigos = this.listarAbrigos();
        let totalVagasDisponiveis = 0;
        let abrigosLotados = 0;
        for (const abrigo of abrigos) {
            totalVagasDisponiveis += abrigo.vagasDisponiveis;
            if (abrigo.estaLotado)
                abrigosLotados++;
        }
        let medidasVigentes = 0;
        let medidasAVencer = 0;
        for (const caso of casos) {
            for (const medida of caso.medidas) {
                if (medida.estaVigente) {
                    medidasVigentes++;
                    if (medida.diasRestantes <= 5)
                        medidasAVencer++;
                }
            }
        }
        return {
            totalCasos: casos.length,
            casosPorNivelRisco,
            totalVitimas: vitimas.length,
            vitimasReincidentes: vitimas.filter(v => v.ehReincidente).length,
            totalAbrigos: abrigos.length,
            totalVagasDisponiveis,
            abrigosLotados,
            medidasVigentes,
            medidasAVencer,
        };
    }
    // ---------------------------------------------------------------------
    // Helpers privados
    // ---------------------------------------------------------------------
    exigirCaso(id) {
        const caso = this.casos.get(id);
        if (!caso)
            throw new Error(`Caso ${id} não encontrado.`);
        return caso;
    }
    exigirVitima(id) {
        const vitima = this.vitimas.get(id);
        if (!vitima)
            throw new Error(`Vítima ${id} não encontrada.`);
        return vitima;
    }
    exigirAbrigo(id) {
        const abrigo = this.abrigos.get(id);
        if (!abrigo)
            throw new Error(`Abrigo ${id} não encontrado.`);
        return abrigo;
    }
    exigirProfissional(id) {
        const profissional = this.profissionais.get(id);
        if (!profissional)
            throw new Error(`Profissional ${id} não encontrado.`);
        return profissional;
    }
    // ---------------------------------------------------------------------
    // SEED — popula o repositório com dados fictícios para testes rápidos
    // ---------------------------------------------------------------------
    seed() {
        const vitima1 = this.criarVitima({
            nome: "Maria da Silva",
            cpf: "000.000.000-00",
            dataNascimento: "1990-04-12",
            telefone: "(11) 90000-0000",
            endereco: "Endereço sigiloso 1",
        });
        const vitima2 = this.criarVitima({
            nome: "Joana Souza",
            cpf: "111.111.111-11",
            dataNascimento: "1985-09-03",
            telefone: "(11) 90000-1111",
            endereco: "Endereço sigiloso 2",
        });
        const caso1 = this.abrirCaso(vitima1.id, {
            descricaoFatos: "Relato de agressão física reiterada com ameaças de morte.",
            localizacao: "Zona Leste - SP",
            grauRisco: "alto",
            tiposViolencia: [TipoViolencia.FISICA, TipoViolencia.PSICOLOGICA],
            fatoresRisco: {
                temDependentes: true,
                agressorNaCasa: true,
                ameacasDeMorte: true,
                usoDrogas: false,
                isolamentoSocial: true,
                dependenciaEconomica: true,
                violenciaReincidente: true,
            },
        });
        const caso2 = this.abrirCaso(vitima2.id, {
            descricaoFatos: "Relato de violência patrimonial e moral.",
            localizacao: "Zona Sul - SP",
            grauRisco: "médio",
            tiposViolencia: [TipoViolencia.PATRIMONIAL, TipoViolencia.MORAL],
            fatoresRisco: {
                temDependentes: false,
                agressorNaCasa: false,
                ameacasDeMorte: false,
                usoDrogas: false,
                isolamentoSocial: false,
                dependenciaEconomica: true,
                violenciaReincidente: false,
            },
        });
        const psicologa = this.criarProfissional(TipoProfissional.PSICOLOGO, "Dra. Ana Lima");
        const advogado = this.criarProfissional(TipoProfissional.ADVOGADO, "Dr. Carlos Nunes");
        const assistente = this.criarProfissional(TipoProfissional.ASSISTENTE_SOCIAL, "Bruna Alves");
        const policial = this.criarProfissional("Policial", "Sgt. Pedro Rocha");
        this.atribuirProfissionalAoCaso(caso1.id, psicologa.id_profissional, "Apoio psicológico");
        this.atribuirProfissionalAoCaso(caso1.id, advogado.id_profissional, "Assistência jurídica");
        this.atribuirProfissionalAoCaso(caso1.id, policial.id_profissional, "Segurança");
        this.atribuirProfissionalAoCaso(caso2.id, assistente.id_profissional, "Assistência social");
        this.solicitarMedidaProtetiva(caso1.id, advogado.id_profissional, "Afastamento do lar", 15);
        const abrigo1 = this.criarAbrigo("ABR-001", "Casa Abrigo Esperança", "Endereço sigiloso do abrigo", 5, "Geral");
        this.criarAbrigo("ABR-002", "Casa Abrigo Renascer", "Endereço sigiloso do abrigo 2", 3, "Mulheres com dependentes");
        this.encaminharVitimaParaAbrigo(caso1.id, abrigo1.id, assistente.id_profissional);
        // Ocupa quase todas as vagas restantes do abrigo 1 para testar o alerta de lotação
        abrigo1.Admitir({ id: 9001, nome: "Ocupante de teste 1", isExterno: true });
        abrigo1.Admitir({ id: 9002, nome: "Ocupante de teste 2", isExterno: true });
        abrigo1.Admitir({ id: 9003, nome: "Ocupante de teste 3", isExterno: true });
    }
}
