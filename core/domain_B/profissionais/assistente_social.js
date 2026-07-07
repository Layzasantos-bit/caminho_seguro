import { Profissional } from './profissional';
export class AssistenteSocial extends Profissional {
    constructor(id_profissional, nome, limiteAtendimento) {
        super(id_profissional, nome, 20);
    }
    realizarIntervencao(caso) {
        caso.adicionarEntrada(0, 'Realização da avaliação e mapeamento de vulnerabilidade social', this.nome, 'Em andamento');
    }
    encaminharParaAbrigo(caso, abrigo) {
        const novoOcupante = { id: caso.vitimaId, nome: "", isExterno: false };
        abrigo.Admitir(novoOcupante);
        caso.definirAbrigoAtual(abrigo.id); // Abrigo precisa expor getter id
        caso.adicionarEntrada(0, `Encaminhamento para o abrigo "${abrigo.nome}" realizado por ${this.nome}.`, this.nome, "Em andamento");
    }
}
