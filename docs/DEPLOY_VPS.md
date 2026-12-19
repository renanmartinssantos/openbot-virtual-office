# Office na VPS (Coolify) com sync do notebook

O OpenBot roda no notebook (Windows) e grava o `openbot.db` lá. O Office na VPS **não** acessa esse
arquivo. Um agente de sync no notebook lê o banco localmente (só leitura, o mesmo código de
`/api/agents`) e envia o snapshot por HTTPS para a VPS a cada 3 s. Se o notebook dormir ou desligar,
o Office continua no ar mostrando o último estado com o selo vermelho **Offline · HH:MM**.

```text
Notebook (Windows)                                 VPS (Coolify + Traefik)
OpenBot ─▶ openbot.db ─▶ npm run sync ── HTTPS ──▶ POST /api/sync (token)
                         (só leitura)              Office em OFFICE_MODE=relay
                                                   └─▶ https://openbotoffice.arvanalabs.io (login)
```

- Nenhuma porta aberta no notebook: só tráfego de saída.
- O banco (~450 MB) nunca sai do notebook; viaja só o roster (~5 KB), o nome do perfil e o avatar
  (quando muda).
- `/api/sync` só existe com `OFFICE_MODE=relay`. Instalações locais continuam sem rota de escrita.

## 1. Gerar os segredos

Em qualquer máquina com Node:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Guarde o valor: é o `OFFICE_SYNC_TOKEN`, igual na VPS e no notebook. Escolha também um usuário e uma
senha para o login do site (`OFFICE_BASIC_AUTH=usuario:senha`).

## 2. DNS

Crie um registro **A** `openbotoffice.arvanalabs.io` apontando para o IP da VPS da Hostinger. Se o
domínio estiver na Cloudflare, deixe o proxy (nuvem laranja) **desligado** até o Coolify emitir o
certificado. Depois pode ligar, com SSL em modo *Full (strict)*.

## 3. Coolify

1. **+ New Resource → Private Repository (with GitHub App)** → `renanmartinssantos/openbot-office`,
   branch `main`. O repositório é privado, então o Coolify precisa de acesso: em
   **Sources → + Add → GitHub App**, crie o app do Coolify e instale só nesse repositório. (Alternativa:
   **Private Repository (with Deploy Key)**, colando a chave pública que o Coolify gera em
   *GitHub → repo → Settings → Deploy keys*, só leitura.)
2. **Build Pack: Dockerfile** (usa o `Dockerfile` da raiz).
3. **Domains:** `https://openbotoffice.arvanalabs.io`. O Traefik do Coolify cuida do HTTPS.
4. **Ports Exposes:** `3000`.
5. **Environment Variables:**

   | Variável | Valor |
   |---|---|
   | `OFFICE_MODE` | `relay` |
   | `OFFICE_SYNC_TOKEN` | o token do passo 1 (marque como secret) |
   | `OFFICE_BASIC_AUTH` | `usuario:senha` (marque como secret) |
   | `ALLOWED_HOSTS` | `openbotoffice.arvanalabs.io` |
   | `OFFICE_SNAPSHOT_FILE` | `/data/snapshot.json` |

6. **Persistent Storage:** volume com destino `/data` (assim um redeploy não apaga o último snapshot).
7. **Health check:** caminho `/healthz`, porta `3000` (fica fora do login).
8. **Deploy.**

Teste, ainda sem o sync rodando:

```bash
curl -s https://openbotoffice.arvanalabs.io/healthz                       # {"ok":true}
curl -s -o /dev/null -w '%{http_code}\n' https://openbotoffice.arvanalabs.io/  # 401 (pede login)
```

No navegador, depois do login, o selo fica **Connecting** e cai para **Mock** até o primeiro sync.

> Alternativa: Build Pack **Docker Compose** com `docker-compose.vps.yml`, que já traz `OFFICE_MODE`,
> o volume `/data` e o `OFFICE_SNAPSHOT_FILE`. As outras variáveis entram no painel do Coolify.

