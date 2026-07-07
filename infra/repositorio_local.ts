

import { Caso }               from "../core/domain_A/caso.ts";
import { Vitima }              from "../core/domain_A/vitima.ts";
import { Abrigo }               from "../core/domain_B/abrigo.ts";
import { MedidaProtetiva }      from "../core/domain_B/medidaprotetiva.ts";
import { Profissional }         from "../core/domain_B/profissionais/profissional.ts";
import { Psicologo }            from "../core/domain_B/profissionais/psicologo.ts";
import { Advogado }             from "../core/domain_B/profissionais/advogado.ts";
import { Policial }             from "../core/domain_B/profissionais/policial.ts";
import { AssistenteSocial }     from "../core/domain_B/profissionais/assistente_social.ts";
import { Alerta }               from "../shared/alerta.ts";
import { Ocupante }             from "../shared/interfaces.ts";
import {
  TipoViolencia,
  FatoresRisco,
  TipoProfissional,
  StatusAtendimento,
} from "../shared/tipos.ts";

// -----------------------------------------------------------------------------
// Tipos auxiliares de entrada, só para deixar as chamadas do repositório
// mais legíveis nos testes.
// -----------------------------------------------------------------------------

export interface DadosVitima {
  nome:           string;
  cpf:            string;
  dataNascimento: string; // "AAAA-MM-DD"
  telefone:       string;
  endereco:       string;
}

export interface DadosNovoCaso {
  descricaoFatos: string;
  localizacao:    string;
  grauRisco:      string;
  tiposViolencia: TipoViolencia[];
  fatoresRisco:   FatoresRisco;
}

export interface Estatisticas {
  totalCasos:            number;
  casosPorNivelRisco:     Record<string, number>;
  totalVitimas:           number;
  vitimasReincidentes:    number;
  totalAbrigos:           number;
  totalVagasDisponiveis:  number;
  abrigosLotados:         number;
  medidasVigentes:        number;
  medidasAVencer:         number;
}

// -----------------------------------------------------------------------------
// Repositório local
// -----------------------------------------------------------------------------

export class RepositorioLocal {
  private casos:         Map<number, Caso>          = new Map();
  private vitimas:        Map<number, Vitima>         = new Map();
  private abrigos:        Map<string, Abrigo>          = new Map();
  private profissionais:  Map<number, Profissional>    = new Map();

  private proximoIdCaso:         number = 1;
  private proximoIdVitima:       number = 1;
  private proximoIdProfissional: number = 1;

  // ---------------------------------------------------------------------
  // VÍTIMAS
  // ---------------------------------------------------------------------

  public criarVitima(dados: DadosVitima): Vitima {
    const id = this.proximoIdVitima++;

    // idOcorrencia / idMedida / idAtendimento / idDependente ainda não
    // existem nesse ponto, então usamos 0 como "sem vínculo" até que o
    // caso seja aberto (registrarOcorrencia atualiza o histórico interno).
    const vitima = new Vitima(
      id,
      dados.nome,
      dados.cpf,
      dados.dataNascimento,
      dados.telefone,
      dados.endereco,
      0, // idOcorrencia
      0, // idMedida
      0, // idAtendimento
      0  // idDependente
    );

    this.vitimas.set(id, vitima);
    return vitima;
  }

  public obterVitimaPorId(id: number): Vitima | undefined {
    return this.vitimas.get(id);
  }

  public listarVitimas(): Vitima[] {
    return [...this.vitimas.values()];
  }

  // ---------------------------------------------------------------------
  // CASOS
  // ---------------------------------------------------------------------

  public abrirCaso(vitimaId: number, dados: DadosNovoCaso): Caso {
    const vitima = this.vitimas.get(vitimaId);
    if (!vitima) {
      throw new Error(`Vítima ${vitimaId} não encontrada.`);
    }

    const id = this.proximoIdCaso++;
    const dataRelato = new Date().toISOString();

    const caso = new Caso(
      id,
      dataRelato,
      dados.descricaoFatos,
      dados.localizacao,
      dados.grauRisco,
      vitimaId,
      dados.tiposViolencia,
      dados.fatoresRisco
    );

    this.casos.set(id, caso);
    vitima.registrarOcorrencia(id);

    return caso;
  }

  public obterCasoPorId(id: number): Caso | undefined {
    return this.casos.get(id);
  }

  public listarCasos(): Caso[] {
    return [...this.casos.values()];
  }

  public reavaliarRisco(
    casoId: number,
    fatoresAtuais: FatoresRisco,
    novosFatores: Partial<FatoresRisco>
  ): void {
    const caso = this.exigirCaso(casoId);
    caso.reavaliarsRisco(novosFatores, fatoresAtuais);
  }

  // ---------------------------------------------------------------------
  // PROFISSIONAIS
  // ---------------------------------------------------------------------

