import { test as base } from '@playwright/test';
import { URL_SITE } from '../ambiente.js';
import { conectar, criarCenario } from './cenario.js';

export { expect } from '@playwright/test';

const CAMPOS_DO_LOGIN = ['id', 'nome', 'sobrenome', 'email', 'telefone', 'genero', 'tipoUsuario', 'tipoProfissional', 'aceitandoConsultas', 'administrador'];

const sessaoDe = (usuario) => {
  const user = Object.fromEntries(CAMPOS_DO_LOGIN.map((campo) => [campo, usuario[campo] ?? null]));
  const itens = { user: JSON.stringify(user), token: usuario.token, viewMode: usuario.tipoUsuario };
  return {
    cookies: [],
    origins: [{ origin: URL_SITE, localStorage: Object.entries(itens).map(([name, value]) => ({ name, value })) }],
  };
};

const ENDERECO_EXTERNO = /^https?:\/\/(?!localhost[:/])/;

// Fontes e mapas de fora não mudam o resultado e deixariam os testes dependentes da internet.
const bloquearSitesExternos = (contexto) => contexto.route(ENDERECO_EXTERNO, (rota) => rota.abort());

export const test = base.extend({
  context: async ({ context }, usar) => {
    await bloquearSitesExternos(context);
    await usar(context);
  },

  cenario: [async ({}, usar) => { // eslint-disable-line no-empty-pattern
    const banco = conectar();
    await usar(criarCenario(banco));
    await banco.end();
  }, { scope: 'worker' }],

  // Abre o site já com a pessoa logada. A tela de login tem o próprio teste e um limite
  // de 10 tentativas a cada 15 minutos, então os outros testes não passam por ela.
  entrarComo: async ({ browser }, usar) => {
    const contextos = [];
    await usar(async (usuario, opcoes = {}) => {
      const contexto = await browser.newContext({ storageState: sessaoDe(usuario), ...opcoes });
      contextos.push(contexto);
      await bloquearSitesExternos(contexto);
      const pagina = await contexto.newPage();
      await pagina.goto(usuario.tipoUsuario === 'profissional' ? '/AdminDashboard' : '/');
      return pagina;
    });
    await Promise.all(contextos.map((contexto) => contexto.close()));
  },
});
