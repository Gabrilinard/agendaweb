import { daquiA } from '../apoio/datas.js';
import { esperarEmail } from '../apoio/emails.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirMinhasConsultas } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel, buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const prepararConsulta = async (cenario, dados) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  await cenario.criarConsulta(ana, paula, { dia: daquiA(5), ...dados });
  return { paula, ana };
};

test('consulta cancelada pelo paciente vai para a aba Canceladas', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararConsulta(cenario);
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await pagina.getByRole('button', { name: 'Sim, cancelar' }).click();
  await expect(pagina.getByText('Consulta cancelada.')).toBeVisible();
  await expect(pagina.getByText('Nenhuma consulta nesta categoria.')).toBeVisible();

  await pagina.getByRole('button', { name: /^Canceladas/ }).click();
  await expect(pagina.getByText(paula.nomeCompleto)).toBeVisible();
  await expect(pagina.getByText('Cancelada', { exact: true })).toBeVisible();
});

test('faltando menos de 48h o paciente não cancela nem edita, só libera', async ({ cenario, entrarComo }) => {
  const { ana } = await prepararConsulta(cenario, { dia: daquiA(1), status: 'confirmado' });
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await expect(pagina.getByRole('button', { name: 'Não posso, liberar horário' })).toBeVisible();
  await expect(pagina.getByRole('button', { name: 'Cancelar', exact: true })).toHaveCount(0);
  await expect(pagina.getByRole('button', { name: 'Editar' })).toHaveCount(0);
});

test('horário liberado pelo paciente aparece em Vagas', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararConsulta(cenario, { status: 'confirmado' });
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByText('Liberar horário', { exact: true }).click();
  await pagina.getByRole('button', { name: 'Sim, liberar' }).click();
  await expect(pagina.getByRole('heading', { name: 'Agendar consulta' })).toBeVisible();

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Vagas');
  await expect(painel.getByText('Liberado por:')).toContainText(ana.nomeCompleto);
});

test('profissional nega o pedido e o paciente é avisado', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararConsulta(cenario);
  const painel = await entrarComo(paula);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Negar', exact: true }).click();
  await painel.getByPlaceholder('Motivo da negação...').fill('Agenda cheia neste dia');
  await painel.getByRole('button', { name: 'Confirmar negação' }).click();
  await expect(painel.getByText('Consulta negada!')).toBeVisible();
  expect((await esperarEmail(ana, /negad|recusad|não/i)).html).toContain('Agenda cheia neste dia');
});

test('consulta cancelada pelo profissional aparece cancelada para o paciente', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararConsulta(cenario, { status: 'confirmado' });
  const painel = await entrarComo(paula);
  painel.on('dialog', (aviso) => aviso.accept());
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(painel.getByText('Consulta cancelada!')).toBeVisible();

  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina, 'Canceladas');
  await expect(pagina.getByText(paula.nomeCompleto)).toBeVisible();
});
