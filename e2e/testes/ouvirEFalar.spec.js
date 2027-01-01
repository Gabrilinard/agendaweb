import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe } from '../apoio/telasDoPaciente.js';
import { imitarDitado, imitarLeitura } from '../apoio/voz.js';

const DO_APARELHO = { name: 'Maria', lang: 'pt-BR', localService: true };
const DE_FORA = { name: 'Nuvem', lang: 'pt-BR', localService: false };
const DITAR = /^Falar em vez de digitar/;

const abrirPedidoDeUrgencia = async ({ cenario, entrarComo }, preparar) => {
  const pagina = await entrarComo(await cenario.criarPaciente());
  await preparar(pagina);
  await pagina.reload();
  await abrirAgendaDe(pagina, await cenario.criarProfissional());
  await pagina.getByRole('button', { name: '⚡ Não pode esperar?' }).click();
  return pagina;
};

test('lê a página em voz alta com a voz do aparelho e nunca lê a senha', async ({ page }) => {
  await imitarLeitura(page, [DE_FORA, DO_APARELHO]);
  await page.goto('/entrar');
  await page.getByPlaceholder('Email').fill('ana@exemplo.test');
  await page.getByPlaceholder('Senha').fill('MinhaSenha1');
  await page.getByRole('button', { name: 'Ouvir esta página' }).click();
  await expect(page.getByRole('button', { name: 'Parar leitura' })).toBeVisible();

  const faladas = await page.evaluate(() => window.faladas);
  expect(faladas.map(({ texto }) => texto)).toEqual(['Entrar', 'ana@exemplo.test', 'Esqueceu a senha?', 'Entrar', 'Não tem uma conta? Registrar-se']);
  expect(new Set(faladas.map(({ voz }) => voz))).toEqual(new Set(['Maria']));
});

test('sem voz no aparelho, o botão de ouvir não aparece', async ({ page }) => {
  await imitarLeitura(page, [DE_FORA]);
  await page.goto('/entrar');
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ouvir esta página' })).toHaveCount(0);
});

test('com a janela de urgência aberta, lê só a janela', async ({ cenario, entrarComo }) => {
  const pagina = await abrirPedidoDeUrgencia({ cenario, entrarComo }, (p) => imitarLeitura(p, [DO_APARELHO]));
  await pagina.getByRole('dialog', { name: 'Consulta urgente' }).getByRole('button', { name: 'Ouvir esta página' }).click();
  const textos = await pagina.evaluate(() => window.faladas.map(({ texto }) => texto));
  expect(textos).toContain('Você tem algum destes sintomas agora?');
  expect(textos).not.toContain('Agendar consulta');
});

test('a fala vira texto no aparelho e soma ao que já estava escrito', async ({ cenario, entrarComo }) => {
  const pagina = await abrirPedidoDeUrgencia({ cenario, entrarComo }, (p) => imitarDitado(p, { situacao: 'downloadable', fala: 'e está inchado' }));
  await pagina.getByRole('button', { name: 'Não tenho nenhum destes sintomas' }).click();
  const descricao = pagina.getByLabel('O que você está sentindo?');
  await descricao.fill('Torci o pé');
  await pagina.getByRole('button', { name: DITAR }).click();
  await expect(descricao).toHaveValue('Torci o pé e está inchado');
  await pagina.getByRole('button', { name: /^Parar de falar/ }).click();
  await expect(pagina.getByRole('button', { name: DITAR })).toBeVisible();
  expect(await pagina.evaluate(() => window.ditados)).toEqual([{ lang: 'pt-BR', processLocally: true }]);
});

test('avisa quando a fala não foi entendida', async ({ cenario, entrarComo }) => {
  const pagina = await abrirPedidoDeUrgencia({ cenario, entrarComo }, (p) => imitarDitado(p, { situacao: 'available', fala: '' }));
  await pagina.getByRole('button', { name: 'Não tenho nenhum destes sintomas' }).click();
  await pagina.getByRole('button', { name: DITAR }).click();
  await pagina.getByRole('button', { name: /^Parar de falar/ }).click();
  await expect(pagina.getByText(/^Não conseguimos entender a fala/)).toBeVisible();
});

test('se o áudio precisaria sair do aparelho, o botão de falar não aparece', async ({ cenario, entrarComo }) => {
  const pagina = await abrirPedidoDeUrgencia({ cenario, entrarComo }, (p) => imitarDitado(p, { situacao: 'unavailable' }));
  await pagina.getByRole('button', { name: 'Não tenho nenhum destes sintomas' }).click();
  await expect(pagina.getByLabel('O que você está sentindo?')).toBeVisible();
  await expect(pagina.getByRole('button', { name: DITAR })).toHaveCount(0);
});
