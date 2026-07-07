export class Historico {
    id;
    data;
    descricao;
    autor;
    status;
    constructor(id, descricao, autor, status) {
        this.id = id;
        this.descricao = descricao;
        this.autor = autor;
        this.data = new Date();
        this.status = status;
    }
    get dataFormatada() {
        return this.data.toLocaleDateString("pt-BR");
    }
    get horaFormatada() {
        return this.data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }
}
