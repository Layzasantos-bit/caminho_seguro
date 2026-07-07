import {ICaso} from "../../../shared/interfaces.js";

export abstract class Profissional{
    public id_profissional: number;
    public nome: string;
    public limiteAtendimento: number;
    protected casosAtivos: string[]; //lista de casos sob responsabilidade do profissional

    constructor(id_profissional: number, nome: string, limiteAtendimento: number) {
        this.id_profissional = id_profissional;
        this.nome = nome;
        this.limiteAtendimento = limiteAtendimento;
        this.casosAtivos = [];
    }

    get estaDisponivel(): boolean {
        return this.casosAtivos.length < this.limiteAtendimento;
    }

    get cargaDeTrabalho(): number {
        return (this.casosAtivos.length / this.limiteAtendimento) * 100;
    }

    public admitirCaso(id_caso: number): void{
        if(!this.estaDisponivel){
            throw new Error(`O profissional ${this.nome} atingiu o limite de atendimento.`);
        }
        this.casosAtivos.push(id_caso.toString());
    }

    public liberarCaso(id_caso: number): void{
        const index = this.casosAtivos.indexOf(id_caso.toString());
        if(index != -1){
            this.casosAtivos.splice(index, 1);
        }
    }
     //método abstrato que deve ser implementado pelas subclasses, cada tipo de profissional terá sua própria forma de realizar a intervenção
    public abstract realizarIntervencao(caso: ICaso):void;
}