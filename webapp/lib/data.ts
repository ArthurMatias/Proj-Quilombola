// ============================================================================
// CAMADA DE DADOS — Quilombolas de Alagoas
//
// DADOS OFICIAIS (reais, verificáveis e citados): Censo 2022/IBGE,
//   Fundação Cultural Palmares e Iteral. Ver DADOS_OFICIAIS e MUNICIPIOS.
// REGISTROS OPERACIONAIS (ilustrativos): famílias, ocorrências, ações,
//   migração e alertas. Dados individuais não existem publicamente — aqui
//   demonstram o que o sistema coletaria num piloto (Quilombo Muquém,
//   União dos Palmares). Estão marcados como "ilustrativo" na interface.
// ============================================================================
import type {
  Familia, Ocorrencia, Acao, Migracao, EventoTimeline,
  Alerta, Municipio, DadoOficial,
} from "./types";

export const COMUNIDADE = {
  nome: "Quilombolas de Alagoas",
  escopo: "Recorte estadual · Censo 2022",
  uf: "AL",
  centro: { lat: -9.57, lng: -36.78 }, // centro aproximado de AL (visão de mapa)
  // Números OFICIAIS (Censo 2022 / Palmares / Iteral)
  quilombolas: 37722,
  posicaoNacional: 6,
  percentualEstado: 1.21,
  comunidadesCertificadas: 78,
  municipiosTotal: 102,
  municipiosComPresenca: 53,
  foraDeTerritorios: 98,
  // Piloto operacional (ILUSTRATIVO)
  piloto: { nome: "Quilombo Muquém", municipio: "União dos Palmares", lat: -9.1647, lng: -36.0282 },
  pilotoFamilias: 198,
  pilotoMoradores: 750,
};

// --- DADOS OFICIAIS (reais, com fonte) -------------------------------------
export const DADOS_OFICIAIS: DadoOficial[] = [
  { rotulo: "Quilombolas em Alagoas", valor: "37.722", detalhe: "6º estado do país · 1,21% da população de AL", fonte: "Censo 2022 · IBGE" },
  { rotulo: "Vivem fora de territórios titulados", valor: "98%", detalhe: "maior percentual do Brasil — só 1 território titulado em AL (Tabacaria)", fonte: "Censo 2022 · IBGE / Iteral" },
  { rotulo: "Comunidades certificadas", valor: "78", detalhe: "pela Fundação Cultural Palmares · presença em 53 dos 102 municípios", fonte: "Iteral / Fundação Palmares" },
  { rotulo: "Sem saneamento adequado", valor: "78,9%", detalhe: "dos quilombolas do Brasil — contra 27,3% da população geral", fonte: "Censo 2022 · IBGE" },
  { rotulo: "Esgotamento sanitário inadequado", valor: "66,5%", detalhe: "fossa rudimentar, vala, rio ou sem solução (quilombolas, Brasil)", fonte: "Censo 2022 · IBGE" },
  { rotulo: "Coleta de lixo", valor: "30%", detalhe: "cobertura em territórios quilombolas delimitados", fonte: "Censo 2022 · IBGE" },
];

// Comparação real de saneamento (Censo 2022) — para o gráfico
export const SANEAMENTO_COMP = [
  { grupo: "Quilombolas", valor: 78.9, cor: "#BC4A2E" },
  { grupo: "Pop. geral", valor: 27.3, cor: "#3E5C42" },
];

