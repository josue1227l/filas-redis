import 'dotenv/config';
import { createClient } from 'redis';

const redis = createClient({
  url: process.env.REDIS_URL
});

redis.on('error', (erro) => {
  console.error('Erro no Redis:', erro.message);
});

export async function conectarRedis() {
  if (!redis.isOpen) {
    await redis.connect();
    console.log('Conectado ao Redis!');
  }

  return redis;
}