import { NivelRisco } from "./tipos.js";
import { Historico } from "./historico.js";
import { Alerta }   from './alerta.js'




export interface Ocupante{
    id: number;
    nome: string;
    isExterno: boolean;
}

export interface IAvaliavel {
  calcularNivelRisco(): NivelRisco;
}

export interface IHistorico {
  adicionarEntrada(
    id:        number,
    descricao: string,
    autor:     string,
    status:    string
  ): void;
  obterHistorico(): Historico[];
}

export interface INotificavel {
  verificarAlertas(): Alerta[];
}

export interface ICaso {
  adicionarEntrada(id: number, descricao: string, autor: string, status: string): void;
  definirAbrigo?(abrigoId: number): void;
}