// --- MUNICÍPIOS DE ALAGOAS (Censo 2022, reais) -----------------------------
export const MUNICIPIOS: Municipio[] = [
  { codigo: "2706422", nome: "Penedo",             quilombolas: 5280, proporcao: 9.0,   tipo: "absoluto", destaque: "Maior nº absoluto de AL", lat: -10.2901, lng: -36.5862 },
  { codigo: "2709152", nome: "Traipu",             quilombolas: 2938, proporcao: 12.47, tipo: "absoluto", lat: -9.9686, lng: -37.0028 },
  { codigo: "2700300", nome: "Arapiraca",          quilombolas: 2128, proporcao: 0.91,  tipo: "absoluto", lat: -9.7517, lng: -36.6614 },
  { codigo: "2709400", nome: "União dos Palmares", quilombolas: 561,  proporcao: 0.95,  tipo: "absoluto", destaque: "Serra da Barriga · Quilombo dos Palmares", lat: -9.1647, lng: -36.0282 },
  { codigo: "2704302", nome: "Maceió",             quilombolas: 21,   proporcao: 0.002, tipo: "absoluto", destaque: "capital", lat: -9.6658, lng: -35.7353 },
  { codigo: "2706000", nome: "Palestina",          quilombolas: null, proporcao: 31.72, tipo: "destaque", destaque: "Maior proporção de AL", lat: -9.6753, lng: -37.3325 },
  { codigo: "2703304", nome: "Jacaré dos Homens",  quilombolas: null, proporcao: 24.72, tipo: "destaque", destaque: "2ª maior proporção", lat: -9.6336, lng: -37.1947 },
  { codigo: "2706505", nome: "Poço das Trincheiras", quilombolas: null, proporcao: 15.54, tipo: "destaque", lat: -9.3097, lng: -37.2867 },
  { codigo: "2706208", nome: "Palmeira dos Índios", quilombolas: null, proporcao: null, tipo: "destaque", destaque: "Único território titulado: Tabacaria (98,35%)", lat: -9.4057, lng: -36.6296 },
];

// ============================================================================
// REGISTROS OPERACIONAIS — ILUSTRATIVOS (piloto: Quilombo Muquém / União dos Palmares)
// ============================================================================

export const FAMILIAS: Familia[] = [
  { id: "f1",  codigo: "FAM-001", responsavel: "Maria de Jesus Conceição", numMembros: 5, rendaMensal: 1320, setor: "Muquém",          acessoAgua: "carro_pipa", saneamento: "fossa_rudimentar", energia: true,  internet: false, lat: -9.1612, lng: -36.0298 },
  { id: "f2",  codigo: "FAM-002", responsavel: "João Batista dos Santos",  numMembros: 4, rendaMensal: 980,  setor: "Muquém",          acessoAgua: "sem_acesso",  saneamento: "sem_solucao",      energia: true,  internet: false, lat: -9.1631, lng: -36.0276 },
  { id: "f3",  codigo: "FAM-003", responsavel: "Antônia Maria do Carmo",   numMembros: 7, rendaMensal: 1100, setor: "Muquém",          acessoAgua: "cisterna",    saneamento: "fossa_rudimentar", energia: false, internet: false, lat: -9.1599, lng: -36.0311 },
  { id: "f4",  codigo: "FAM-004", responsavel: "José Raimundo Nascimento", numMembros: 3, rendaMensal: 1450, setor: "Mundaú",          acessoAgua: "poco",        saneamento: "fossa_septica",    energia: true,  internet: true,  lat: -9.1688, lng: -36.0249 },
  { id: "f5",  codigo: "FAM-005", responsavel: "Edna Pereira da Cruz",     numMembros: 6, rendaMensal: 870,  setor: "Mundaú",          acessoAgua: "carro_pipa",  saneamento: "fossa_rudimentar", energia: true,  internet: false, lat: -9.1702, lng: -36.0263 },
  { id: "f6",  codigo: "FAM-006", responsavel: "Manoel Bispo Evangelista", numMembros: 4, rendaMensal: 1620, setor: "Serra da Barriga", acessoAgua: "rede",       saneamento: "fossa_septica",    energia: true,  internet: true,  lat: -9.1556, lng: -36.0334 },
  { id: "f7",  codigo: "FAM-007", responsavel: "Lúcia Sacramento Borges",  numMembros: 5, rendaMensal: 1180, setor: "Serra da Barriga", acessoAgua: "poco",       saneamento: "fossa_rudimentar", energia: true,  internet: false, lat: -9.1543, lng: -36.0349 },
  { id: "f8",  codigo: "FAM-008", responsavel: "Pedro Alves de Oliveira",  numMembros: 2, rendaMensal: 2100, setor: "Centro",          acessoAgua: "rede",        saneamento: "rede",             energia: true,  internet: true,  lat: -9.1668, lng: -36.0312 },
  { id: "f9",  codigo: "FAM-009", responsavel: "Rita do Nascimento Dias",  numMembros: 8, rendaMensal: 1340, setor: "Centro",          acessoAgua: "rede",        saneamento: "fossa_septica",    energia: true,  internet: false, lat: -9.1679, lng: -36.0327 },
  { id: "f10", codigo: "FAM-010", responsavel: "Severino da Cruz Lima",    numMembros: 4, rendaMensal: 2380, setor: "Centro",          acessoAgua: "rede",        saneamento: "rede",             energia: true,  internet: true,  lat: -9.1655, lng: -36.0291 },
  { id: "f11", codigo: "FAM-011", responsavel: "Josefa Maria Santana",     numMembros: 6, rendaMensal: 760,  setor: "Muquém",          acessoAgua: "sem_acesso",  saneamento: "sem_solucao",      energia: false, internet: false, lat: -9.1624, lng: -36.0287 },
  { id: "f12", codigo: "FAM-012", responsavel: "Domingos Ferreira Bispo",  numMembros: 5, rendaMensal: 1290, setor: "Mundaú",          acessoAgua: "cisterna",    saneamento: "fossa_rudimentar", energia: true,  internet: false, lat: -9.1715, lng: -36.0241 },
  { id: "f13", codigo: "FAM-013", responsavel: "Aparecida Conceição Rosa", numMembros: 3, rendaMensal: 1710, setor: "Zumbi",           acessoAgua: "rede",        saneamento: "fossa_septica",    energia: true,  internet: true,  lat: -9.1583, lng: -36.0218 },
  { id: "f14", codigo: "FAM-014", responsavel: "Benedito dos Santos Filho",numMembros: 7, rendaMensal: 1050, setor: "Serra da Barriga", acessoAgua: "carro_pipa", saneamento: "fossa_rudimentar", energia: true,  internet: false, lat: -9.1529, lng: -36.0361 },
];

