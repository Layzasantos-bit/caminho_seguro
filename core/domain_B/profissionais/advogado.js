import { Profissional } from "./profissional";
import { MedidaProtetiva } from "../medidaprotetiva";
export class Advogado extends Profissional {
    constructor(id_profissional, nome, limiteAtendimento) {
        super(id_profissional, nome, 20);
    }
    realizarIntervencao(caso) {
        caso.adicionarEntrada(0, 'Prestação de assistência jurídica iniciada', 'Advogado ' + this.nome, 'Em andamento');
    }
    solicitarMedidaProtetiva(caso, tipo) {
        const dataEmissao = new Date();
        const dataVencimento = new Date();
        dataVencimento.setDate(dataVencimento.getDate() + 30);
        const novaMedida = new MedidaProtetiva(caso.vitimaId, tipo, '', dataEmissao, dataVencimento, 0, true);
        caso.adicionarEntrada(0, `Medida protetiva ${tipo} solicitada`, 'Advogado ' + this.nome, 'Em andamento');
    }
}