## 4. Notebook (Windows)

> **Rode no Windows, não no WSL.** Pelo WSL o banco aparece em `/mnt/c/...`, e o SQLite não consegue
> ler um banco em modo WAL por esse caminho (`disk I/O error`). Use o PowerShell com o Node para
> Windows, e uma pasta clonada pelo próprio Windows (o `node_modules` do WSL não serve no Windows).

Pré-requisitos: **Git** e **Node.js 22.18+** (o LTS 24 serve). O repositório é privado, então o
`git clone` pede login no GitHub (o Git for Windows abre o navegador na primeira vez).

```powershell
git clone https://github.com/renanmartinssantos/openbot-office.git C:\openbot-virtual-office
cd C:\openbot-virtual-office
npm install
copy .env.sync.example .env.sync
notepad .env.sync
```

Preencha:

```ini
OFFICE_SYNC_URL=https://openbotoffice.arvanalabs.io/api/sync
OFFICE_SYNC_TOKEN=<o mesmo token da VPS>
# Só se o banco não estiver em %APPDATA%\OpenBot\openbot.db:
OPENBOT_DB_PATH=
```

Rode uma vez na mão:

```powershell
npm run sync
```

A primeira linha mostra o caminho do banco que ele está lendo. Se aparecer `unable to open database
file`, ache o `openbot.db` (procure em `%APPDATA%` e `%LOCALAPPDATA%`) e coloque o caminho em
`OPENBOT_DB_PATH`. Com tudo certo, o selo no site muda para **Live**.

### Iniciar junto com o Windows

No PowerShell (ajuste o caminho se clonou em outro lugar):

```powershell
$dir = "C:\openbot-virtual-office"
$action = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -WindowStyle Hidden -Command `"Set-Location '$dir'; npm run sync *>> '$dir\sync.log'`""
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName "OpenBot Office Sync" -Action $action -Trigger $trigger -Settings $settings
Start-ScheduledTask -TaskName "OpenBot Office Sync"
```

Log em `C:\openbot-virtual-office\sync.log`. O agente se recupera sozinho quando a rede volta
(espera até 60 s entre tentativas). Para remover:
`Unregister-ScheduledTask -TaskName "OpenBot Office Sync"`.

## Referência

| Variável | Onde | Padrão | Função |
|---|---|---|---|
| `OFFICE_MODE` | VPS | vazio | `relay` = não abre SQLite, serve o snapshot recebido |
| `OFFICE_SYNC_TOKEN` | VPS e notebook | — | segredo compartilhado, ≥ 24 caracteres |
| `OFFICE_BASIC_AUTH` | VPS | vazio | `usuario:senha`; protege tudo menos `/healthz` e `/api/sync` |
| `OFFICE_SNAPSHOT_FILE` | VPS | vazio | guarda o último snapshot em disco |
| `ALLOWED_HOSTS` | VPS | loopback | o domínio público, senão a API responde 421 |
| `OFFICE_SYNC_URL` | notebook | — | `https://<domínio>/api/sync` (https obrigatório) |
| `OFFICE_SYNC_INTERVAL_MS` | notebook | `3000` | intervalo de leitura (mínimo 1000) |
| `OPENBOT_DB_PATH` | notebook | por SO | caminho do `openbot.db` |

| Sintoma | Causa |
|---|---|
| Selo **Offline · HH:MM** | a VPS não recebe sync há mais de 30 s: notebook dormindo, sem rede ou agente parado |
| Agente loga `disk I/O error` | está rodando no WSL lendo `/mnt/c/...`; rode pelo PowerShell (Node para Windows) |
| Agente loga `HTTP 401` | `OFFICE_SYNC_TOKEN` diferente nos dois lados |
| Agente loga `HTTP 421` | `ALLOWED_HOSTS` na VPS não tem o domínio |
| Agente loga `HTTP 404` | a VPS não está com `OFFICE_MODE=relay` |
| `/api/agents` → 503 | nenhum sync recebido desde o deploy |
