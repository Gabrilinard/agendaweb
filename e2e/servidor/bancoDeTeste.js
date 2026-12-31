import { BANCO, credenciaisDoBanco, pacoteDaApi } from '../ambiente.js';

const SERVIDORES_LOCAIS = ['localhost', '127.0.0.1', '::1'];

const executar = async (...comandos) => {
  const credenciais = credenciaisDoBanco();
  if (!SERVIDORES_LOCAIS.includes(credenciais.host)) {
    throw new Error(`Os testes só usam MySQL local, mas DB_HOST aponta para outro servidor (${credenciais.host}).`);
  }
  const conexao = await pacoteDaApi('mysql2/promise').createConnection(credenciais);
  try {
    for (const comando of comandos) await conexao.query(comando);
  } finally {
    await conexao.end();
  }
};

export const recriarBanco = () => executar(
  `DROP DATABASE IF EXISTS \`${BANCO}\``,
  `CREATE DATABASE \`${BANCO}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
);

export const apagarBanco = () => executar(`DROP DATABASE IF EXISTS \`${BANCO}\``);
