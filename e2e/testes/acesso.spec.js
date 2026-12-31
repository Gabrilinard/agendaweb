import { SENHA } from '../apoio/cenario.js';
import { gerarCpf, sufixoUnico } from '../apoio/dadosFicticios.js';
import { expect, test } from '../apoio/fixtures.js';

const entrar = async (page, email, senha) => {
  await page.goto('/entrar');
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Senha').fill(senha);
  await page.getByRole('button', { name: 'Entrar', exact: true }).last().click();
};

test('paciente entra com e-mail e senha', async ({ page, cenario }) => {
  const ana = await cenario.criarPaciente();
  await entrar(page, ana.email, SENHA);
  await expect(page.getByText(ana.nomeCompleto)).toBeVisible();
});

test('senha errada não entra', async ({ page, cenario }) => {
  const ana = await cenario.criarPaciente();
  await entrar(page, ana.email, 'Errada999');
  await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();
});

test('profissional escolhe como entrar e chega ao painel', async ({ page, cenario }) => {
  const paula = await cenario.criarProfissional();
  await entrar(page, paula.email, SENHA);
  await page.getByText('Entrar como Profissional').click();
  await expect(page).toHaveURL(/AdminDashboard/);
  await expect(page.getByRole('button', { name: /^Solicitações/ })).toBeVisible();
});

test('paciente novo se cadastra e já entra', async ({ page }) => {
  const sobrenome = `Teste${sufixoUnico()}`;
  await page.goto('/registrar');
  await page.getByPlaceholder('Nome', { exact: true }).fill('Bruna');
  await page.getByPlaceholder('Sobrenome').fill(sobrenome);
  await page.getByPlaceholder('CPF').fill(gerarCpf());
  await page.getByPlaceholder('Telefone').fill('11900000000');
  await page.getByPlaceholder('Email').fill(`bruna.${sobrenome}@exemplo.test`.toLowerCase());
  await page.getByPlaceholder('Senha', { exact: true }).fill(SENHA);
  await page.getByPlaceholder('Confirmar Senha').fill(SENHA);
  await page.locator('form').getByRole('button', { name: /Registrar|Cadastrar|Criar/ }).click();
  await expect(page.getByText(`Bruna ${sobrenome}`)).toBeVisible();
});
