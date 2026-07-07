import { NivelRisco, TipoViolencia, FatoresRisco, StatusAtendimento} from "../../shared/tipos.js";
import { IAvaliavel, IHistorico, INotificavel }                                from "../../shared/interfaces.js";
import { Historico }                                                            from "../../shared/historico.js";
import { MedidaProtetiva }                                                      from "../domain_B/medidaprotetiva.js";
import { Alerta }                                                                from "../../shared/alerta.js";

export class Caso implements IAvaliavel, IHistorico, INotificavel {

  readonly id:             number;
  readonly dataRelato:     Date;
  readonly localizacao:    string;
  readonly tiposViolencia: TipoViolencia[];
  readonly vitimaId:       number;

  medidas:                  MedidaProtetiva[];
  private _nivelRisco:      NivelRisco;
  private _grauRisco:       string;
  private _historico:       Historico[];
  private profissionaisIds: number[];
  private abrigoAtualId:    number | null;
  private _fatoresRisco:    FatoresRisco;

  constructor(
    id:             number,
    dataRelato:     string,
    descricaoFatos: string,
    localizacao:    string,
    grauRisco:      string,
    vitimaId:       number,
    tiposViolencia: TipoViolencia[],
    fatoresRisco:   FatoresRisco
  ) {
    this.id               = id;
    this.dataRelato       = new Date(dataRelato);
    this.localizacao      = localizacao;
    this.tiposViolencia   = tiposViolencia;
    this.vitimaId         = vitimaId;
    this._grauRisco       = grauRisco;
    this.medidas          = [];
    this._historico       = [];
    this.profissionaisIds = [];
    this.abrigoAtualId    = null;
    this._fatoresRisco    = fatoresRisco;
    this._nivelRisco      = this.calcularNivelRisco();

    this.adicionarEntrada(id, descricaoFatos, "Sistema", StatusAtendimento.EM_ANDAMENTO);
  }

  get nivelRisco(): NivelRisco {
    return this._nivelRisco;
  }

  get grauRisco(): string {
    return this._grauRisco;
  }

  get vitimaEmAbrigo(): boolean {
    return this.abrigoAtualId !== null;
  }

  get medidasAtivas(): MedidaProtetiva[] {
    return this.medidas.filter(m => m.estaVigente);
  }

  calcularNivelRisco(): NivelRisco {
    const fatores = this._fatoresRisco;
    let pontos = 0;

    if (this.tiposViolencia.includes(TipoViolencia.FISICA))      pontos += 3;
    if (this.tiposViolencia.includes(TipoViolencia.SEXUAL))      pontos += 3;
    if (this.tiposViolencia.includes(TipoViolencia.CARCERE))     pontos += 3;
    if (this.tiposViolencia.includes(TipoViolencia.PSICOLOGICA)) pontos += 2;
    if (this.tiposViolencia.includes(TipoViolencia.DIGITAL))     pontos += 2;
    if (this.tiposViolencia.includes(TipoViolencia.STALKING))    pontos += 2;
    if (this.tiposViolencia.includes(TipoViolencia.PATRIMONIAL)) pontos += 1;
    if (this.tiposViolencia.includes(TipoViolencia.MORAL))       pontos += 1;

    if (this.tiposViolencia.length >= 3) pontos += 2;

    if (fatores.temDependentes)       pontos += 2;
    if (fatores.agressorNaCasa)       pontos += 3;
    if (fatores.ameacasDeMorte)       pontos += 4;
    if (fatores.usoDrogas)            pontos += 2;
    if (fatores.isolamentoSocial)     pontos += 1;
    if (fatores.dependenciaEconomica) pontos += 1;
    if (fatores.violenciaReincidente) pontos += 3;

    if (pontos >= 14) return NivelRisco.CRITICO;
    if (pontos >= 9)  return NivelRisco.ALTO;
    if (pontos >= 5)  return NivelRisco.MEDIO;
    return NivelRisco.BAIXO;
  }

  reavaliarsRisco(novosFatores: Partial<FatoresRisco>, fatoresAtuais: FatoresRisco): void {
    const fatoresAtualizados = { ...fatoresAtuais, ...novosFatores };
    this._fatoresRisco       = fatoresAtualizados;
    const anterior           = this._nivelRisco;
    this._nivelRisco         = this.calcularNivelRisco();

    if (this._nivelRisco !== anterior) {
      this.adicionarEntrada(
        0,
        `Risco atualizado: ${anterior} → ${this._nivelRisco}`,
        "Sistema",
        StatusAtendimento.EM_ANDAMENTO
      );
    }
  }

  adicionarEntrada(
    id:        number,
    descricao: string,
    autor:     string,
    status:    StatusAtendimento
  ): void {
    this._historico.push(new Historico(id, descricao, autor, status));
  }

  obterHistorico(): Historico[] {
    return [...this._historico];
  }

  adicionarMedidaProtetiva(medida: MedidaProtetiva): void {
    this.medidas.push(medida);
  }

  atribuirProfissional(
    profissionalId: number,
    nome:           string,
    especialidade:  string
  ): void {
    if (!this.profissionaisIds.includes(profissionalId)) {
      this.profissionaisIds.push(profissionalId);
      this.adicionarEntrada(
        0,
        `Profissional ${nome} (${especialidade}) atribuído ao caso.`,
        "Sistema",
        StatusAtendimento.EM_ANDAMENTO
      );
    }
  }

  definirAbrigoAtual(abrigoId: number): void {
    this.abrigoAtualId = abrigoId;
    this.adicionarEntrada(
      0,
      `Vítima encaminhada ao abrigo ID ${abrigoId}.`,
      "Sistema",
      StatusAtendimento.CONCLUIDO
    );
  }

  verificarAlertas(): Alerta[] {
    const alertas: Alerta[] = [];

    if (this._nivelRisco === NivelRisco.CRITICO && !this.vitimaEmAbrigo) {
      alertas.push(new Alerta(
        "URGENTE",
        `Caso ${this.id} CRÍTICO sem abrigo definido.`,
        "Ocorrencia"
      ));
    }

    if (this._nivelRisco === NivelRisco.ALTO && this.profissionaisIds.length === 0) {
      alertas.push(new Alerta(
        "URGENTE",
        `Caso ${this.id} de risco ALTO sem profissional atribuído.`,
        "Ocorrencia"
      ));
    }

    this.medidas.forEach(m => alertas.push(...m.verificarAlertas()));

    return alertas;
  }
}