export const OCORRENCIAS: Ocorrencia[] = [
  { id: "o1",  protocolo: "OC-2026-0312", tipo: "Falta de água",       categoria: "agua",       descricao: "Comunidade sem abastecimento há 9 dias; carro-pipa não veio.", data: "2026-05-28", frequencia: "constante", gravidade: "alta",  status: "validada", setor: "Muquém", lat: -9.1618, lng: -36.0289 },
  { id: "o2",  protocolo: "OC-2026-0309", tipo: "Falta de água",       categoria: "agua",       descricao: "Poço comunitário secou; famílias buscando água a 3 km.",       data: "2026-05-25", frequencia: "constante", gravidade: "alta",  status: "validada", setor: "Muquém", lat: -9.1627, lng: -36.0301 },
  { id: "o3",  protocolo: "OC-2026-0305", tipo: "Falta de água",       categoria: "agua",       descricao: "Pressão baixíssima na rede improvisada.",                       data: "2026-05-22", frequencia: "semanal",   gravidade: "media", status: "validada", setor: "Muquém", lat: -9.1605, lng: -36.0273 },
  { id: "o4",  protocolo: "OC-2026-0301", tipo: "Acúmulo de resíduos", categoria: "lixo",       descricao: "Lixo acumulado próximo ao rio Mundaú; risco de contaminação.",  data: "2026-05-20", frequencia: "constante", gravidade: "alta",  status: "validada", setor: "Mundaú", lat: -9.1693, lng: -36.0258 },
  { id: "o5",  protocolo: "OC-2026-0298", tipo: "Falta de saneamento", categoria: "saneamento", descricao: "Esgoto a céu aberto entre duas casas.",                         data: "2026-05-18", frequencia: "constante", gravidade: "alta",  status: "validada", setor: "Muquém", lat: -9.1633, lng: -36.0282 },
  { id: "o6",  protocolo: "OC-2026-0294", tipo: "Problema de saúde",   categoria: "saude",      descricao: "Casos recorrentes de diarreia em crianças.",                    data: "2026-05-15", frequencia: "mensal",    gravidade: "alta",  status: "validada", setor: "Muquém", lat: -9.1611, lng: -36.0295 },
  { id: "o7",  protocolo: "OC-2026-0288", tipo: "Coleta de lixo",      categoria: "lixo",       descricao: "Caminhão de coleta não acessa a localidade.",                   data: "2026-05-12", frequencia: "semanal",   gravidade: "media", status: "validada", setor: "Mundaú", lat: -9.1705, lng: -36.0267 },
  { id: "o8",  protocolo: "OC-2026-0281", tipo: "Falta de água",       categoria: "agua",       descricao: "Cisterna rachada, perde água da chuva.",                        data: "2026-05-08", frequencia: "constante", gravidade: "media", status: "validada", setor: "Mundaú", lat: -9.1689, lng: -36.0244 },
  { id: "o9",  protocolo: "OC-2026-0277", tipo: "Problema na estrada", categoria: "mobilidade", descricao: "Estrada intransitável após chuva; isola a localidade.",         data: "2026-05-05", frequencia: "mensal",    gravidade: "media", status: "validada", setor: "Serra da Barriga", lat: -9.1551, lng: -36.0341 },
  { id: "o10", protocolo: "OC-2026-0270", tipo: "Falta de energia",    categoria: "energia",    descricao: "Quedas frequentes de energia à noite.",                         data: "2026-04-30", frequencia: "semanal",   gravidade: "baixa", status: "validada", setor: "Serra da Barriga", lat: -9.1538, lng: -36.0353 },
  { id: "o11", protocolo: "OC-2026-0341", tipo: "Acúmulo de resíduos", categoria: "lixo",       descricao: "Descarte irregular na entrada da comunidade.",                  data: "2026-05-30", frequencia: "pontual",   gravidade: "baixa", status: "pendente", setor: "Centro", lat: -9.1672, lng: -36.0319 },
  { id: "o12", protocolo: "OC-2026-0338", tipo: "Falta de água",       categoria: "agua",       descricao: "Reservatório comunitário com vazamento.",                       data: "2026-05-29", frequencia: "semanal",   gravidade: "media", status: "pendente", setor: "Muquém", lat: -9.1601, lng: -36.0307 },
];

