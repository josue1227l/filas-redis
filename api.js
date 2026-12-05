import express from 'express';
import { conectarRedis } from './redis.js';
import { FilaRedis } from './fila-redis.js';

const client = await conectarRedis();
const fila = new FilaRedis(client, 'fila:emails');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    projeto: 'Fila de e-mails com Redis',
    rotas: {
      enviar: 'POST /emails',
      status: 'GET /status',
    },
  });
});

app.post('/emails', async (req, res) => {
  try {
    const { para, assunto } = req.body ?? {};

    if (
      typeof para !== 'string' ||
      typeof assunto !== 'string' ||
      !para.trim() ||
      !assunto.trim()
    ) {
      return res.status(400).json({
        erro: 'Informe "para" e "assunto".',
      });
    }

    const id = await fila.enfileirar({
      para: para.trim(),
      assunto: assunto.trim(),
    });

    return res.status(202).json({
      id,
      status: 'enfileirado',
    });
  } catch (erro) {
    console.error('Erro ao enfileirar:', erro);
    return res.status(500).json({ erro: 'Não foi possível enfileirar.' });
  }
});

app.get('/status', async (req, res) => {
  try {
    return res.json(await fila.tamanho());
  } catch (erro) {
    console.error('Erro ao consultar status:', erro);
    return res.status(500).json({ erro: 'Não foi possível consultar a fila.' });
  }
});

const servidor = app.listen(3000, () => {
  console.log('API em http://localhost:3000');
});

async function encerrar() {
  console.log('\nEncerrando API...');
  servidor.close();
  await client.close();
  process.exit(0);
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
