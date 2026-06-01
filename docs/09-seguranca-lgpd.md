# 09 — Segurança, Privacidade e LGPD

[← Voltar ao índice](../README.md)

Este sistema trata **dados pessoais sensíveis de uma população vulnerável**. A identidade quilombola é dado de **origem racial/étnica** — categoria **sensível** sob a LGPD (Art. 5º, II). A proteção aqui não é um adendo técnico: é condição de legitimidade e confiança.

---

## 1. Enquadramento legal (LGPD)

| Aspecto | Tratamento no sistema |
|---|---|
| **Dado sensível** | Origem étnico-racial, saúde e, por vezes, motivo de migração (violência) → proteção reforçada |
| **Bases legais** (Art. 7º e 11) | **Consentimento** do titular; **execução de políticas públicas** (Art. 11, §3º e Art. 23, para órgãos públicos); **tutela da saúde** para o módulo de saúde |
| **Titulares vulneráveis** | População tradicional → consentimento qualificado, linguagem acessível, possibilidade de consentimento coletivo mediado pela liderança |
| **RIPD/DPIA** | **Relatório de Impacto à Proteção de Dados** obrigatório na prática, dado o risco — elaborar antes do go-live |
| **Encarregado (DPO)** | Designar encarregado e canal de contato do titular |
| **Princípios** | Finalidade, adequação, **necessidade/minimização**, transparência, segurança, prevenção, não discriminação |

> **Registro de consentimento** é modelado na tabela `consentimento` (base legal + finalidade + documento + revogação), permitindo demonstrar conformidade e atender à revogação.

---

## 2. Soberania de dados comunitária (o diferencial ético)

Além da LGPD, o projeto adota princípios de **governança de dados de povos e comunidades tradicionais** (inspirados nos princípios **CARE**: *Collective benefit, Authority to control, Responsibility, Ethics*):

1. **A comunidade é dona dos dados**, não a ONG, a universidade ou o município.
2. **Autoridade de controle coletivo**: a comunidade decide o que é coletado, quem acessa e o que se torna público — via instância de governança (ex.: associação/conselho).
3. **Benefício coletivo**: os dados servem à comunidade primeiro (advocacy, gestão), não à extração por terceiros.
4. **Direito de saída**: a comunidade pode exportar e remover seus dados do sistema.

Tecnicamente, isso se reflete no **isolamento por comunidade (RLS)**, na **anonimização para qualquer uso externo** e em **decisão coletiva** para compartilhamentos inter-institucionais.

---

## 3. Controle de acesso

```mermaid
flowchart TB
    REQ[Request] --> AUTH[Autenticação JWT]
    AUTH --> RBAC[RBAC - guard por perfil/permissão]
    RBAC --> CTX[Define contexto: app.current_comunidade / app.current_user]
    CTX --> RLS[(RLS no PostgreSQL)]
    RLS --> DATA[(Apenas dados da comunidade autorizada)]
    RBAC -.acesso a campo sensível.-> AUD[log_auditoria: READ_SENSIVEL]
```

- **RBAC na aplicação** (perfis Admin/Agente/Líder/Morador) — matriz em [03 — APIs §1](03-apis.md).
- **Row-Level Security no banco** — isolamento por comunidade mesmo se a aplicação falhar (defesa em profundidade).
- **Princípio do menor privilégio**: morador vê o próprio; agente coleta; líder valida; admin gere.
- **Acesso a dado sensível** (nome/CPF em claro) é restrito e **sempre auditado**.

---

## 4. Criptografia

