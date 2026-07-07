import {Profissional} from "./profissional.js";
import { MedidaProtetiva } from "../medidaprotetiva.js";
import {ICaso} from "../../../shared/interfaces.js";

export class Advogado extends Profissional{
    constructor(id_profissional: number, nome: string, limiteAtendimento: number) {
        super(id_profissional, nome, 20);
    }

    public realizarIntervencao(caso: ICaso): void {
        caso.adicionarEntrada(0, 'Prestação de assistência jurídica iniciada', 'Advogado ' + this.nome, 'Em andamento');
    }

   
    public solicitarMedidaProtetiva(caso: ICaso & { vitimaId: string }, tipo: string): void {
           const dataEmissao    = new Date();
           const dataVencimento = new Date();
           dataVencimento.setDate(dataVencimento.getDate() + 30);

           const novaMedida = new MedidaProtetiva(caso.vitimaId, tipo, '', dataEmissao, dataVencimento, 0, true);
           caso.adicionarEntrada(0, `Medida protetiva ${tipo} solicitada`, 'Advogado ' + this.nome, 'Em andamento');
    }
}