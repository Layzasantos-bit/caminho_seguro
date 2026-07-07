export class Profissional {
    id_profissional;
    nome;
    limiteAtendimento;
    casosAtivos; //lista de casos sob responsabilidade do profissional
    constructor(id_profissional, nome, limiteAtendimento) {
        this.id_profissional = id_profissional;
        this.nome = nome;
        this.limiteAtendimento = limiteAtendimento;
        this.casosAtivos = [];
    }
    get estaDisponivel() {
        return this.casosAtivos.length < this.limiteAtendimento;
    }
    get cargaDeTrabalho() {
        return (this.casosAtivos.length / this.limiteAtendimento) * 100;
    }
    admitirCaso(id_caso) {
        if (!this.estaDisponivel) {
            throw new Error(`O profissional ${this.nome} atingiu o limite de atendimento.`);
        }
        this.casosAtivos.push(id_caso.toString());
    }
    liberarCaso(id_caso) {
        const index = this.casosAtivos.indexOf(id_caso.toString());
        if (index != -1) {
            this.casosAtivos.splice(index, 1);
        }
    }
}