| Camada | Mecanismo |
|---|---|
| **Em trânsito** | TLS 1.2+ obrigatório (HSTS); certificados gerenciados (Caddy/Let's Encrypt) |
| **Em repouso (disco)** | Criptografia de volume do banco e dos backups |
| **Em coluna (PII)** | `nome`, `cpf` criptografados (`pgp_sym_encrypt`/KMS); `cpf_hash` separado p/ deduplicação sem expor o número |
| **Chaves** | Gerenciador de segredos/KMS; rotação periódica; chave nunca no código |
| **Backups** | `pg_dump` + snapshots **criptografados**, retidos off-site |
| **Tokens** | Access token curto (15 min) + refresh revogável; senhas com Argon2/bcrypt |

```sql
-- Exemplo de escrita/leitura de campo sensível (pgcrypto)
-- gravação:
UPDATE membro SET
  nome_cifrado = pgp_sym_encrypt('Maria Silva', :chave),
  cpf_hash     = digest('00000000000','sha256'),
  cpf_cifrado  = pgp_sym_encrypt('00000000000', :chave)
WHERE id = :id;
-- leitura autorizada (logada como READ_SENSIVEL):
SELECT pgp_sym_decrypt(nome_cifrado, :chave) FROM membro WHERE id = :id;
```

---

## 5. Anonimização e dados públicos

Qualquer saída externa (relatórios públicos, integração com órgãos, camada pública do mapa) é **anonimizada**:

- **Agregação**: números por setor/comunidade, nunca por indivíduo.
- **k-anonimato**: suprime/generaliza recortes que isolem poucos indivíduos (ex.: não publicar célula com < k famílias).
- **Pontos no mapa público**: famílias **deslocadas/agregadas** ou exibidas só como densidade — nunca o ponto exato do domicílio.
- **Supressão de dados sensíveis**: motivos de migração como "violência" e dados de saúde individuais ficam fora de relatórios públicos.

```sql
-- Exportação anonimizada: só setores com pelo menos k=5 famílias
SELECT setor_censitario_id,
       count(*) AS familias,
       round(avg(renda_mensal_total)) AS renda_media
FROM familia
WHERE comunidade_id = :id
GROUP BY setor_censitario_id
HAVING count(*) >= 5;
```

---

## 6. Direitos dos titulares (Art. 18)

| Direito | Implementação |
|---|---|
| Acesso | Titular (via agente/líder) consulta os próprios dados |
| Correção | Edição de cadastro com trilha de auditoria |
| **Eliminação** | **Soft-delete + anonimização** (`excluido_em`): remove identificadores, preserva agregados não-identificáveis quando há base legal |
| Portabilidade | Exportação dos dados do titular/família (JSON/PDF) |
| Revogação de consentimento | `consentimento.revogado_em` interrompe usos baseados em consentimento |
| Informação sobre uso | Política de privacidade em linguagem acessível, co-validada |

> Eliminação física pura nem sempre é possível/desejável (obrigações legais, integridade histórica); por isso a **anonimização irreversível** é a estratégia padrão para o "esquecimento".

---

## 7. Auditoria e rastreabilidade

- **`log_auditoria` imutável** (append-only; `REVOKE UPDATE, DELETE`): registra create/update/delete, **leitura de dado sensível** e **exportações**, com usuário, IP e antes/depois.
- Permite responder "quem acessou o quê e quando" — exigência de prestação de contas da LGPD e de confiança comunitária.
- Retenção dos logs definida em política, separada da retenção dos dados pessoais.

---

## 8. Segurança da aplicação (boas práticas)

- Validação de entrada (DTOs + `class-validator`); proteção contra injeção (consultas parametrizadas — nunca concatenar SQL).
- Rate limiting e proteção de força bruta no login.
- Headers de segurança (CSP, HSTS, X-Content-Type-Options) via proxy.
- Gestão de segredos fora do código (variáveis de ambiente/secret manager).
- Atualizações de dependências e varredura de vulnerabilidades no CI.
- Backups testados (restauração trimestral) e plano de resposta a incidentes (notificação à ANPD e aos titulares em caso de vazamento).
- Princípio de **minimização**: não coletar dado que não será usado; cada campo do cadastro precisa de justificativa de finalidade.

---

## 9. Checklist de conformidade (pré go-live)

- [ ] RIPD/DPIA elaborado e aprovado
- [ ] Encarregado (DPO) designado e canal do titular publicado
- [ ] Política de privacidade em linguagem acessível, validada com a comunidade
- [ ] Termo de consentimento (escrito/áudio) e fluxo de revogação operantes
- [ ] Bases legais documentadas por finalidade
- [ ] Criptografia em trânsito, repouso e coluna ativa
- [ ] RBAC + RLS testados (inclusive tentativa de acesso cruzado entre comunidades)
- [ ] Anonimização validada em todas as saídas externas (k-anonimato)
- [ ] Auditoria registrando acessos sensíveis e exportações
- [ ] Acordo de governança de dados firmado com a comunidade (soberania)
- [ ] Plano de resposta a incidentes e rotina de backup testada

---

[← Anterior: 08 — Offline e sincronização](08-offline-sync.md) · [Próximo: 10 — Desafios e roadmap →](10-desafios-roadmap.md)
