import { Alerta } from "../../shared/alerta.ts";
export class Abrigo {
    id_abrigo;
    nome;
    endereço;
    capacidade_abrigo;
    especialidade;
    ocupantes; //numero de pessoas atualmente no abrigo
    constructor(id_abrigo, nome, endereço, capacidade_abrigo, especialidade) {
        this.id_abrigo = id_abrigo;
        this.nome = nome;
        this.endereço = endereço;
        this.capacidade_abrigo = capacidade_abrigo;
        this.especialidade = especialidade;
        this.ocupantes = [];
    }
    get vagasDisponiveis() {
        return this.capacidade_abrigo - this.ocupantes.length;
    }
    get TaxaOcupacao() {
        return (this.ocupantes.length / this.capacidade_abrigo) * 100;
    }
    get estaLotado() {
        return this.vagasDisponiveis <= 0;
    }
    get id() { return this.id_abrigo; }
    Admitir(novoOcupante) {
        //Verifca se obrigo ja esta lotado, se sim, lança um erro
        if (this.estaLotado) {
            throw new Error("O abrigo está lotado. Não é possível admitir novos ocupantes.");
        }
        //para impedir de admitir a mesma pessoa duas vezes
        const jaestanoabrigo = this.ocupantes.some(ocupante => ocupante.id === novoOcupante.id);
        if (jaestanoabrigo) {
            throw new Error("A pessoa já está no abrigo.");
        }
        this.ocupantes.push(novoOcupante);
    }
    dispensar(ocupanteId) {
        const index = this.ocupantes.findIndex(ocupante => ocupante.id === ocupanteId);
        if (index === -1) {
            throw new Error("Ocupante não encontrado no abrigo.");
        }
        this.ocupantes.splice(index, 1);
    }
    verificarAlertas() {
        if (this.TaxaOcupacao >= 90) {
            return [new Alerta("AVISO", `O abrigo ${this.nome} está com ${this.TaxaOcupacao.toFixed(2)}% de ocupação.`, this.id_abrigo)];
        }
        return [];
    }
}
