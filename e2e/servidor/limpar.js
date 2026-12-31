import fs from 'node:fs';
import path from 'node:path';
import { PASTA_API } from '../ambiente.js';
import { PREFIXO_ANEXO } from '../apoio/anexos.js';
import { apagarBanco } from './bancoDeTeste.js';

const ANEXO_DE_TESTE = new RegExp(`^\\d+-[0-9a-f]+-${PREFIXO_ANEXO}`);

const apagarAnexosDeTeste = () => {
  const pasta = path.join(PASTA_API, 'uploads');
  if (!fs.existsSync(pasta)) return;
  fs.readdirSync(pasta)
    .filter((nome) => ANEXO_DE_TESTE.test(nome))
    .forEach((nome) => fs.unlinkSync(path.join(pasta, nome)));
};

export default async () => {
  apagarAnexosDeTeste();
  await apagarBanco();
};
