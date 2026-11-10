# Deploy do NWay API

Depois do primeiro deploy, **todo push na `main` publica a nova versão automaticamente**. A configuração inicial, feita uma única vez, está em [`FIRST-DEPLOY.md`](./FIRST-DEPLOY.md). Este guia cobre a arquitetura e a operação do dia a dia.

## Arquitetura

```
Navegador → Cloudflare (HTTPS) → túnel de saída → cloudflared → nginx:80 → api:3333
                                                                             ├─ keycloak:8080
                                                                             ├─ MongoDB Atlas (externo, TLS)
                                                                             └─ Supabase (externo, TLS)
```

- Nenhum container publica porta no servidor. O tráfego entra pelo Cloudflare Tunnel, uma conexão de saída aberta pelo `cloudflared`.
- Não há certificado no servidor: a Cloudflare cuida do HTTPS e o túnel é criptografado.
- A única porta aberta na VPS é a SSH (só com chave), usada pelo deploy.
- O RabbitMQ não faz parte do deploy: a conexão está desligada em `src/app.module.ts`, porque nada publica nem consome mensagens.

| Domínio | Uso |
|---|---|
| `api.usenway.com` | API |
| `portal.usenway.com` | Frontend (deploy separado) |

## Dia a dia

### Publicar uma versão

Faça push na `main`. O workflow roda build e testes, publica a imagem com o SHA do commit e faz o deploy. Se os testes falharem, nada é publicado.

A API reinicia a cada deploy, então há **alguns segundos de indisponibilidade**. Se a nova versão não ficar saudável, o script volta sozinho para a anterior.

### Mudar uma variável de ambiente

Edite seu `deploy/.env.production`, atualize o segredo e rode o workflow:

```bash
gh secret set ENV_PRODUCTION < deploy/.env.production
gh workflow run deploy.yaml
```

### Comandos no servidor

```bash
ssh deploy@IP_DA_VPS
cd /opt/nway

./scripts/dc.sh ps                # estado dos serviços
./scripts/dc.sh logs -f api       # logs da API
./scripts/dc.sh restart api       # reiniciar um serviço
```

### Voltar para uma versão anterior

A versão anterior fica guardada no servidor:

```bash
cd /opt/nway
API_IMAGE=ghcr.io/natanteixeiravieira/nway-api API_IMAGE_TAG=SHA_ANTERIOR ./scripts/deploy.sh
```

Se a imagem não estiver mais no servidor, use **Re-run all jobs** no workflow daquele commit no GitHub. Evite deixar o servidor em uma versão diferente da `main`: o próximo push publica a `main` de novo.

> **O rollback não desfaz migrations.** Cada migration precisa continuar compatível com a versão anterior da API. Prefira adicionar colunas e tabelas e remover o que ficou sem uso em um deploy posterior.

### Acessar o console do Keycloak

O Keycloak não é público. Para acessar, abra um túnel SSH até o container:

```bash
KC_IP=$(ssh deploy@IP_DA_VPS "docker inspect -f '{{(index .NetworkSettings.Networks \"nway_edge\").IPAddress}}' nway-keycloak-1")
ssh -N -L 8080:$KC_IP:8080 deploy@IP_DA_VPS
```

Abra `http://localhost:8080` e entre com `KEYCLOACK_ADMIN` e `KEYCLOACK_ADMIN_PASSWORD`.

> Os arquivos em `deploy/keycloak/realms/` **só valem na criação do realm**. Para mudar um realm existente, use o console ou a Admin API. A rotação de chaves é seguida automaticamente: cada deploy sincroniza as chaves públicas.

### Backups

O MongoDB guarda o conteúdo das páginas personalizadas e fica no Atlas. Considere que o plano gratuito não tem backup automático e rode `mongodump` periodicamente quando houver dados reais. O Postgres fica no Supabase, que tem política de backup própria conforme o plano.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Deploy falha em `empty variables in .env.production` | Variável sem valor | Preencher e atualizar `ENV_PRODUCTION` |
| Erro 1033 ou 502 da Cloudflare | Túnel fora do ar | `./scripts/dc.sh logs cloudflared`; conferir `TUNNEL_TOKEN` |
| 404 ou conexão encerrada em `api.usenway.com` | Host diferente de `API_DOMAIN` ou hostname errado no túnel | O Service do túnel deve ser `http://nginx:80` |
| Keycloak demora ou fica `unhealthy` no primeiro deploy | Criação do schema pela rede, ou credenciais de banco erradas | `./scripts/dc.sh logs keycloak`; conferir `KC_DB_USERNAME` com o project ref |
| `Tenant or user not found` | Usuário de banco sem o project ref | Usar o formato `nway_app.PROJECT_REF` |
| `self-signed certificate` ou erro de `verify-full` | CA incorreto em `SUPABASE_CA_CERT` | Baixar de novo o certificado do projeto e atualizar o segredo |
| `Max client connections reached` | Pool do Supabase pequeno para a stack | A stack usa até 14 conexões (API 8, Keycloak 5, migration 1). Aumente o pool em Database Settings ou reduza `DB_POOL_MAX` |
| `function uuid_generate_v4() does not exist` | `setup.generated.sql` não foi executado | Rodar o SQL no Supabase |
| API não conecta no MongoDB | IP da VPS não liberado no Atlas ou `MONGO_URI` incorreta | Conferir **Network Access** no Atlas e a connection string |
| Containers reiniciando ou sistema muito lento | Falta de memória | `free -m` e `dmesg \| grep -i oom`. Com 1 GB há pouca folga: aumente a RAM se isso se repetir |
| Login do super-admin: `Account is not fully set up` | Ação pendente no usuário, como senha temporária | No console, redefinir a senha com **Temporary: off** |
| Todo mundo aparece deslogado no portal | `COOKIES_DOMAIN` errado | Deve ser `.usenway.com` |
| Webhook do Stripe bloqueado | Proteção de bots da Cloudflare | Desligar o Bot Fight Mode ou criar exceção para `/api/v1/billing/webhooks/stripe` |
| E-mail não sai ou é recusado pelo SMTP | `APPLICATION_MAIL_USER` não é um remetente válido | Esse valor é login e remetente ao mesmo tempo. Usar uma caixa de e-mail real |

## Arquivos

| Caminho | Função |
|---|---|
| `FIRST-DEPLOY.md` | Passo a passo do primeiro deploy |
| `.github/workflows/deploy.yaml` | Pipeline de CI/CD |
| `deploy/api/Dockerfile` | Imagem da API. O `Dockerfile` da raiz é o Postgres de desenvolvimento |
| `deploy/docker-compose.prod.yaml` | Stack de produção |
| `deploy/nginx/nway.conf.template` | Proxy reverso |
| `deploy/keycloak/realms/` | Realms importados na criação |
| `deploy/supabase/setup.sql` | Preparação do banco |
| `deploy/env.production.example` | Modelo do `.env.production` |
| `deploy/scripts/deploy.sh` | Deploy e rollback automático |
| `deploy/scripts/dc.sh` | Atalho do `docker compose` no servidor |
| `deploy/scripts/setup-server.sh` | Preparação inicial do servidor |
| `deploy/scripts/generate-env.sh` | Geração dos segredos |
