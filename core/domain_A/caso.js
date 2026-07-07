import { NivelRisco, TipoViolencia, StatusAtendimento } from "../../shared/tipos.ts";
import { Historico } from "../../shared/historico.ts";
import { Alerta } from "../../shared/alerta.ts";
export class Caso {
    id;
    dataRelato;
    localizacao;
    tiposViolencia;
    vitimaId;
    medidas;
    _nivelRisco;
    _grauRisco;
    _historico;
    profissionaisIds;
    abrigoAtualId;
    _fatoresRisco;
    constructor(id, dataRelato, descricaoFatos, localizacao, grauRisco, vitimaId, tiposViolencia, fatoresRisco) {
        this.id = id;
        this.dataRelato = new Date(dataRelato);
        this.localizacao = localizacao;
        this.tiposViolencia = tiposViolencia;
        this.vitimaId = vitimaId;
        this._grauRisco = grauRisco;
        this.medidas = [];
        this._historico = [];
        this.profissionaisIds = [];
        this.abrigoAtualId = null;
        this._fatoresRisco = fatoresRisco;
        this._nivelRisco = this.calcularNivelRisco();
        this.adicionarEntrada(id, descricaoFatos, "Sistema", StatusAtendimento.EM_ANDAMENTO);
    }
    get nivelRisco() {
        return this._nivelRisco;
    }
    get grauRisco() {
        return this._grauRisco;
    }
    get vitimaEmAbrigo() {
        return this.abrigoAtualId !== null;
    }
    get medidasAtivas() {
        return this.medidas.filter(m => m.estaVigente);
    }
    calcularNivelRisco() {
        const fatores = this._fatoresRisco;
        let pontos = 0;
        if (this.tiposViolencia.includes(TipoViolencia.FISICA))
            pontos += 3;
        if (this.tiposViolencia.includes(TipoViolencia.SEXUAL))
            pontos += 3;
        if (this.tiposViolencia.includes(TipoViolencia.CARCERE))
            pontos += 3;
        if (this.tiposViolencia.includes(TipoViolencia.PSICOLOGICA))
            pontos += 2;
        if (this.tiposViolencia.includes(TipoViolencia.DIGITAL))
            pontos += 2;
        if (this.tiposViolencia.includes(TipoViolencia.STALKING))
            pontos += 2;
        if (this.tiposViolencia.includes(TipoViolencia.PATRIMONIAL))
            pontos += 1;
        if (this.tiposViolencia.includes(TipoViolencia.MORAL))
            pontos += 1;
        if (this.tiposViolencia.length >= 3)
            pontos += 2;
        if (fatores.temDependentes)
            pontos += 2;
        if (fatores.agressorNaCasa)
            pontos += 3;
        if (fatores.ameacasDeMorte)
            pontos += 4;
        if (fatores.usoDrogas)
            pontos += 2;
        if (fatores.isolamentoSocial)
            pontos += 1;
        if (fatores.dependenciaEconomica)
            pontos += 1;
        if (fatores.violenciaReincidente)
            pontos += 3;
        if (pontos >= 14)
            return NivelRisco.CRITICO;
        if (pontos >= 9)
            return NivelRisco.ALTO;
        if (pontos >= 5)
            return NivelRisco.MEDIO;
        return NivelRisco.BAIXO;
    }
    reavaliarsRisco(novosFatores, fatoresAtuais) {
        const fatoresAtualizados = { ...fatoresAtuais, ...novosFatores };
        this._fatoresRisco = fatoresAtualizados;
        const anterior = this._nivelRisco;
        this._nivelRisco = this.calcularNivelRisco();
        if (this._nivelRisco !== anterior) {
            this.adicionarEntrada(0, `Risco atualizado: ${anterior} → ${this._nivelRisco}`, "Sistema", StatusAtendimento.EM_ANDAMENTO);
        }
    }
    adicionarEntrada(id, descricao, autor, status) {
        this._historico.push(new Historico(id, descricao, autor, status));
    }
    obterHistorico() {
        return [...this._historico];
    }
    adicionarMedidaProtetiva(medida) {
        this.medidas.push(medida);
    }
    atribuirProfissional(profissionalId, nome, especialidade) {
        if (!this.profissionaisIds.includes(profissionalId)) {
            this.profissionaisIds.push(profissionalId);
            this.adicionarEntrada(0, `Profissional ${nome} (${especialidade}) atribuído ao caso.`, "Sistema", StatusAtendimento.EM_ANDAMENTO);
        }
    }
    definirAbrigoAtual(abrigoId) {
        this.abrigoAtualId = abrigoId;
        this.adicionarEntrada(0, `Vítima encaminhada ao abrigo ID ${abrigoId}.`, "Sistema", StatusAtendimento.CONCLUIDO);
    }
    verificarAlertas() {
        const alertas = [];
        if (this._nivelRisco === NivelRisco.CRITICO && !this.vitimaEmAbrigo) {
            alertas.push(new Alerta("URGENTE", `Caso ${this.id} CRÍTICO sem abrigo definido.`, "Ocorrencia"));
        }
        if (this._nivelRisco === NivelRisco.ALTO && this.profissionaisIds.length === 0) {
            alertas.push(new Alerta("URGENTE", `Caso ${this.id} de risco ALTO sem profissional atribuído.`, "Ocorrencia"));
        }
        this.medidas.forEach(m => alertas.push(...m.verificarAlertas()));
        return alertas;
    }
}
