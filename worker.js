import { conectarRedis } from './redis.js';
import { FilaRedis } from './fila-redis.js';

const workerId = process.argv[2] ?? 'worker-1';
const client = await conectarRedis();
const bloqueante = await client.duplicate().connect();
const fila = new FilaRedis(client, 'fila:emails', { maxTentativas: 3 });

async function enviarEmail({ para, assunto }) {
  console.log(`[${workerId}] processando: ${para}`);
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Falha proposital para testar as 3 tentativas e a fila de falhas.
  if (para.endsWith('@invalido.com')) {
    throw new Error('domínio inexistente');
  }

  console.log(`[${workerId}] e-mail "${assunto}" enviado para ${para}`);
}

let rodando = true;
let encerrando = false;

async function encerrar() {
  if (encerrando) return;
  encerrando = true;
  console.log(`[${workerId}] encerrando após a tarefa atual...`);
  rodando = false;
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);

try {
  const recuperadas = await fila.recuperar(workerId);

  if (recuperadas) {
    console.log(`[${workerId}] ${recuperadas} tarefa(s) recuperada(s).`);
  }

  console.log(`[${workerId}] aguardando tarefas...`);
  await fila.consumir(
    bloqueante,
    workerId,
    enviarEmail,
    () => rodando
  );
} finally {
  await bloqueante.close();
  await client.close();
  console.log(`[${workerId}] finalizado.`);
}
