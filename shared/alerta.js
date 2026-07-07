export class Alerta {
    tipo;
    mensagem; //abrigo, medida protetiva, ocorrência
    origem;
    constructor(tipo, mensagem, origem) {
        this.tipo = tipo;
        this.mensagem = mensagem;
        this.origem = origem;
    }
}
