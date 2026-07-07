import { Profissional } from "./profissional.js";
import { ICaso } from "../../../shared/interfaces.js";


export class Psicologo extends Profissional{
    constructor(id_profissional: number, nome: string, limiteAtendimento: number) {
        super(id_profissional, nome, 15);
    }

    public realizarIntervencao(caso: ICaso): void {
        caso.adicionarEntrada(0, `Realizado atendimento clínico de suporte por ${this.nome}.`, this.nome, 'Em andamento');
    }
}