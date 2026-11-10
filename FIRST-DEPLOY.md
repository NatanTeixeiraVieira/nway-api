# Primeiro deploy do NWay API

Guia para colocar a API em produção pela primeira vez. Siga os passos na ordem e marque cada um ao concluir. Depois do primeiro deploy, a operação do dia a dia está no [`DEPLOY.md`](./DEPLOY.md).

Rode os comandos na **raiz do `nway-api`, na sua máquina**, a menos que o passo diga outra coisa. Troque `IP_DA_VPS` pelo IP real do servidor. Os nomes dos menus dos painéis externos podem mudar com o tempo. Se não encontrar um deles, procure pelo assunto no painel.

## Visão geral

```
Navegador → Cloudflare (HTTPS) → túnel → cloudflared → nginx → API
                                                                ├─ Keycloak (login, na VPS)
                                                                ├─ Supabase (Postgres e arquivos, externo)
                                                                └─ MongoDB Atlas (páginas, externo)
```

| Parte | Quando | O que entrega |
|---|---|---|
| [A](#parte-a-preparar-os-serviços-externos) | Antes de ter a VPS | Contas, chaves e configuração prontas |
| [B](#parte-b-subir-a-api-na-vps) | Com acesso à VPS | API rodando e acessível pela internet |
| [C](#parte-c-ligar-o-deploy-automático) | Depois da Parte B | Cada push na `main` publica sozinho |
| [D](#parte-d-frontend-e-validação-final) | Depois da Parte C | Sistema completo validado |

**Não faça push na `main` antes do passo 20.** O push dispara o deploy, que falharia sem a VPS e os segredos.

---

## Parte A: preparar os serviços externos

Comece pelos passos 1 e 2, porque podem depender de espera externa.

### 1. Colocar o domínio na Cloudflare

**Por quê:** o tráfego da API entra pela Cloudflare, que também cuida do HTTPS. O túnel só funciona em um domínio gerenciado por ela.

1. Crie uma conta na [Cloudflare](https://dash.cloudflare.com/) e adicione o domínio `usenway.com` no plano gratuito.
2. A Cloudflare mostra dois nameservers. No site onde o domínio foi registrado, substitua os nameservers atuais por esses dois.
3. Aguarde a ativação. Costuma levar algumas horas.

**Como confirmar:** o painel da Cloudflare mostra o domínio como **Active**.

Se o domínio já tiver registros DNS em uso, confira se a Cloudflare importou todos antes de trocar os nameservers.

### 2. Ativar a conta do Stripe

**Por quê:** as chaves de produção só ficam disponíveis com a conta ativada, e a verificação pode não ser imediata.

No [painel do Stripe](https://dashboard.stripe.com/), preencha os dados da empresa e envie o que for solicitado.

Se a ativação demorar, dá para seguir com as chaves de **teste** e trocar depois. Nesse caso, cartões reais não funcionam, e será preciso repetir o passo 10 no modo de produção.

### 3. Criar as chaves SSH

**Por quê:** o servidor vai aceitar apenas login por chave. São duas: uma para você e outra para o GitHub Actions fazer o deploy sozinho. Assim, a chave do CI pode ser trocada sem afetar o seu acesso.

Chave pessoal, se ainda não existir. Defina uma passphrase quando for solicitada:

```bash
ssh-keygen -t ed25519
```

Chave do CI, sem passphrase porque o deploy roda sem ninguém para digitá-la:

```bash
ssh-keygen -t ed25519 -N "" -C "github-actions-nway" -f ~/.ssh/nway_deploy
```

Guarde uma cópia de `~/.ssh/id_ed25519` no gerenciador de senhas. Se você perder essa chave, o acesso ao servidor pode depender do console da Locaweb.

**Como confirmar:** `~/.ssh/id_ed25519.pub` e `~/.ssh/nway_deploy.pub` existem. Os arquivos `.pub` podem ser compartilhados. Os outros, sem extensão, nunca devem ir para o repositório ou para outras pessoas.

### 4. Gerar os segredos

**Por quê:** cria senhas aleatórias para o banco, o Keycloak e os cookies, sem nenhuma delas ficar no git.

```bash
./deploy/scripts/generate-env.sh
```

Isso cria dois arquivos, ambos ignorados pelo git:

| Arquivo | Conteúdo |
|---|---|
| `deploy/.env.production` | Toda a configuração de produção. Será completado nos próximos passos |
| `deploy/supabase/setup.generated.sql` | SQL de preparação do banco, com as mesmas senhas |

Guarde o `.env.production` no gerenciador de senhas e atualize a cópia ao terminar a Parte A. O GitHub não deixa ler um segredo depois de salvo, então esse arquivo é sua única cópia editável.

**Rode só uma vez.** Os dois arquivos precisam ter as mesmas senhas, e o script se recusa a sobrescrevê-los.

### 5. Configurar o Supabase

**Por quê:** o Postgres da API e do Keycloak e os arquivos enviados, como imagens de produtos, ficam no Supabase.

1. Crie um projeto no [Supabase](https://supabase.com/dashboard), de preferência na região **São Paulo** (`sa-east-1`), a mais próxima dos usuários.
2. Abra o **SQL Editor**, cole todo o conteúdo de `deploy/supabase/setup.generated.sql` e execute **uma única vez**. Ele cria os schemas `nway` e `keycloak`, os usuários de banco, as extensões e os buckets públicos.
3. Em **Connect → Session pooler**, anote o host (`aws-…pooler.supabase.com`) e o **project ref**, que é o identificador do projeto. O Session pooler é necessário porque funciona em IPv4, e a conexão direta usa IPv6 por padrão.
4. Em **Project Settings → Database → SSL Configuration**, baixe o certificado CA. Guarde o arquivo fora do repositório; ele será usado nos passos 12 e 15. No WSL, a pasta de downloads do Windows fica em `/mnt/c/Users/SEU_USUARIO/Downloads`.
5. Em **Project Settings → API**, anote a URL do projeto e a chave secreta.
6. Preencha no `deploy/.env.production`:

| Variável | Valor |
|---|---|
| `DB_HOST` | Host do Session pooler |
| `DB_USERNAME` | `nway_app.PROJECT_REF`, com o project ref real |
| `KC_DB_USERNAME` | `keycloak.PROJECT_REF`, com o project ref real |
| `SUPABASE_URL` | URL do projeto |
| `SUPABASE_SECRET_KEY` | Chave secreta |

**Como confirmar:** no SQL Editor, a consulta abaixo retorna duas linhas, e os buckets `product-images`, `logos` e `favicons` aparecem em **Storage**.

```sql
SELECT schema_name FROM information_schema.schemata
WHERE schema_name IN ('nway', 'keycloak');
```

### 6. Criar o banco no MongoDB Atlas

**Por quê:** o conteúdo das páginas personalizadas fica no MongoDB. Ele sai da VPS para economizar memória.

1. Crie uma conta no [MongoDB Atlas](https://cloud.mongodb.com/) e um cluster **gratuito**. Escolha São Paulo se estiver disponível; senão, a região mais próxima oferecida.
2. Em **Database Access**, crie um usuário com permissão de leitura e escrita. Use uma senha só com letras e números, porque caracteres especiais precisam de codificação na URL.
3. Em **Connect → Drivers**, copie a connection string e substitua a senha.
4. Inclua o nome do banco, `/nway`, logo antes do `?`, e salve em `MONGO_URI`:

```
MONGO_URI=mongodb+srv://USUARIO:SENHA@cluster0.xxxxx.mongodb.net/nway?retryWrites=true&w=majority
```

Sem o `/nway`, os dados vão para o banco padrão `test`.

O IP da VPS é liberado no passo 14. O plano gratuito tem 512 MB de armazenamento. Considere não haver backup automático e faça cópias com `mongodump` quando houver dados reais.

### 7. Criar o túnel na Cloudflare

**Por quê:** o túnel é uma conexão de saída da VPS até a Cloudflare, e é por ela que as requisições chegam. Assim, o servidor não precisa de porta aberta nem de certificado instalado.

1. No painel da Cloudflare, abra **Zero Trust**. Se for o primeiro acesso, ele pode pedir um nome de equipe e a escolha do plano gratuito.
2. Em **Networks → Tunnels**, crie um túnel do tipo **Cloudflared** com o nome `nway`.
3. A tela mostra um comando de instalação. Copie só o valor depois de `--token` para `TUNNEL_TOKEN` no `.env.production`. Não instale nada: o container `cloudflared` faz isso.
4. Em **Public Hostname**, adicione:

| Campo | Valor |
|---|---|
| Subdomain | `api` |
| Domain | `usenway.com` |
| Service | Tipo `HTTP`, URL `nginx:80` |

5. Em **Security → Bots**, deixe o **Bot Fight Mode** desligado, porque ele pode bloquear os webhooks do Stripe. Se usar regras de WAF, crie uma exceção para `/api/v1/billing/webhooks/stripe`.

Até a VPS subir, `api.usenway.com` mostra um erro da Cloudflare. Isso é esperado.

### 8. Configurar o envio de e-mails

**Por quê:** é por e-mail que os usuários recebem a verificação de cadastro e outras mensagens do sistema. Quem envia é a API, não o Keycloak.

**Atenção:** a API usa `APPLICATION_MAIL_USER` tanto como login do SMTP quanto como remetente. Por isso, o provedor precisa aceitar um login que também seja um e-mail remetente válido, como uma caixa de e-mail real. Serviços em que o login é uma chave ou um usuário genérico não funcionam sem alterar o código.

Preencha no `.env.production`:

| Variável | Valor |
|---|---|
| `APPLICATION_MAIL_HOST` | Servidor SMTP do provedor |
| `APPLICATION_MAIL_PORT` | `587`, com STARTTLS (já preenchido) |
| `APPLICATION_MAIL_USER` | Endereço de e-mail, que será login e remetente |
| `APPLICATION_MAIL_PASSWORD` | Senha do SMTP ou senha de app, se o provedor exigir |

Se o provedor pedir registros DNS, como SPF e DKIM, adicione na Cloudflare com o proxy desligado (**DNS only**). Eles reduzem a chance de os e-mails caírem no spam.

### 9. Definir o primeiro super-admin

**Por quê:** é a conta que administra a plataforma. O realm só aplica esse valor na criação, então depois do primeiro deploy mudá-lo no arquivo não tem efeito.

Preencha `SUPER_ADMIN_EMAIL` com o e-mail definitivo. A senha já foi gerada em `SUPER_ADMIN_PASSWORD`.

### 10. Configurar o Stripe

**Por quê:** a API cria as assinaturas dos estabelecimentos e depende dos webhooks para saber o resultado dos pagamentos.

1. Em **Product catalog**, crie o produto do plano com um preço **recorrente** e copie o ID do preço (`price_…`) para `STRIPE_PLAN_PRICE_ID`.
2. Em **Developers → API keys**, copie a chave secreta (`sk_live_…`) para `STRIPE_SECRET_KEY`. Guarde também a chave publicável (`pk_live_…`), que será usada no passo 22.
3. Em **Developers → Webhooks**, crie um endpoint com a URL abaixo e selecione os três eventos usados pela API:

```
https://api.usenway.com/api/v1/billing/webhooks/stripe
```

| Evento | O que indica |
|---|---|
| `checkout.session.completed` | Pagamento concluído |
| `checkout.session.expired` | Checkout abandonado |
| `customer.subscription.deleted` | Assinatura encerrada |

4. Copie o signing secret (`whsec_…`) para `STRIPE_WEBHOOK_SECRET`.

### 11. Revisar o `.env.production`

**Por quê:** o deploy recusa variáveis vazias ou com `PROJECT_REF`. É melhor descobrir isso agora.

```bash
grep -E '^[A-Z_0-9]+=$|PROJECT_REF' deploy/.env.production
```

**Como confirmar:** o comando não mostra nenhuma linha.

Se algum valor tiver o caractere `$`, coloque-o entre aspas simples. Depois, atualize a cópia no gerenciador de senhas.

### 12. Cadastrar os segredos no GitHub

**Por quê:** o workflow usa esses valores para entrar na VPS e configurá-la. Faça isso antes do push.

Crie em **Settings → Secrets and variables → Actions**, na aba **Repository**:

| Tipo | Nome | Valor |
|---|---|---|
| Secret | `SSH_USER` | `deploy` |
| Secret | `SSH_PRIVATE_KEY` | Conteúdo de `~/.ssh/nway_deploy`, a chave **privada** |
| Secret | `ENV_PRODUCTION` | Conteúdo inteiro de `deploy/.env.production` |
| Secret | `SUPABASE_CA_CERT` | Conteúdo do certificado do passo 5 |
| Variable | `API_DOMAIN` | `api.usenway.com` |

Com o [GitHub CLI](https://cli.github.com/), depois de rodar `gh auth login`:

```bash
gh secret set SSH_USER --body "deploy"
gh secret set SSH_PRIVATE_KEY < ~/.ssh/nway_deploy
gh secret set ENV_PRODUCTION < deploy/.env.production
gh secret set SUPABASE_CA_CERT < CAMINHO_DO_CERTIFICADO
gh variable set API_DOMAIN --body "api.usenway.com"
```

`SSH_HOST` e `SSH_KNOWN_HOSTS` dependem do IP da VPS e ficam para o passo 19.

**A Parte A termina aqui.**

---

## Parte B: subir a API na VPS

Nesta parte, a imagem é gerada na sua máquina e enviada por SSH. Assim, você valida o servidor antes de publicar qualquer coisa no GitHub.

### 13. Conferir a VPS e prepará-la

**Por quê:** o script instala o Docker, cria o usuário `deploy`, fecha o firewall deixando só a SSH, desliga o login por senha, cria 2 GB de swap e ativa o fail2ban e as atualizações de segurança.

Requisitos:

- **Ubuntu 24.04:** o script só aceita Ubuntu.
- **Pelo menos 1 GB de RAM:** a stack funciona nesse limite, com a swap ajudando em picos. Veja [Sobre a memória](#sobre-a-memória).
- **Pelo menos 10 GB livres em disco (estimativa):** as imagens ocupam cerca de 1,3 GB, e a swap, 2 GB.

Aqui a senha de root será pedida nos dois comandos:

```bash
scp deploy/scripts/setup-server.sh root@IP_DA_VPS:/tmp/
ssh root@IP_DA_VPS "bash /tmp/setup-server.sh '$(cat ~/.ssh/id_ed25519.pub)' '$(cat ~/.ssh/nway_deploy.pub)'"
```

Leia os avisos no final da execução.

**Antes de fechar o terminal, teste em outro:**

```bash
ssh deploy@IP_DA_VPS docker ps
```

**Como confirmar:** aparece o cabeçalho da lista de containers, vazia. Se der erro, não feche a sessão atual e investigue, porque o login por senha já estará desligado.

A partir daqui, a senha de root não é mais usada.

### 14. Liberar a VPS no Atlas

**Por quê:** o Atlas só aceita conexões de IPs autorizados.

Em **Network Access**, adicione o IP da VPS. Evite liberar `0.0.0.0/0`, que aceita qualquer origem.

### 15. Enviar os arquivos

**Por quê:** o servidor precisa do compose, dos scripts, da configuração e do certificado do banco. O SQL gerado fica de fora porque contém senhas e não é usado lá.

```bash
tar -C deploy --exclude=.env.production --exclude=setup.generated.sql -czf - . \
  | ssh deploy@IP_DA_VPS "tar -xzf - -C /opt/nway"
ssh deploy@IP_DA_VPS "umask 077 && cat > /opt/nway/.env.production" < deploy/.env.production
ssh deploy@IP_DA_VPS "mkdir -p /opt/nway/certs && cat > /opt/nway/certs/supabase-ca.crt && chmod 644 /opt/nway/certs/supabase-ca.crt" < CAMINHO_DO_CERTIFICADO
```

**Como confirmar:** `ssh deploy@IP_DA_VPS "ls -a /opt/nway"` lista `docker-compose.prod.yaml`, `.env.production` e as pastas `certs`, `nginx`, `keycloak` e `scripts`.

### 16. Gerar e enviar a imagem da API

**Por quê:** normalmente quem faz isso é o CI, mas ele só roda depois do push. O `deploy.sh` não baixa a imagem se ela já estiver no servidor.

```bash
docker build -f deploy/api/Dockerfile -t ghcr.io/natanteixeiravieira/nway-api:manual-1 .
docker save ghcr.io/natanteixeiravieira/nway-api:manual-1 | gzip | ssh deploy@IP_DA_VPS "gunzip | docker load"
```

**Como confirmar:** o último comando termina com `Loaded image: ghcr.io/natanteixeiravieira/nway-api:manual-1`.

### 17. Rodar o deploy

**Por quê:** nesta ordem, o script sobe o Keycloak, importa os realms, sincroniza as chaves públicas, roda as migrations e inicia a API, o nginx e o túnel.

```bash
ssh deploy@IP_DA_VPS "API_IMAGE=ghcr.io/natanteixeiravieira/nway-api API_IMAGE_TAG=manual-1 /opt/nway/scripts/deploy.sh"
```

A primeira execução é a mais lenta, porque o Keycloak cria o schema dele pela rede em uma VPS pequena. O script espera até 10 minutos por ele.

**Como confirmar:** a saída termina com `==> Deployed ghcr.io/natanteixeiravieira/nway-api:manual-1`.

O comando pode ser repetido com segurança. Se falhar, veja os logs:

```bash
ssh deploy@IP_DA_VPS "docker logs --tail 80 nway-keycloak-1"
ssh deploy@IP_DA_VPS "docker logs --tail 80 nway-api-1"
```

O atalho `./scripts/dc.sh` só funciona depois do primeiro deploy concluído. Consulte os [problemas comuns](./DEPLOY.md#problemas-comuns).

### 18. Testar

**Por quê:** valida cada trecho do caminho, do servidor até a internet.

Pelo nginx, dentro do servidor:

```bash
ssh deploy@IP_DA_VPS 'cd /opt/nway && ./scripts/dc.sh exec -T nginx wget -qO- --header "Host: api.usenway.com" http://127.0.0.1/api/health'
```

Pela internet:

```bash
curl https://api.usenway.com/api/health
```

Os dois precisam responder `{"status":"ok"}`.

Os dois comandos abaixo **não podem responder**, o que mostra que o servidor só é acessível pelo túnel:

```bash
curl -m 5 http://IP_DA_VPS
curl -m 5 http://IP_DA_VPS:3333
```

Por fim, confira a memória:

```bash
ssh deploy@IP_DA_VPS "free -m && docker stats --no-stream"
```

**A API está no ar.**

---

## Parte C: ligar o deploy automático

### 19. Cadastrar os segredos que faltam

**Por quê:** agora o IP é conhecido. O `SSH_KNOWN_HOSTS` permite que o CI confirme que está falando com o servidor certo.

```bash
gh secret set SSH_HOST --body "IP_DA_VPS"
ssh-keyscan IP_DA_VPS | gh secret set SSH_KNOWN_HOSTS
```

Sem o GitHub CLI, cadastre pelo site. O valor de `SSH_KNOWN_HOSTS` é a saída de `ssh-keyscan IP_DA_VPS`.

### 20. Fazer o commit e o push

**Por quê:** a partir daqui, cada push na `main` roda build e testes, publica a imagem e faz o deploy, sem nenhuma etapa manual.

1. Rode `git status` e confira que `deploy/.env.production` e `deploy/supabase/setup.generated.sql` **não aparecem**.
2. Faça o commit com as mudanças em `src/`, `deploy/`, `.github/`, `.dockerignore`, `.env.example`, `.gitignore`, `README.md`, `DEPLOY.md` e `FIRST-DEPLOY.md`.
3. Envie:

```bash
git push origin main
```

**Como confirmar:** na aba **Actions**, os jobs `ci`, `build` e `deploy` terminam com sucesso. Este é o primeiro teste real do workflow, então ajustes podem ser necessários. Se ele falhar, a versão da Parte B continua no ar, a menos que o erro aconteça durante a troca da API. Nesse caso, o script volta sozinho para a versão anterior.

### 21. Confirmar a versão nova

**Por quê:** garante que o servidor está na imagem publicada pelo CI, não mais na manual.

```bash
ssh deploy@IP_DA_VPS "cat /opt/nway/.env.image"
curl https://api.usenway.com/api/health
```

`API_IMAGE_TAG` precisa mostrar o SHA do commit, e a API precisa responder `{"status":"ok"}`.

---

## Parte D: frontend e validação final

### 22. Publicar o frontend

**Por quê:** a API só aceita requisições de navegador vindas de `portal.usenway.com`, e os cookies de login dependem desse domínio. Os testes do passo 23 precisam dele.

O frontend tem deploy separado, no repositório `nway`. Configure:

| Variável | Valor |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.usenway.com/api` |
| `NEXT_PUBLIC_STORAGE_BASE_URL` | `https://PROJECT_REF.supabase.co/storage/v1/object/public` |
| `NEXT_PUBLIC_STRIPE_PUB_KEY` | Chave publicável do Stripe (`pk_live_…`) |
| `NEXT_PUBLIC_GRAPESJS_LICENSE_KEY` | Licença do GrapesJS Studio. Sem ela, o editor de páginas não funciona em domínio real |

Como essas variáveis são públicas, não coloque segredos nelas.

### 23. Validar o sistema completo

**Por quê:** estes fluxos só podem ser confirmados com todos os serviços reais funcionando.

- [ ] `curl https://api.usenway.com/api/health` responde `{"status":"ok"}`.
- [ ] `curl -m 5 http://IP_DA_VPS:3333` e `curl -m 5 http://IP_DA_VPS` **não** respondem.
- [ ] No servidor, `docker ps` não mostra nenhum `0.0.0.0:` na coluna de portas.
- [ ] O login no portal funciona e a sessão continua depois de recarregar a página.
- [ ] Os pedidos em tempo real conectam no painel do estabelecimento (Socket.IO).
- [ ] Um cadastro envia o e-mail de verificação.
- [ ] Uma página personalizada salva e carrega, o que confirma o Atlas.
- [ ] O upload de uma imagem de produto funciona, o que confirma o Storage do Supabase.
- [ ] O checkout do Stripe conclui e o webhook aparece como entregue no painel do Stripe.
- [ ] Ao voltar do checkout do Stripe, a sessão continua ativa. Os cookies usam `SameSite=Strict`, então a pessoa pode parecer deslogada até a próxima navegação interna.

---

## Sobre a memória

Uma VPS de 1 GB fica no limite. Em um teste local com a stack final, sem tráfego real:

| Componente | Memória |
|---|---|
| Keycloak | ~580 MB (limite de 640 MB) |
| API | ~95 MB (limite de 384 MB) |
| nginx | ~12 MB |
| `cloudflared` (estimativa) | 30–50 MB |
| Sistema e Docker (estimativa) | 200–250 MB |
| **Total estimado** | **~915–985 MB** |

- **O que esperar:** a swap vai entrar em uso, e o sistema pode ficar lento em alguns momentos, principalmente o login. Isso atende demonstrações e pouco tráfego.
- **Quando se preocupar:** containers reiniciando ou mensagens de falta de memória em `dmesg | grep -i oom`. Se isso se repetir, a solução mais simples é aumentar a RAM.
