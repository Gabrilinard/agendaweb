import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARQUIVO_EMAILS, BANCO, JWT_SECRET, PASTA_API, PASTA_TMP, PORTA_API, URL_SITE, credenciaisDoBanco,
} from '../ambiente.js';
import { recriarBanco } from './bancoDeTeste.js';

const { PATH, Path, SystemRoot, TEMP, TMP } = process.env;
const banco = credenciaisDoBanco();

// Só estas variáveis chegam à API. As chaves reais do .env (Resend, S3) ficam de fora.
const env = {
  PATH: PATH || Path,
  SystemRoot, TEMP, TMP,
  NODE_ENV: 'production',
  PORT: PORTA_API,
  JWT_SECRET,
  CORS_ORIGINS: URL_SITE,
  APP_URL: URL_SITE,
  RESEND_API_KEY: 'chave-de-teste',
  EMAIL_FROM: 'Testes <testes@exemplo.test>',
  DEV_EMAIL: 'testes@exemplo.test',
  DB_HOST: banco.host,
  DB_PORT: banco.port,
  DB_USER: banco.user,
  DB_PASSWORD: banco.password,
  DB_NAME: BANCO,
  E2E_ARQUIVO_EMAILS: ARQUIVO_EMAILS,
};

fs.mkdirSync(PASTA_TMP, { recursive: true });
fs.writeFileSync(ARQUIVO_EMAILS, '');
await recriarBanco();

const guardarEmails = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guardarEmails.cjs');
// A pasta de trabalho não é a da API para que ela não leia o .env de lá.
const api = spawn(process.execPath, ['--require', guardarEmails, path.join(PASTA_API, 'index.js')], {
  cwd: PASTA_TMP,
  env: Object.fromEntries(Object.entries(env).filter(([, valor]) => valor !== undefined)),
  stdio: 'inherit',
});

api.on('exit', (codigo) => process.exit(codigo ?? 1));
for (const sinal of ['SIGINT', 'SIGTERM']) process.on(sinal, () => api.kill());
