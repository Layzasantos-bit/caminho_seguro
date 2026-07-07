import { Ocupante } from "../../shared/interfaces.js";
import { INotificavel } from "../../shared/interfaces.js";
import { Alerta } from "../../shared/alerta.js";


export class Abrigo implements INotificavel{
    private id_abrigo: string;
    public nome: string;
    private endereço: string;
    private capacidade_abrigo: number;
    private especialidade: string;
    private ocupantes: Ocupante[]; //numero de pessoas atualmente no abrigo

    constructor(id_abrigo: string, nome: string, endereço: string, capacidade_abrigo: number, especialidade: string) {
        this.id_abrigo = id_abrigo;
        this.nome = nome;
        this.endereço = endereço;
        this.capacidade_abrigo = capacidade_abrigo;
        this.especialidade = especialidade;
        this.ocupantes = [];
    }

    get vagasDisponiveis(): number {
        return this.capacidade_abrigo - this.ocupantes.length;
    }

    get TaxaOcupacao(): number {
        return (this.ocupantes.length / this.capacidade_abrigo) * 100;
    }

    get estaLotado(): boolean {
        return this.vagasDisponiveis <= 0;
    }
    
    get id(): string { return this.id_abrigo;}


    public Admitir(novoOcupante: Ocupante): void{ //colocar uma pessoa no abrigo, não retorna nada, porque se der certo, a pessoa foi admitida, se não, lança um erro
        //Verifca se obrigo ja esta lotado, se sim, lança um erro
        if(this.estaLotado){
            throw new Error("O abrigo está lotado. Não é possível admitir novos ocupantes.");
        }
        
        //para impedir de admitir a mesma pessoa duas vezes
        const jaestanoabrigo = this.ocupantes.some(ocupante => ocupante.id === novoOcupante.id);
        if(jaestanoabrigo){
            throw new Error("A pessoa já está no abrigo.");
        }

        this.ocupantes.push(novoOcupante);
    }

    public dispensar(ocupanteId: number): void{ //dispensar uma pessoa do abrigo, não retorna nada, porque se der certo, a pessoa foi dispensada, se não, lança um erro
        const index = this.ocupantes.findIndex(ocupante => ocupante.id === ocupanteId);
        if(index === -1){
            throw new Error("Ocupante não encontrado no abrigo.");
        }
        this.ocupantes.splice(index, 1);
    }

    public verificarAlertas(): Alerta[]{
        if(this.TaxaOcupacao >= 90) {
            return [new Alerta("AVISO", `O abrigo ${this.nome} está com ${this.TaxaOcupacao.toFixed(2)}% de ocupação.`, this.id_abrigo)];
        }
        return [];
    }


}