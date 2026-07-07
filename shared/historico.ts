import { StatusAtendimento } from "./tipos.js";

export class Historico {
  readonly id:        number;
  readonly data:      Date;
  readonly descricao: string;
  readonly autor:     string;
  readonly status:    StatusAtendimento;

  constructor(
    id:        number,
    descricao: string,
    autor:     string,
    status:    StatusAtendimento
  ) {
    this.id        = id;
    this.descricao = descricao;
    this.autor     = autor;
    this.data      = new Date();
    this.status    = status;
  }

  get dataFormatada(): string {
    return this.data.toLocaleDateString("pt-BR"); 
  }

  get horaFormatada(): string {
    return this.data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
}