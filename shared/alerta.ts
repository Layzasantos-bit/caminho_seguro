export class Alerta {
  readonly tipo:     "URGENTE" | "AVISO" | "INFO";
  readonly mensagem: string; //abrigo, medida protetiva, ocorrência
  readonly origem:   string;

  constructor(
    tipo:     "URGENTE" | "AVISO" | "INFO",
    mensagem: string,
    origem:   string
  ) {
    this.tipo     = tipo;
    this.mensagem = mensagem;
    this.origem   = origem;  
  }
}