export const ACOES: Acao[] = [
  { id: "a1", titulo: "Solicitar abastecimento emergencial por carro-pipa", descricao: "Ofício à Defesa Civil e à concessionária para regularizar a frota de carros-pipa na comunidade.", tipo: "solicitacao_servico", status: "em_andamento", responsavel: "Liderança da comunidade", orgao: "Defesa Civil / CASAL", dataInicio: "2026-05-26", dataPrevista: "2026-06-10", ocorrenciasRel: ["OC-2026-0312", "OC-2026-0309"] },
  { id: "a2", titulo: "Perfuração de poço artesiano comunitário", descricao: "Projeto encaminhado à Secretaria de Infraestrutura de AL via emenda parlamentar.", tipo: "obra", status: "pendente", responsavel: "Associação Quilombola do Muquém", orgao: "Seinfra-AL", dataInicio: "2026-05-20", dataPrevista: "2026-09-30", ocorrenciasRel: ["OC-2026-0312", "OC-2026-0309", "OC-2026-0305"] },
  { id: "a3", titulo: "Mutirão de limpeza às margens do Mundaú", descricao: "Mutirão comunitário para remover resíduos e proteger a margem do rio.", tipo: "mutirao", status: "resolvido", responsavel: "Agente comunitário", orgao: "Comunidade", dataInicio: "2026-05-22", dataConclusao: "2026-05-27", resultado: "Margem limpa; 18 sacos de resíduo retirados e sinalização instalada.", ocorrenciasRel: ["OC-2026-0301"] },
  { id: "a4", titulo: "Encaminhar casos de diarreia infantil à UBS", descricao: "Articulação com a Unidade Básica de Saúde de União dos Palmares.", tipo: "encaminhamento", status: "em_andamento", responsavel: "Agente de saúde", orgao: "SUS / UBS União dos Palmares", dataInicio: "2026-05-16", dataPrevista: "2026-06-05", ocorrenciasRel: ["OC-2026-0294"] },
  { id: "a5", titulo: "Pedido de coleta de lixo regular", descricao: "Solicitação formal de rota de coleta à Secretaria de Limpeza Urbana.", tipo: "solicitacao_servico", status: "pendente", responsavel: "Liderança da comunidade", orgao: "Prefeitura de União dos Palmares", dataInicio: "2026-05-13", dataPrevista: "2026-06-15", ocorrenciasRel: ["OC-2026-0288"] },
  { id: "a6", titulo: "Reparo da estrada de acesso à Serra da Barriga", descricao: "Solicitação de patrolamento e cascalhamento do trecho crítico.", tipo: "obra", status: "em_andamento", responsavel: "Associação Quilombola do Muquém", orgao: "Seinfra-AL", dataInicio: "2026-05-07", dataPrevista: "2026-06-20", ocorrenciasRel: ["OC-2026-0277"] },
  { id: "a7", titulo: "Cisternas de placas (Programa Água)", descricao: "Inclusão de 12 famílias no programa de cisternas de captação de água da chuva.", tipo: "obra", status: "resolvido", responsavel: "Agente comunitário", orgao: "Programa estadual / federal", dataInicio: "2026-03-01", dataConclusao: "2026-04-18", resultado: "12 cisternas instaladas; redução da dependência de carro-pipa em 4 famílias.", ocorrenciasRel: ["OC-2026-0281"] },
  { id: "a8", titulo: "Diálogo com a concessionária sobre quedas de energia", descricao: "Reunião agendada para tratar da instabilidade na rede da Serra da Barriga.", tipo: "encaminhamento", status: "pendente", responsavel: "Liderança da comunidade", orgao: "Equatorial Energia AL", dataInicio: "2026-05-02", dataPrevista: "2026-06-12", ocorrenciasRel: ["OC-2026-0270"] },
];

