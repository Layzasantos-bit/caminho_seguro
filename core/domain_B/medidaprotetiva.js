import { Alerta } from "../../shared/alerta.ts";
export class MedidaProtetiva {
    id_vitima;
    tipo;
    descricao;
    dataemissao;
    datavencimento;
    renovacoes;
    ativa;
    constructor(id_vitima, tipo, descricao, dataemissao, datavencimento, renovacoes, ativa) {
        this.id_vitima = id_vitima;
        this.tipo = tipo;
        this.descricao = descricao;
        this.dataemissao = dataemissao;
        this.datavencimento = datavencimento;
        this.renovacoes = renovacoes;
        this.ativa = ativa;
    }
    get estaVigente() {
        const hoje = new Date();
        return this.ativa && hoje <= this.datavencimento;
    }
    get diasRestantes() {
        const hoje = new Date();
        const diferencamilisegundos = this.datavencimento.getTime() - hoje.getTime();
        const diferencaDias = Math.ceil(diferencamilisegundos / (1000 * 60 * 60 * 24));
        return diferencaDias;
    }
    renovarMedida(dias) {
        if (this.ativa) {
            this.datavencimento.setDate(this.datavencimento.getDate() + dias);
            this.renovacoes++;
        }
    }
    cancelarMedida() {
        this.ativa = false;
    }
    verificarAlertas() {
        if (!this.estaVigente) {
            return [];
        }
        if (this.diasRestantes <= 5) {
            return [new Alerta("AVISO", `A medida protetiva ${this.tipo} vencerá em ${this.diasRestantes} dias.`, String(this.id_vitima))];
        }
        return [];
    }
}
