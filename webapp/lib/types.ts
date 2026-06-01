// Tipos de domínio do sistema Raízes (espelham a modelagem em /database/schema.sql)

export type Gravidade = "baixa" | "media" | "alta";
export type AcaoStatus = "pendente" | "em_andamento" | "resolvido";
export type MigracaoMotivo =
  | "trabalho"
  | "estudo"
  | "saude"
  | "infraestrutura"
  | "familia"
  | "outro";

/** Procedência do dado: oficial (verificável) ou ilustrativo (registro do piloto). */
export type Procedencia = "oficial" | "ilustrativo";

/** Indicador/dado oficial do Censo 2022 (IBGE) ou da Palmares/Iteral — com fonte citada. */
export interface DadoOficial {
  rotulo: string;
  valor: string;
  detalhe: string;
  fonte: string;
}

/** Município de Alagoas com dados reais de população quilombola (Censo 2022). */
export interface Municipio {
  codigo: string;
  nome: string;
  quilombolas: number | null; // nº absoluto (Censo 2022), quando divulgado
  proporcao: number | null; // % da população do município
  tipo: "absoluto" | "destaque"; // absoluto = nº conhecido; destaque = concentração/território
  destaque?: string;
  lat: number;
  lng: number;
}

export interface Familia {
  id: string;
  codigo: string;
  responsavel: string;
  numMembros: number;
  rendaMensal: number; // R$
  setor: string; // localidade dentro do território do piloto
  acessoAgua: "rede" | "poco" | "cisterna" | "carro_pipa" | "sem_acesso";
  saneamento: "rede" | "fossa_septica" | "fossa_rudimentar" | "sem_solucao";
  energia: boolean;
  internet: boolean;
  lat: number;
  lng: number;
}

export interface Ocorrencia {
  id: string;
  protocolo: string;
  tipo: string;
  categoria: "agua" | "lixo" | "saneamento" | "saude" | "energia" | "mobilidade";
  descricao: string;
  data: string; // ISO
  frequencia: "pontual" | "semanal" | "mensal" | "constante";
  gravidade: Gravidade;
  status: "pendente" | "validada";
  setor: string;
  lat: number;
  lng: number;
}

export interface Acao {
  id: string;
  titulo: string;
  descricao: string;
  tipo: "solicitacao_servico" | "obra" | "mutirao" | "encaminhamento";
  status: AcaoStatus;
  responsavel: string;
  orgao: string;
  dataInicio: string;
  dataPrevista?: string;
  dataConclusao?: string;
  resultado?: string;
  ocorrenciasRel: string[];
}

export interface Migracao {
  id: string;
  pessoa: string;
  idade: number;
  destinoNome: string;
  destinoUf: string;
  motivo: MigracaoMotivo;
  data: string;
  setorOrigem: string;
  destinoLat: number;
  destinoLng: number;
}

export interface EventoTimeline {
  id: string;
  data: string;
  tipo: "ocorrencia" | "acao" | "melhoria" | "marco";
  titulo: string;
  descricao: string;
  procedencia: Procedencia;
}

export interface Alerta {
  id: string;
  titulo: string;
  descricao: string;
  severidade: Gravidade;
  setor: string;
  prioridade: number;
  data: string;
  status: "aberto" | "reconhecido";
}
