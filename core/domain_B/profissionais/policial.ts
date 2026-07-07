import { ICaso } from "../../../shared/interfaces.js";
import {Profissional} from "./profissional.js";

export class Policial extends Profissional{
    constructor(id_profissional: number, nome: string, limiteAtendimento: number) {
        super(id_profissional, nome, 25);
    }

    public realizarIntervencao(caso: ICaso): void {
        caso.adicionarEntrada(0, `Realizada intervenção policial por ${this.nome}.`, this.nome, 'Em andamento'  );
    }
}