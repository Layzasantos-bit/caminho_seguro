import { Alerta } from "../../shared/alerta.js";
import { INotificavel } from "../../shared/interfaces.js";

export class MedidaProtetiva implements INotificavel {
    private id_vitima: string;
    private tipo: string;
    private descricao: string;
    private dataemissao: Date;
    private datavencimento: Date;
    private renovacoes: number;
    private ativa: boolean;

    constructor(id_vitima: string, tipo: string, descricao: string, dataemissao: Date, datavencimento: Date, renovacoes: number, ativa: boolean) {
        this.id_vitima = id_vitima;
        this.tipo = tipo;
        this.descricao = descricao;
        this.dataemissao = dataemissao;
        this.datavencimento = datavencimento;
        this.renovacoes = renovacoes;
        this.ativa = ativa;
    }

    get estaVigente(): boolean { // Verifica se a medida protetiva está vigente
        const hoje = new Date();
        return this.ativa && hoje <= this.datavencimento;
    }

    get diasRestantes(): number{// Retorna o número de dias restantes até o vencimento da medida protetiva
        const hoje = new Date();

        const diferencamilisegundos = this.datavencimento.getTime() - hoje.getTime();
        const diferencaDias = Math.ceil(diferencamilisegundos / (1000 * 60 * 60 * 24));
        return diferencaDias;
    }

    public renovarMedida(dias: number): void{
        if (this.ativa){
            this.datavencimento.setDate(this.datavencimento.getDate() + dias);
            this.renovacoes++;
        }
    }

    public cancelarMedida(): void{
        this.ativa = false;
    }

    public verificarAlertas(): Alerta[] {

        if(!this.estaVigente){
            return []; 
        }

        if(this.diasRestantes <= 5){
            
                  return [new Alerta("AVISO", `A medida protetiva ${this.tipo} vencerá em ${this.diasRestantes} dias.`, String(this.id_vitima))];
           
        }
        return [];
    }

}