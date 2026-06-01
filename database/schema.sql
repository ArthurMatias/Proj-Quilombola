-- =============================================================================
-- Raízes — Sistema de Monitoramento e Gestão Territorial Quilombola
-- Schema PostgreSQL 16 + PostGIS 3.4
-- Datum oficial brasileiro: SIRGAS 2000 (SRID 4674)
-- -----------------------------------------------------------------------------
-- Execução:
--   psql "postgresql://user:pass@host:5432/db" -f database/schema.sql
-- =============================================================================

-- ----------------------------------------------------------------------------
-- 0. Extensões
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS postgis;        -- tipos e funções geoespaciais
CREATE EXTENSION IF NOT EXISTS pgcrypto;       -- gen_random_uuid(), criptografia de coluna
CREATE EXTENSION IF NOT EXISTS btree_gist;     -- índices mistos btree+gist (espaço-tempo)

-- ----------------------------------------------------------------------------
-- 1. Tipos enumerados (alinhados às categorias do Censo IBGE onde aplicável)
-- ----------------------------------------------------------------------------
CREATE TYPE perfil_papel        AS ENUM ('administrador','agente','lider','morador');
CREATE TYPE situacao_moradia    AS ENUM ('propria','cedida','alugada','ocupacao','outro');
CREATE TYPE acesso_agua         AS ENUM ('rede','poco','cisterna','carro_pipa','nascente','sem_acesso');
CREATE TYPE acesso_energia      AS ENUM ('rede','gerador','solar','sem_acesso');
CREATE TYPE acesso_internet     AS ENUM ('banda_larga_fixa','movel','sem_acesso');
CREATE TYPE esgoto_tipo         AS ENUM ('rede_coletora','fossa_septica','fossa_rudimentar','vala_ceu_aberto','sem_solucao');
CREATE TYPE coleta_lixo         AS ENUM ('coletado','queimado','enterrado','ceu_aberto','outro');
CREATE TYPE material_parede     AS ENUM ('alvenaria','madeira_aparelhada','taipa','madeira_aproveitada','palha','outro');
CREATE TYPE sexo_tipo           AS ENUM ('feminino','masculino','outro','nao_informado');
CREATE TYPE parentesco_tipo     AS ENUM ('responsavel','conjuge','filho','pai_mae','outro_parente','agregado');
CREATE TYPE escolaridade_tipo   AS ENUM ('sem_instrucao','fundamental_incompleto','fundamental_completo','medio_incompleto','medio_completo','superior_incompleto','superior_completo');
CREATE TYPE emprego_tipo        AS ENUM ('formal','informal','autonomo','desempregado','aposentado','estudante','do_lar','nao_aplica');
CREATE TYPE frequencia_tipo     AS ENUM ('pontual','semanal','mensal','constante');
CREATE TYPE gravidade_tipo      AS ENUM ('baixa','media','alta');
CREATE TYPE validacao_status    AS ENUM ('pendente','validada','rejeitada');
CREATE TYPE acao_tipo           AS ENUM ('solicitacao_servico','obra','mutirao','encaminhamento','campanha','outro');
CREATE TYPE acao_status         AS ENUM ('pendente','em_andamento','resolvido','cancelado');
CREATE TYPE migracao_tipo       AS ENUM ('saida','entrada','retorno');
CREATE TYPE migracao_motivo     AS ENUM ('trabalho','estudo','saude','infraestrutura','familia','violencia','outro');
CREATE TYPE saude_acesso        AS ENUM ('ubs_local','hospital_municipio','agente_saude','sem_acesso','particular');
CREATE TYPE alerta_status       AS ENUM ('aberto','reconhecido','resolvido','descartado');
CREATE TYPE timeline_tipo       AS ENUM ('ocorrencia','acao','melhoria','indicador','marco');
CREATE TYPE base_legal_lgpd     AS ENUM ('consentimento','politica_publica','tutela_saude','obrigacao_legal','interesse_legitimo');

-- ============================================================================
-- 2. IDENTIDADE & GOVERNANÇA
-- ============================================================================

