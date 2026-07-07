import { Profissional } from './profissional.js';
import { Abrigo } from '../abrigo.js';
import { ICaso } from '../../../shared/interfaces.js';

export class AssistenteSocial extends Profissional {
  constructor(id_profissional: number, nome: string, limiteAtendimento: number) {
    super(id_profissional, nome, 20);
  }

  public realizarIntervencao(caso: ICaso): void {
    caso.adicionarEntrada(0, 'Realização da avaliação e mapeamento de vulnerabilidade social', this.nome, 'Em andamento');

}

  public encaminharParaAbrigo(caso: ICaso & { vitimaId: number; definirAbrigoAtual(id: string): void }, abrigo: Abrigo): void {
    const novoOcupante = { id: caso.vitimaId, nome: "", isExterno: false };
    abrigo.Admitir(novoOcupante);
    caso.definirAbrigoAtual(abrigo.id); // Abrigo precisa expor getter id
    caso.adicionarEntrada(0, `Encaminhamento para o abrigo "${abrigo.nome}" realizado por ${this.nome}.`, this.nome, "Em andamento");
  }
}