  public criarProfissional(
    tipo: TipoProfissional | "Policial",
    nome: string
  ): Profissional {
    const id = this.proximoIdProfissional++;
    let profissional: Profissional;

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

  public obterProfissionalPorId(id: number): Profissional | undefined {
    return this.profissionais.get(id);
  }

  public listarProfissionais(): Profissional[] {
    return [...this.profissionais.values()];
  }

  public atribuirProfissionalAoCaso(
    casoId: number,
    profissionalId: number,
    especialidade: string
  ): void {
    const caso = this.exigirCaso(casoId);
    const profissional = this.exigirProfissional(profissionalId);

    profissional.admitirCaso(casoId);
    caso.atribuirProfissional(profissionalId, profissional.nome, especialidade);
  }

  public realizarIntervencao(casoId: number, profissionalId: number): void {
    const caso = this.exigirCaso(casoId);
    const profissional = this.exigirProfissional(profissionalId);
    profissional.realizarIntervencao(caso);
  }

  // ---------------------------------------------------------------------
  // ABRIGOS
  // ---------------------------------------------------------------------

  public criarAbrigo(
    idAbrigo: string,
    nome: string,
    endereco: string,
    capacidade: number,
    especialidade: string
  ): Abrigo {
    if (this.abrigos.has(idAbrigo)) {
      throw new Error(`Já existe um abrigo com o ID ${idAbrigo}.`);
    }
    const abrigo = new Abrigo(idAbrigo, nome, endereco, capacidade, especialidade);
    this.abrigos.set(idAbrigo, abrigo);
    return abrigo;
  }

  public obterAbrigoPorId(id: string): Abrigo | undefined {
    return this.abrigos.get(id);
  }

  public listarAbrigos(): Abrigo[] {
    return [...this.abrigos.values()];
  }

  public encaminharVitimaParaAbrigo(
    casoId: number,
    abrigoId: string,
    assistenteSocialId: number
  ): void {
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
    assistente.encaminharParaAbrigo(
      caso as unknown as Parameters<AssistenteSocial["encaminharParaAbrigo"]>[0],
      abrigo
    );

    void vitima; // mantido para eventual auditoria futura (ex.: registrar no histórico da vítima)
  }

  public dispensarVitimaDoAbrigo(abrigoId: string, vitimaId: number): void {
    const abrigo = this.exigirAbrigo(abrigoId);
    abrigo.dispensar(vitimaId);
  }

  // ---------------------------------------------------------------------
  // MEDIDAS PROTETIVAS
  // ---------------------------------------------------------------------

  public solicitarMedidaProtetiva(
    casoId: number,
    advogadoId: number,
    tipo: string,
    diasVigencia: number = 30
  ): MedidaProtetiva {
    const caso = this.exigirCaso(casoId);
    const advogado = this.exigirProfissional(advogadoId);

    if (!(advogado instanceof Advogado)) {
      throw new Error("Somente um Advogado pode solicitar medida protetiva.");
    }

    const dataEmissao = new Date();
    const dataVencimento = new Date();
    dataVencimento.setDate(dataVencimento.getDate() + diasVigencia);

    const medida = new MedidaProtetiva(
      String(caso.vitimaId),
      tipo,
      "",
      dataEmissao,
      dataVencimento,
      0,
      true
    );

    caso.adicionarMedidaProtetiva(medida);
    caso.adicionarEntrada(
      0,
      `Medida protetiva ${tipo} solicitada`,
      "Advogado " + advogado.nome,
      StatusAtendimento.EM_ANDAMENTO
    );

    return medida;
  }

  // ---------------------------------------------------------------------
  // ALERTAS
  // ---------------------------------------------------------------------

  public obterAlertas(): Alerta[] {
    const alertas: Alerta[] = [];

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

  public estatisticas(): Estatisticas {
    const casos = this.listarCasos();
    const casosPorNivelRisco: Record<string, number> = {};

    for (const caso of casos) {
      casosPorNivelRisco[caso.nivelRisco] = (casosPorNivelRisco[caso.nivelRisco] ?? 0) + 1;
    }

    const vitimas = this.listarVitimas();
    const abrigos = this.listarAbrigos();

    let totalVagasDisponiveis = 0;
    let abrigosLotados = 0;
    for (const abrigo of abrigos) {
      totalVagasDisponiveis += abrigo.vagasDisponiveis;
      if (abrigo.estaLotado) abrigosLotados++;
    }

    let medidasVigentes = 0;
    let medidasAVencer = 0;
    for (const caso of casos) {
      for (const medida of caso.medidas) {
        if (medida.estaVigente) {
          medidasVigentes++;
          if (medida.diasRestantes <= 5) medidasAVencer++;
        }
      }
    }

    return {
      totalCasos:           casos.length,
      casosPorNivelRisco,
      totalVitimas:         vitimas.length,
      vitimasReincidentes:  vitimas.filter(v => v.ehReincidente).length,
      totalAbrigos:         abrigos.length,
      totalVagasDisponiveis,
      abrigosLotados,
      medidasVigentes,
      medidasAVencer,
    };
  }

  // ---------------------------------------------------------------------
  // Helpers privados
  // ---------------------------------------------------------------------

  private exigirCaso(id: number): Caso {
    const caso = this.casos.get(id);
    if (!caso) throw new Error(`Caso ${id} não encontrado.`);
    return caso;
  }

  private exigirVitima(id: number): Vitima {
    const vitima = this.vitimas.get(id);
    if (!vitima) throw new Error(`Vítima ${id} não encontrada.`);
    return vitima;
  }

  private exigirAbrigo(id: string): Abrigo {
    const abrigo = this.abrigos.get(id);
    if (!abrigo) throw new Error(`Abrigo ${id} não encontrado.`);
    return abrigo;
  }

  private exigirProfissional(id: number): Profissional {
    const profissional = this.profissionais.get(id);
    if (!profissional) throw new Error(`Profissional ${id} não encontrado.`);
    return profissional;
  }

  // ---------------------------------------------------------------------
  // SEED — popula o repositório com dados fictícios para testes rápidos
  // ---------------------------------------------------------------------

  public seed(): void {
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

    const psicologa   = this.criarProfissional(TipoProfissional.PSICOLOGO, "Dra. Ana Lima");
    const advogado     = this.criarProfissional(TipoProfissional.ADVOGADO, "Dr. Carlos Nunes");
    const assistente   = this.criarProfissional(TipoProfissional.ASSISTENTE_SOCIAL, "Bruna Alves");
    const policial     = this.criarProfissional("Policial", "Sgt. Pedro Rocha");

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
