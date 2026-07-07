import { Profissional } from "./profissional";
export class Policial extends Profissional {
    constructor(id_profissional, nome, limiteAtendimento) {
        super(id_profissional, nome, 25);
    }
    realizarIntervencao(caso) {
        caso.adicionarEntrada(0, `Realizada intervenção policial por ${this.nome}.`, this.nome, 'Em andamento');
    }
}