export const MIGRACOES: Migracao[] = [
  { id: "m1", pessoa: "Carlos Eduardo dos Santos", idade: 24, destinoNome: "Maceió",     destinoUf: "AL", motivo: "trabalho",       data: "2026-04-12", setorOrigem: "Muquém",          destinoLat: -9.6658, destinoLng: -35.7353 },
  { id: "m2", pessoa: "Tainara de Jesus",          idade: 19, destinoNome: "Maceió",     destinoUf: "AL", motivo: "estudo",         data: "2026-03-02", setorOrigem: "Mundaú",          destinoLat: -9.6658, destinoLng: -35.7353 },
  { id: "m3", pessoa: "Marcos Pereira",            idade: 31, destinoNome: "Maceió",     destinoUf: "AL", motivo: "trabalho",       data: "2026-02-20", setorOrigem: "Muquém",          destinoLat: -9.6658, destinoLng: -35.7353 },
  { id: "m4", pessoa: "Vanessa Conceição",         idade: 22, destinoNome: "Arapiraca",  destinoUf: "AL", motivo: "estudo",         data: "2026-03-15", setorOrigem: "Serra da Barriga", destinoLat: -9.7517, destinoLng: -36.6614 },
  { id: "m5", pessoa: "Rogério Nascimento",        idade: 28, destinoNome: "Arapiraca",  destinoUf: "AL", motivo: "trabalho",       data: "2026-01-28", setorOrigem: "Mundaú",          destinoLat: -9.7517, destinoLng: -36.6614 },
  { id: "m6", pessoa: "Família Bispo (4 pessoas)", idade: 0,  destinoNome: "Recife",     destinoUf: "PE", motivo: "infraestrutura", data: "2026-02-05", setorOrigem: "Muquém",          destinoLat: -8.0476, destinoLng: -34.8770 },
  { id: "m7", pessoa: "Anderson da Cruz",          idade: 26, destinoNome: "São Paulo",  destinoUf: "SP", motivo: "trabalho",       data: "2025-12-10", setorOrigem: "Muquém",          destinoLat: -23.5505, destinoLng: -46.6333 },
  { id: "m8", pessoa: "Dona Lúcia (tratamento)",   idade: 58, destinoNome: "Maceió",     destinoUf: "AL", motivo: "saude",          data: "2026-04-01", setorOrigem: "Serra da Barriga", destinoLat: -9.6658, destinoLng: -35.7353 },
];

