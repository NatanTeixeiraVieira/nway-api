# Super Admin — Setup do Keycloak

O perfil de super-admin não tem tabela no banco nem UI de gestão de
usuários. Um super-admin é apenas um usuário Keycloak em um realm
dedicado, portando uma realm role dedicada. Criar um é um procedimento
manual no admin console, espelhando como os realms `customer` e
`establishment` já estão configurados (ainda não há Terraform/IaC para
Keycloak neste projeto).

## 1. Criar o realm

No admin console do Keycloak (`http://localhost:8080` em dev local):

1. Criar o realm **`super-admin`**.

## 2. Criar o client

1. Dentro do realm `super-admin`, criar o client **`nway-super-admin`**.
2. Client authentication: **off** (client público) — isso segue o padrão
   dos clients `nway-customer`/`nway-establishment`, que também são
   públicos (o fluxo de login é Resource Owner Password Credentials,
   nenhum client secret é enviado). Veja o destaque abaixo para uma
   recomendação de hardening.
3. Authentication flow: habilitar **Direct Access Grants** (necessário
   para o fluxo ROPC `grant_type=password` usado no login/refresh).
   Desabilitar **Standard Flow** (não é usado login com redirect via
   browser).

> **Follow-up recomendado, não feito aqui:** tornar esse client
> confidencial (habilitar client authentication, gerar um client secret,
> e fazer o backend enviá-lo em toda requisição de token/logout). O
> `client_id` de um client público não é um segredo, e este é o realm de
> maior privilégio da plataforma — os outros dois realms compartilham o
> mesmo trade-off de client público, mas é no super-admin que isso mais
> importa.

## 3. Criar a realm role

1. Realm roles → criar role **`super-admin`** (string exata, isso é lido
   diretamente do `realm_access.roles` do JWT — não é uma client role).

## 4. Configurar os tempos de vida dos tokens

Realm settings → Tokens:

- **Access Token Lifespan**: `10 minutes`
- **SSO Session Idle** / **SSO Session Max**: `1 day`
- **Client Session Idle** / **Client Session Max**: `1 day`

O Keycloak não expõe um campo único "refresh token lifespan": a duração
efetiva de um refresh token recém-emitido (com `Revoke Refresh Token`
desligado, que é o caso aqui) é `min(SSO Session Idle, SSO Session Max)`,
e o Client Session Idle/Max do client `nway-super-admin` sobrescreve esses
valores se for diferente de `0`/herdado — por isso os quatro campos acima
precisam ficar todos em `1 day`, não só o Client Session.

Esses valores precisam bater com `SUPER_ADMIN_ACCESS_TOKEN_EXPIRES_IN`
(600s) e `SUPER_ADMIN_REFRESH_TOKEN_EXPIRES_IN` (86400s) no arquivo de env
do backend — o `maxAge` do cookie é só uma dica do lado cliente, os
valores efetivamente aplicados contra replay/expiração vivem no próprio
Keycloak.

## 5. Criar um usuário super-admin

1. Users → Add user (ex: `superadmin@nway.com`), enabled, email
   verified.
2. Aba Credentials → definir uma senha, **temporary: off**.

   > **Atenção:** o diálogo "Set password" do Keycloak deixa o toggle
   > **Temporary ligado por padrão** — é fácil salvar sem reparar nisso.
   > Uma senha temporária adiciona `UPDATE_PASSWORD` aos
   > `requiredActions` do usuário, o que quebra o login ROPC (ver
   > Troubleshooting abaixo). Depois de salvar, confirme via API que
   > `requiredActions` está vazio:
   > `GET /admin/realms/super-admin/users?email=<email>` (Admin REST
   > API) — não confie só na aba Details da UI, ela pode não refletir o
   > estado real sem um refresh.
3. Aba Role mapping → atribuir a realm role `super-admin` criada no
   passo 3.

## 6. Copiar a chave pública do realm para o env do backend

