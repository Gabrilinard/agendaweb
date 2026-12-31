// Carregado antes da API: guarda os e-mails em arquivo e impede qualquer envio real.
const fs = require('fs');

const respostaOk = { ok: true, status: 200, text: async () => '', json: async () => ({ id: 'teste' }) };

globalThis.fetch = async (url, { body } = {}) => {
  if (!String(url).startsWith('https://api.resend.com/')) throw new Error(`Acesso externo bloqueado nos testes: ${url}`);
  const { to, subject, html } = JSON.parse(body);
  fs.appendFileSync(process.env.E2E_ARQUIVO_EMAILS, `${JSON.stringify({ para: to, assunto: subject, html })}\n`);
  return respostaOk;
};
