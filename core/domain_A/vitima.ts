export class Vitima {
  readonly id:              number;   // ID_vitima do banco
  readonly nome:            string;   // Nome
  readonly cpf:             string;   // CPF
  readonly dataNascimento:  Date;     // Data_nascimento
  readonly telefone:        string;   // Telefone_emergencia
  readonly endereco:        string;   // Endereco_sigilo
  readonly idOcorrencia:    number;   // ID_ocorrencia (FK)
  readonly idMedida:        number;   // ID_medida (FK)
  readonly idAtendimento:   number;   // ID_atendimento (FK)
  readonly idDependente:    number;   // ID_dependente (FK)

  private ocorrenciasIds: number[];   // histórico de ocorrências

  constructor(
    id:             number,
    nome:           string,
    cpf:            string,
    dataNascimento: string,
    telefone:       string,
    endereco:       string,
    idOcorrencia:   number,
    idMedida:       number,
    idAtendimento:  number,
    idDependente:   number
  ) {
    this.id             = id;
    this.nome           = nome;
    this.cpf            = cpf;
    this.dataNascimento = new Date(dataNascimento);
    this.telefone       = telefone;
    this.endereco       = endereco;
    this.idOcorrencia   = idOcorrencia;
    this.idMedida       = idMedida;
    this.idAtendimento  = idAtendimento;
    this.idDependente   = idDependente;
    this.ocorrenciasIds = [idOcorrencia]; // já começa com a ocorrência inicial
  }

  registrarOcorrencia(ocorrenciaId: number): void {
    if (!this.ocorrenciasIds.includes(ocorrenciaId)) {
      this.ocorrenciasIds.push(ocorrenciaId);
    }
  }

  get idade(): number {
    const hoje = new Date();
    let idade  = hoje.getFullYear() - this.dataNascimento.getFullYear();
    const mes  = hoje.getMonth() - this.dataNascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < this.dataNascimento.getDate())) {
      idade--;
    }
    return idade;
  }

  get ehReincidente(): boolean {
    return this.ocorrenciasIds.length > 1;
  }

  get totalOcorrencias(): number {
    return this.ocorrenciasIds.length;
  }
}