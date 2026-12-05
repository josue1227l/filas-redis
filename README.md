# Filas Redis — API e Workers

Projeto didático de produtor/consumidor usando Node.js, Express e Redis.

## Funcionalidades

- API HTTP para cadastrar tarefas de envio de e-mail.
- Redis List como fila.
- Dois ou mais workers consumindo tarefas.
- Recuperação de tarefas que ficaram na lista de processamento.
- Até 3 tentativas por tarefa.
- Fila de falhas (`fila:emails:falhas`).
- Envio de e-mail simulado; não envia mensagens reais.

## Requisitos

- Node.js 20 ou superior (recomendado Node.js 22).
- Redis em execução.
- npm.

## Instalação

```powershell
npm install
```

Configure `REDIS_URL` se o Redis não estiver em `localhost:6379`.

## Executar

Terminal 1 — API:

```powershell
npm run api
```

Terminal 2 — worker 1:

```powershell
npm run worker -- worker-1
```

Terminal 3 — worker 2:

```powershell
npm run worker -- worker-2
```

## Testar

No PowerShell, em outro terminal:

```powershell
$body = @{
  para = "ana@ifpb.edu.br"
  assunto = "Inscrição confirmada"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri http://localhost:3000/emails `
  -ContentType "application/json" -Body $body
```

Consultar o status:

```powershell
Invoke-RestMethod http://localhost:3000/status
```

Testar uma falha proposital:

```powershell
$body = @{
  para = "teste@invalido.com"
  assunto = "Teste de falha"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri http://localhost:3000/emails `
  -ContentType "application/json" -Body $body
```

A tarefa inválida falha três vezes e vai para `fila:emails:falhas`.

## Testar recuperação após queda

1. Deixe a API e `worker-1` funcionando.
2. Envie uma tarefa.
3. Feche o terminal do worker enquanto ele estiver processando.
4. Inicie novamente com o mesmo nome:

```powershell
npm run worker -- worker-1
```

O worker recupera tarefas que ficaram em `fila:emails:processando:worker-1`.

## Estrutura

```text
filas-redis/
├── api.js
├── fila-redis.js
├── redis.js
├── worker.js
├── package.json
├── .env.example
├── .gitignore
└── README.md
```
