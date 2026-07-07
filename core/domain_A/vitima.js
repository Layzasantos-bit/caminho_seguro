export class Vitima {
    id; // ID_vitima do banco
    nome; // Nome
    cpf; // CPF
    dataNascimento; // Data_nascimento
    telefone; // Telefone_emergencia
    endereco; // Endereco_sigilo
    idOcorrencia; // ID_ocorrencia (FK)
    idMedida; // ID_medida (FK)
    idAtendimento; // ID_atendimento (FK)
    idDependente; // ID_dependente (FK)
    ocorrenciasIds; // histórico de ocorrências
    constructor(id, nome, cpf, dataNascimento, telefone, endereco, idOcorrencia, idMedida, idAtendimento, idDependente) {
        this.id = id;
        this.nome = nome;
        this.cpf = cpf;
        this.dataNascimento = new Date(dataNascimento);
        this.telefone = telefone;
        this.endereco = endereco;
        this.idOcorrencia = idOcorrencia;
        this.idMedida = idMedida;
        this.idAtendimento = idAtendimento;
        this.idDependente = idDependente;
        this.ocorrenciasIds = [idOcorrencia]; // já começa com a ocorrência inicial
    }
    registrarOcorrencia(ocorrenciaId) {
        if (!this.ocorrenciasIds.includes(ocorrenciaId)) {
            this.ocorrenciasIds.push(ocorrenciaId);
        }
    }
    get idade() {
        const hoje = new Date();
        let idade = hoje.getFullYear() - this.dataNascimento.getFullYear();
        const mes = hoje.getMonth() - this.dataNascimento.getMonth();
        if (mes < 0 || (mes === 0 && hoje.getDate() < this.dataNascimento.getDate())) {
            idade--;
        }
        return idade;
    }
    get ehReincidente() {
        return this.ocorrenciasIds.length > 1;
    }
    get totalOcorrencias() {
        return this.ocorrenciasIds.length;
    }
}