export const TIMELINE: EventoTimeline[] = [
  { id: "t1", data: "2026-05-30", tipo: "ocorrencia", titulo: "Pico de registros de falta de água", descricao: "3 ocorrências de água em 7 dias no Muquém disparam alerta crítico.", procedencia: "ilustrativo" },
  { id: "t2", data: "2026-05-27", tipo: "melhoria",   titulo: "Margem do Mundaú recuperada", descricao: "Mutirão comunitário limpa e protege a margem do rio.", procedencia: "ilustrativo" },
  { id: "t3", data: "2026-05-26", tipo: "acao",       titulo: "Ofício à Defesa Civil", descricao: "Liderança formaliza pedido de abastecimento emergencial.", procedencia: "ilustrativo" },
  { id: "t4", data: "2026-04-18", tipo: "melhoria",   titulo: "12 cisternas entregues", descricao: "Programa de captação de água da chuva reduz dependência de carro-pipa.", procedencia: "ilustrativo" },
  { id: "t5", data: "2023-07-27", tipo: "marco",      titulo: "Censo 2022 revela 37.722 quilombolas em Alagoas", descricao: "IBGE divulga o 1º retrato quilombola da história — AL é o 6º estado do país.", procedencia: "oficial" },
  { id: "t6", data: "1988-10-05", tipo: "marco",      titulo: "Constituição reconhece o direito ao território", descricao: "Art. 68 do ADCT garante a propriedade definitiva das terras quilombolas.", procedencia: "oficial" },
  { id: "t7", data: "1694-02-06", tipo: "marco",      titulo: "Serra da Barriga — Quilombo dos Palmares", descricao: "Maior quilombo das Américas, na atual União dos Palmares (AL). Muquém é herdeiro direto.", procedencia: "oficial" },
];

export const ALERTAS: Alerta[] = [
  { id: "al1", titulo: "Surto de falta de água — Muquém", descricao: "3 ocorrências de água (gravidade ≥ média) em 7 dias num raio de 1 km. Regra: surto hídrico.", severidade: "alta", setor: "Muquém", prioridade: 94, data: "2026-05-30", status: "aberto" },
  { id: "al2", titulo: "Risco sanitário — esgoto + saúde", descricao: "Esgoto a céu aberto coincide com casos recorrentes de diarreia infantil na mesma localidade.", severidade: "alta", setor: "Muquém", prioridade: 88, data: "2026-05-29", status: "aberto" },
  { id: "al3", titulo: "Ação ultrapassou o prazo previsto", descricao: "Pedido de coleta de lixo (Mundaú) sem resposta do órgão há mais de 15 dias.", severidade: "media", setor: "Mundaú", prioridade: 57, data: "2026-05-28", status: "reconhecido" },
  { id: "al4", titulo: "Evasão associada à infraestrutura", descricao: "Localidade com maior carência concentra saídas por trabalho/infraestrutura acima da média.", severidade: "media", setor: "Muquém", prioridade: 61, data: "2026-05-24", status: "aberto" },
];

// Agregação de fluxo migratório por destino (para mapa e ranking)
export const FLUXO_MIGRACAO = (() => {
  const mapa = new Map<string, { destino: string; uf: string; lat: number; lng: number; volume: number; motivos: Record<string, number> }>();
  for (const m of MIGRACOES) {
    const k = m.destinoNome;
    if (!mapa.has(k)) mapa.set(k, { destino: m.destinoNome, uf: m.destinoUf, lat: m.destinoLat, lng: m.destinoLng, volume: 0, motivos: {} });
    const e = mapa.get(k)!;
    e.volume += 1;
    e.motivos[m.motivo] = (e.motivos[m.motivo] || 0) + 1;
  }
  return Array.from(mapa.values()).sort((a, b) => b.volume - a.volume);
})();