CREATE TABLE comunidade (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nome                    text NOT NULL,
    certificacao_palmares   text,                        -- nº de certificação da Fundação Cultural Palmares
    processo_incra          text,                        -- processo de titulação territorial
    municipio_ibge          char(7),
    uf                      char(2),
    territorio              geometry(MultiPolygon, 4674),-- polígono do território (quando demarcado)
    centroide               geometry(Point, 4674),
    criado_em               timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE comunidade IS 'Comunidade quilombola (tenant). Cada registro é governado de forma autônoma.';

CREATE TABLE perfil (
    id          serial PRIMARY KEY,
    papel       perfil_papel NOT NULL UNIQUE,
    descricao   text,
    permissoes  jsonb NOT NULL DEFAULT '{}'   -- mapa fino de capacidades (RBAC)
);

CREATE TABLE usuario (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id   uuid REFERENCES comunidade(id),     -- null = super-admin multi-comunidade
    perfil_id       int  NOT NULL REFERENCES perfil(id),
    nome            text NOT NULL,
    email           text UNIQUE,
    telefone        text,
    senha_hash      text NOT NULL,                       -- argon2/bcrypt
    ativo           boolean NOT NULL DEFAULT true,
    ultimo_acesso   timestamptz,
    criado_em       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_usuario_comunidade ON usuario(comunidade_id);

-- Consentimento LGPD por família/membro (base legal e finalidade)
CREATE TABLE consentimento (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id   uuid NOT NULL REFERENCES comunidade(id),
    familia_id      uuid,
    membro_id       uuid,
    finalidade      text NOT NULL,
    base_legal      base_legal_lgpd NOT NULL,
    documento_url   text,                                -- termo assinado/áudio de consentimento
    concedido_em    timestamptz NOT NULL DEFAULT now(),
    revogado_em     timestamptz
);
CREATE INDEX idx_consentimento_familia ON consentimento(familia_id);

-- Log de auditoria imutável (append-only) — exigência LGPD
CREATE TABLE log_auditoria (
    id              bigserial PRIMARY KEY,
    usuario_id      uuid REFERENCES usuario(id),
    comunidade_id   uuid,
    acao            text NOT NULL,            -- CREATE/UPDATE/DELETE/READ_SENSIVEL/EXPORT
    entidade        text NOT NULL,
    entidade_id     text,
    dados_antes     jsonb,
    dados_depois    jsonb,
    ip              inet,
    criado_em       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_entidade ON log_auditoria(entidade, entidade_id);
CREATE INDEX idx_audit_data ON log_auditoria(criado_em);
-- Impede UPDATE/DELETE (imutabilidade)
REVOKE UPDATE, DELETE ON log_auditoria FROM PUBLIC;

-- ============================================================================
-- 3. MALHA TERRITORIAL IBGE (importada — ver docs/05-geo-ibge.md)
-- ============================================================================

CREATE TABLE ibge_uf (
    codigo  char(2) PRIMARY KEY,
    sigla   char(2) NOT NULL,
    nome    text NOT NULL,
    geom    geometry(MultiPolygon, 4674)
);

CREATE TABLE ibge_municipio (
    codigo_ibge char(7) PRIMARY KEY,
    nome        text NOT NULL,
    uf          char(2) REFERENCES ibge_uf(codigo),
    geom        geometry(MultiPolygon, 4674)
);

CREATE TABLE ibge_setor_censitario (
    codigo_setor    text PRIMARY KEY,            -- código do setor censitário (Censo 2022)
    codigo_municipio char(7) REFERENCES ibge_municipio(codigo_ibge),
    tipo            text,                         -- urbano/rural
    -- atributos agregados do Censo (linha de base p/ comparação):
    populacao_censo int,
    domicilios_censo int,
    geom            geometry(MultiPolygon, 4674)
);
CREATE INDEX idx_uf_geom        ON ibge_uf USING GIST (geom);
CREATE INDEX idx_municipio_geom ON ibge_municipio USING GIST (geom);
CREATE INDEX idx_setor_geom     ON ibge_setor_censitario USING GIST (geom);
CREATE INDEX idx_setor_municipio ON ibge_setor_censitario(codigo_municipio);

-- ============================================================================
-- 4. POPULAÇÃO (famílias, membros, domicílios)
-- ============================================================================

CREATE TABLE familia (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id           uuid NOT NULL REFERENCES comunidade(id),
    codigo                  text,
    responsavel_membro_id   uuid,                          -- FK adicionada após membro
    num_membros             int  NOT NULL DEFAULT 0,        -- materializado por trigger
    renda_mensal_total      numeric(10,2),                 -- SENSÍVEL
    situacao_moradia        situacao_moradia,
    localizacao             geometry(Point, 4674) NOT NULL,
    setor_censitario_id     text REFERENCES ibge_setor_censitario(codigo_setor),  -- join espacial
    municipio_ibge          char(7) REFERENCES ibge_municipio(codigo_ibge),       -- join espacial
    validado                boolean NOT NULL DEFAULT false,
    criado_por              uuid REFERENCES usuario(id),
    criado_em               timestamptz NOT NULL DEFAULT now(),
    atualizado_em           timestamptz NOT NULL DEFAULT now(),
    excluido_em             timestamptz                     -- soft-delete (LGPD/anonimização)
);
CREATE INDEX idx_familia_comunidade ON familia(comunidade_id);
CREATE INDEX idx_familia_setor      ON familia(setor_censitario_id);
CREATE INDEX idx_familia_geom       ON familia USING GIST (localizacao);

CREATE TABLE membro (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    familia_id          uuid NOT NULL REFERENCES familia(id) ON DELETE CASCADE,
    nome_cifrado        bytea,            -- pgp_sym_encrypt(nome, chave)  -- SENSÍVEL
    cpf_hash            bytea,            -- digest(cpf, 'sha256') p/ deduplicação
    cpf_cifrado         bytea,            -- pgp_sym_encrypt(cpf, chave)
    data_nascimento     date,
    sexo                sexo_tipo,
    parentesco          parentesco_tipo,
    escolaridade        escolaridade_tipo,
    frequenta_escola    boolean,
    situacao_emprego    emprego_tipo,
    renda_individual    numeric(10,2),    -- SENSÍVEL
    criado_em           timestamptz NOT NULL DEFAULT now(),
    atualizado_em       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_membro_familia ON membro(familia_id);
CREATE UNIQUE INDEX idx_membro_cpf_hash ON membro(cpf_hash) WHERE cpf_hash IS NOT NULL;

-- FK do responsável (após membro existir)
ALTER TABLE familia
    ADD CONSTRAINT fk_familia_responsavel
    FOREIGN KEY (responsavel_membro_id) REFERENCES membro(id);

CREATE TABLE domicilio (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    familia_id              uuid NOT NULL REFERENCES familia(id) ON DELETE CASCADE,
    acesso_agua             acesso_agua,
    acesso_energia          acesso_energia,
    acesso_internet         acesso_internet,
    esgotamento_sanitario   esgoto_tipo,
    coleta_lixo             coleta_lixo,
    material_parede         material_parede,
    num_comodos             int,
    atualizado_em           timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_domicilio_familia ON domicilio(familia_id);

-- ============================================================================
-- 5. PROBLEMAS & AÇÕES
-- ============================================================================

CREATE TABLE tipo_ocorrencia (
    id          serial PRIMARY KEY,
    nome        text NOT NULL,
    categoria   text NOT NULL,   -- agua, lixo, saneamento, saude, energia, mobilidade, educacao...
    icone       text,
    ativo       boolean NOT NULL DEFAULT true
);

CREATE TABLE ocorrencia (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id       uuid NOT NULL REFERENCES comunidade(id),
    familia_id          uuid REFERENCES familia(id),       -- opcional (problema coletivo)
    tipo_id             int  NOT NULL REFERENCES tipo_ocorrencia(id),
    descricao           text,
    localizacao         geometry(Point, 4674) NOT NULL,
    setor_censitario_id text REFERENCES ibge_setor_censitario(codigo_setor),
    data_ocorrencia     date NOT NULL,
    frequencia          frequencia_tipo,
    gravidade           gravidade_tipo NOT NULL,
    status_validacao    validacao_status NOT NULL DEFAULT 'pendente',
    fotos               text[],                            -- chaves no object storage
    registrado_por      uuid REFERENCES usuario(id),
    validado_por        uuid REFERENCES usuario(id),
    criado_em           timestamptz NOT NULL DEFAULT now(),
    atualizado_em       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ocorrencia_comunidade ON ocorrencia(comunidade_id);
CREATE INDEX idx_ocorrencia_tipo_data  ON ocorrencia(tipo_id, data_ocorrencia);
CREATE INDEX idx_ocorrencia_geom       ON ocorrencia USING GIST (localizacao);
CREATE INDEX idx_ocorrencia_pendente   ON ocorrencia(status_validacao) WHERE status_validacao = 'pendente';
-- Índice misto espaço-temporal para o motor de alertas (btree_gist):
CREATE INDEX idx_ocorrencia_espacotempo ON ocorrencia USING GIST (localizacao, data_ocorrencia);

CREATE TABLE acao (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id           uuid NOT NULL REFERENCES comunidade(id),
    titulo                  text NOT NULL,
    descricao               text,
    tipo                    acao_tipo NOT NULL,
    status                  acao_status NOT NULL DEFAULT 'pendente',
    responsavel_usuario_id  uuid REFERENCES usuario(id),
    orgao_responsavel       text,
    data_inicio             date,
    data_prevista           date,
    data_conclusao          date,
    resultado               text,
    custo                   numeric(12,2),
    criado_em               timestamptz NOT NULL DEFAULT now(),
    atualizado_em           timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_acao_comunidade ON acao(comunidade_id);
CREATE INDEX idx_acao_abertas    ON acao(status) WHERE status IN ('pendente','em_andamento');

-- Relação N:N Problema <-> Ação (núcleo do módulo essencial)
CREATE TABLE acao_ocorrencia (
    acao_id        uuid REFERENCES acao(id) ON DELETE CASCADE,
    ocorrencia_id  uuid REFERENCES ocorrencia(id) ON DELETE CASCADE,
    PRIMARY KEY (acao_id, ocorrencia_id)
);

-- ============================================================================
-- 6. MOBILIDADE — MIGRAÇÃO (ver docs/07-migracao.md)
-- ============================================================================

CREATE TABLE migracao (
    id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id           uuid NOT NULL REFERENCES comunidade(id),
    membro_id               uuid REFERENCES membro(id),
    familia_id              uuid REFERENCES familia(id),
    tipo                    migracao_tipo NOT NULL,        -- saida/entrada/retorno
    data_evento             date NOT NULL,
    origem_geo              geometry(Point, 4674),
    destino_municipio_ibge  char(7) REFERENCES ibge_municipio(codigo_ibge),
    destino_uf              char(2),
    destino_geo             geometry(Point, 4674),
    motivo                  migracao_motivo,
    descricao               text,
    criado_por              uuid REFERENCES usuario(id),
    criado_em               timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_migracao_comunidade ON migracao(comunidade_id);
CREATE INDEX idx_migracao_destino    ON migracao(destino_municipio_ibge);
CREATE INDEX idx_migracao_origem_geom ON migracao USING GIST (origem_geo);

-- ============================================================================
-- 7. SAÚDE BÁSICA (diferencial — cruzamento infraestrutura x saúde)
-- ============================================================================

CREATE TABLE saude_registro (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id       uuid NOT NULL REFERENCES comunidade(id),
    familia_id          uuid REFERENCES familia(id),
    membro_id           uuid REFERENCES membro(id),         -- nullable (registro coletivo)
    cid_ou_descricao    text,
    categoria           text,                               -- hidrica, respiratoria, cronica, materno-infantil...
    recorrente          boolean NOT NULL DEFAULT false,
    acesso_atendimento  saude_acesso,
    unidade_saude       text,
    data_registro       date NOT NULL,
    localizacao         geometry(Point, 4674),
    criado_em           timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_saude_comunidade ON saude_registro(comunidade_id);
CREATE INDEX idx_saude_categoria  ON saude_registro(categoria);

-- ============================================================================
-- 8. INTELIGÊNCIA, INDICADORES, ALERTAS, TIMELINE
-- ============================================================================

-- Série histórica de indicadores (alimenta dashboard e linha do tempo)
CREATE TABLE indicador_snapshot (
    id              bigserial PRIMARY KEY,
    comunidade_id   uuid NOT NULL REFERENCES comunidade(id),
    setor_censitario_id text,
    periodo         date NOT NULL,             -- competência (ex.: 1º dia do mês)
    tipo_indicador  text NOT NULL,             -- pct_sem_agua, ivs, taxa_desemprego, ...
    valor           numeric(12,4) NOT NULL,
    metadados       jsonb,
    calculado_em    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_indicador_serie ON indicador_snapshot(comunidade_id, tipo_indicador, periodo);

-- Score composto por região (base do "mapa de urgência")
CREATE TABLE score_regiao (
    id                  bigserial PRIMARY KEY,
    comunidade_id       uuid NOT NULL REFERENCES comunidade(id),
    area_ref            text NOT NULL,         -- código do setor ou índice H3
    periodo             date NOT NULL,
    score_infraestrutura numeric(5,2),
    score_renda         numeric(5,2),
    score_saude         numeric(5,2),
    score_ocorrencias   numeric(5,2),
    score_total         numeric(5,2),          -- 0..100 (maior = mais crítico)
    geom                geometry(Polygon, 4674),
    calculado_em        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_score_comunidade ON score_regiao(comunidade_id, periodo);
CREATE INDEX idx_score_geom       ON score_regiao USING GIST (geom);

-- Motor de alertas: regras configuráveis + alertas gerados
CREATE TABLE regra_alerta (
    id              serial PRIMARY KEY,
    comunidade_id   uuid REFERENCES comunidade(id),  -- null = regra global
    nome            text NOT NULL,
    descricao       text,
    condicao        jsonb NOT NULL,   -- DSL: {tipo, categoria, janela_dias, limiar, raio_m, gravidade_min}
    severidade      gravidade_tipo NOT NULL DEFAULT 'media',
    ativo           boolean NOT NULL DEFAULT true
);

CREATE TABLE alerta (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    comunidade_id   uuid NOT NULL REFERENCES comunidade(id),
    regra_id        int REFERENCES regra_alerta(id),
    tipo            text NOT NULL,
    severidade      gravidade_tipo NOT NULL,
    mensagem        text NOT NULL,
    area            geometry(Geometry, 4674),   -- ponto/círculo/polígono afetado
    prioridade      numeric(6,2),               -- score x severidade x população
    status          alerta_status NOT NULL DEFAULT 'aberto',
    gerado_em       timestamptz NOT NULL DEFAULT now(),
    reconhecido_por uuid REFERENCES usuario(id),
    resolvido_em    timestamptz
);
CREATE INDEX idx_alerta_comunidade ON alerta(comunidade_id, status);
CREATE INDEX idx_alerta_geom       ON alerta USING GIST (area);

-- Linha do tempo da comunidade (eventos unificados)
CREATE TABLE evento_timeline (
    id              bigserial PRIMARY KEY,
    comunidade_id   uuid NOT NULL REFERENCES comunidade(id),
    tipo            timeline_tipo NOT NULL,
    ref_id          text,                       -- id da entidade de origem
    titulo          text NOT NULL,
    descricao       text,
    data_evento     date NOT NULL,
    criado_em       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_timeline_comunidade ON evento_timeline(comunidade_id, data_evento);

-- ============================================================================
-- 9. TRIGGERS — manutenção de campos derivados e atualizado_em
-- ============================================================================

CREATE OR REPLACE FUNCTION fn_touch_atualizado_em() RETURNS trigger AS $$
BEGIN
    NEW.atualizado_em := now();
    RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_familia_touch    BEFORE UPDATE ON familia
    FOR EACH ROW EXECUTE FUNCTION fn_touch_atualizado_em();
CREATE TRIGGER trg_ocorrencia_touch BEFORE UPDATE ON ocorrencia
    FOR EACH ROW EXECUTE FUNCTION fn_touch_atualizado_em();
CREATE TRIGGER trg_acao_touch       BEFORE UPDATE ON acao
    FOR EACH ROW EXECUTE FUNCTION fn_touch_atualizado_em();

-- Recalcula num_membros e renda agregada da família
CREATE OR REPLACE FUNCTION fn_recalc_familia() RETURNS trigger AS $$
DECLARE v_familia uuid;
BEGIN
    v_familia := COALESCE(NEW.familia_id, OLD.familia_id);
    UPDATE familia f SET
        num_membros = (SELECT count(*) FROM membro m WHERE m.familia_id = v_familia),
        renda_mensal_total = (SELECT COALESCE(sum(renda_individual),0) FROM membro m WHERE m.familia_id = v_familia)
    WHERE f.id = v_familia;
    RETURN NULL;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_membro_recalc
    AFTER INSERT OR UPDATE OR DELETE ON membro
    FOR EACH ROW EXECUTE FUNCTION fn_recalc_familia();

-- Atribui setor censitário e município por join espacial (enriquecimento geo)
CREATE OR REPLACE FUNCTION fn_atribui_setor() RETURNS trigger AS $$
BEGIN
    SELECT s.codigo_setor, s.codigo_municipio
      INTO NEW.setor_censitario_id, NEW.municipio_ibge
      FROM ibge_setor_censitario s
     WHERE ST_Contains(s.geom, NEW.localizacao)
     LIMIT 1;
    RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_familia_setor
    BEFORE INSERT OR UPDATE OF localizacao ON familia
    FOR EACH ROW EXECUTE FUNCTION fn_atribui_setor();

-- (Para ocorrência, só o setor — adapta a mesma função se desejado)

-- ============================================================================
-- 10. SEGURANÇA — Row-Level Security (isolamento multi-comunidade)
-- ============================================================================
-- A aplicação define por request:  SET app.current_comunidade = '<uuid>';
-- (super-admin define app.current_comunidade = '00000000-...-000' p/ ver tudo)

ALTER TABLE familia      ENABLE ROW LEVEL SECURITY;
ALTER TABLE ocorrencia   ENABLE ROW LEVEL SECURITY;
ALTER TABLE acao         ENABLE ROW LEVEL SECURITY;
ALTER TABLE migracao     ENABLE ROW LEVEL SECURITY;
ALTER TABLE saude_registro ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerta       ENABLE ROW LEVEL SECURITY;

CREATE POLICY p_tenant_familia ON familia USING (
    comunidade_id = current_setting('app.current_comunidade', true)::uuid
    OR current_setting('app.current_comunidade', true) = '00000000-0000-0000-0000-000000000000'
);
CREATE POLICY p_tenant_ocorrencia ON ocorrencia USING (
    comunidade_id = current_setting('app.current_comunidade', true)::uuid
    OR current_setting('app.current_comunidade', true) = '00000000-0000-0000-0000-000000000000'
);
CREATE POLICY p_tenant_acao ON acao USING (
    comunidade_id = current_setting('app.current_comunidade', true)::uuid
    OR current_setting('app.current_comunidade', true) = '00000000-0000-0000-0000-000000000000'
);
CREATE POLICY p_tenant_migracao ON migracao USING (
    comunidade_id = current_setting('app.current_comunidade', true)::uuid
    OR current_setting('app.current_comunidade', true) = '00000000-0000-0000-0000-000000000000'
);
CREATE POLICY p_tenant_saude ON saude_registro USING (
    comunidade_id = current_setting('app.current_comunidade', true)::uuid
    OR current_setting('app.current_comunidade', true) = '00000000-0000-0000-0000-000000000000'
);
CREATE POLICY p_tenant_alerta ON alerta USING (
    comunidade_id = current_setting('app.current_comunidade', true)::uuid
    OR current_setting('app.current_comunidade', true) = '00000000-0000-0000-0000-000000000000'
);

-- ============================================================================
-- 11. SEEDS mínimos (perfis e tipos de ocorrência)
-- ============================================================================
INSERT INTO perfil (papel, descricao) VALUES
    ('administrador','Gestor/órgão público — acesso completo + relatórios'),
    ('agente','Agente comunitário — coleta de dados em campo'),
    ('lider','Liderança local — valida ocorrências, visão da comunidade'),
    ('morador','Morador — registra ocorrências e acompanha status');

INSERT INTO tipo_ocorrencia (nome, categoria, icone) VALUES
    ('Falta de água','agua','droplet'),
    ('Problema na coleta de lixo','lixo','trash'),
    ('Acúmulo de resíduos','lixo','trash-pile'),
    ('Falta de saneamento','saneamento','pipe'),
    ('Problema de saúde recorrente','saude','health'),
    ('Falta de energia','energia','bolt'),
    ('Problema de acesso/estrada','mobilidade','road');

-- ============================================================================
-- Fim do schema.
-- Próximos passos: importar malha IBGE (docs/05), criar regras de alerta (docs/06).
-- ============================================================================
