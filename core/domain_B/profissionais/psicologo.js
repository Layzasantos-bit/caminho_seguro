import { Profissional } from "./profissional";
export class Psicologo extends Profissional {
    constructor(id_profissional, nome, limiteAtendimento) {
        super(id_profissional, nome, 15);
    }
    realizarIntervencao(caso) {
        caso.adicionarEntrada(0, `Realizado atendimento clínico de suporte por ${this.nome}.`, this.nome, 'Em andamento');
    }
}
