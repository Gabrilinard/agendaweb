import fs from 'node:fs';
import { expect } from '@playwright/test';
import { ARQUIVO_EMAILS } from '../ambiente.js';

const emailsPara = (endereco) => fs.readFileSync(ARQUIVO_EMAILS, 'utf8')
  .split('\n').filter(Boolean).map((linha) => JSON.parse(linha))
  .filter(({ para }) => para.includes(endereco));

export const esperarEmail = async ({ email }, assunto) => {
  await expect.poll(() => emailsPara(email).map((enviado) => enviado.assunto).join(' | ')).toMatch(assunto);
  return emailsPara(email).find((enviado) => assunto.test(enviado.assunto));
};