Realm settings → Keys → localizar a chave `RS256` ativa → **Public key**
→ copiar o valor para `SUPER_ADMIN_JWT_PUBLIC_KEY` em
`.env.development` (ou no secret store do ambiente de deploy), no mesmo
formato PEM `-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----`
já usado por `ESTABLISHMENT_JWT_PUBLIC_KEY`/`CUSTOMER_JWT_PUBLIC_KEY`.

Também definir `KEYCLOACK_SUPER_ADMIN_CLIENT_ID=nway-super-admin`.

## Notas sobre o comportamento de requisições após o logout

O logout chama o `end_session_endpoint` do Keycloak para invalidar a
sessão no lado do servidor, e então limpa os cookies locais
independentemente de essa chamada ter tido sucesso (assim uma
indisponibilidade do Keycloak nunca deixa um super-admin preso, logado,
sem saída). Access tokens, porém, são JWTs stateless — assim como nos
fluxos existentes de `customer`/`establishment`, não há checagem de
revocation-list ou introspection a cada requisição. Uma requisição já em
andamento com um access token ainda válido, não expirado, continuará
tendo sucesso até a expiração natural desse token (~10 minutos), mesmo
após o logout. Isso é esperado e segue o mesmo modelo pré-existente dos
outros dois perfis, não é uma lacuna introduzida por esta feature.

## Troubleshooting

### `invalid_grant: "Account is not fully set up"`

**Sintoma:** o login via `POST /realms/super-admin/protocol/openid-connect/token`
(`grant_type=password`) retorna 400 com esse `error_description`, mesmo
com email/senha corretos e a role `super-admin` atribuída.

**Causa:** o usuário tem uma *required action* pendente
(`requiredActions` não vazio no registro do usuário). O caso mais comum
por longe é `UPDATE_PASSWORD`, deixado por uma senha salva com o toggle
**Temporary** ligado (ver aviso no passo 5.2 acima) — o Keycloak deixa
esse toggle ligado por padrão no diálogo "Set password", então é fácil
salvar sem reparar. Como o fluxo é ROPC (sem UI/browser), não existe
como o usuário satisfazer a required action pendente — todo login falha
com essa mensagem genérica até ela ser resolvida por um admin.

Isso é por usuário, não por política do realm: as Required Actions em
nível de realm (`Authentication → Required Actions`) e o fluxo de Direct
Grant já foram comparados campo a campo contra os realms `customer` e
`establishment` (que funcionam) e são idênticos — não há
`defaultAction: true` em nenhuma ação nos três realms, então não é algo
para "corrigir" na config do realm, é estritamente o estado individual
da conta.

**Diagnóstico (Admin REST API, não confiar só na aba Details da UI):**

```bash
# 1. Token de admin (realm master)
ADMIN_TOKEN=$(curl -s -X POST "http://localhost:8080/realms/master/protocol/openid-connect/token" \
  -d "grant_type=password" -d "client_id=admin-cli" \
  -d "username=<admin>" -d "password=<senha>" \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# 2. Inspecionar o usuário — olhar o campo requiredActions
curl -s "http://localhost:8080/admin/realms/super-admin/users?email=<email>" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
```

Se `requiredActions` não estiver vazio, essa é a causa.

**Correção:**

- Pela UI: aba Credentials do usuário → resetar a senha com
  **Temporary: off** (isso limpa `UPDATE_PASSWORD` automaticamente como
  efeito colateral).
- Ou via Admin REST API: `PUT /admin/realms/super-admin/users/{id}` com
  `"requiredActions": []` no corpo.

**Log do Keycloak que confirma esse diagnóstico** (`docker logs
<container>`, com `eventsEnabled` ligado ou o listener `jboss-logging`
ativo, que já vem habilitado por padrão):

```
type="LOGIN_ERROR", ..., error="resolve_required_actions", reason="Account is not fully set up", ...
```

Esse `error="resolve_required_actions"` é o identificador direto da
causa — bem mais específico que a mensagem HTTP genérica.
