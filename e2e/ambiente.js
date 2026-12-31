import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pastaE2E = path.dirname(fileURLToPath(import.meta.url));

export const PASTA_API = path.resolve(process.env.API_DIR || path.join(pastaE2E, '../../backend'));
export const PASTA_TMP = path.join(pastaE2E, '.tmp');
export const PASTA_SITE = path.join(PASTA_TMP, 'site');
export const ARQUIVO_EMAILS = path.join(PASTA_TMP, 'emails.jsonl');

export const PORTA_API = 3100;
export const PORTA_SITE = 5180;
export const URL_API = `http://localhost:${PORTA_API}`;
export const URL_SITE = `http://localhost:${PORTA_SITE}`;

// Nome fixo de propósito: este banco é apagado e recriado a cada execução.
export const BANCO = 'agende_aqui_e2e';
export const JWT_SECRET = 'segredo-usado-so-nos-testes-e2e';

// Usa os pacotes já instalados na API, para não repetir dependências no cliente.
export const pacoteDaApi = createRequire(path.join(PASTA_API, 'package.json'));

const lerEnvDaApi = () => {
  const arquivo = path.join(PASTA_API, '.env');
  return fs.existsSync(arquivo) ? pacoteDaApi('dotenv').parse(fs.readFileSync(arquivo)) : {};
};

export const credenciaisDoBanco = () => {
  const env = { ...lerEnvDaApi(), ...process.env };
  return {
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD || '',
  };
};
