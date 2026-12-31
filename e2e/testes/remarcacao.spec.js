import { daquiA, paraISO } from '../apoio/datas.js';
import { esperarEmail } from '../apoio/emails.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirMinhasConsultas, escolherDia } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel, buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const prepararConsulta = async (cenario, dados) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const id = await cenario.criarConsulta(ana, paula, { dia: daquiA(5), status: 'confirmado', ...dados });
  const situacao = async () => (await cenario.consultar('SELECT dia, horario, status FROM reservas WHERE id = ?', [id]))[0];
  return { paula, ana, situacao };
};

const prepararProposta = (cenario) => prepararConsulta(cenario, { dia: daquiA(7), horario: '14:00', status: 'aguardando_confirmacao_paciente' });

test('paciente troca o dia, e o horário antigo vira vaga', async ({ cenario, entrarComo }) => {
  const { paula, ana, situacao } = await prepararConsulta(cenario);
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Editar' }).click();
  await pagina.locator('.react-datepicker__input-container input').click();
  await escolherDia(pagina, daquiA(8));
  await pagina.locator('select').selectOption('15:00');
  await pagina.getByRole('button', { name: 'Salvar alteração' }).click();

  await expect(pagina.getByText('Edição enviada! Aguardando confirmação.')).toBeVisible();
  await expect(pagina.getByText('Aguardando confirmação', { exact: true })).toBeVisible();
  expect(await situacao()).toEqual({ dia: paraISO(daquiA(8)), horario: '15:00', status: 'pendente' });

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Vagas');
  await expect(painel.getByText('Liberado por:')).toContainText(ana.nomeCompleto);
});

test('profissional sugere outro horário', async ({ cenario, entrarComo }) => {
  const { paula, ana, situacao } = await prepararConsulta(cenario, { status: 'pendente' });
  const painel = await entrarComo(paula);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Editar', exact: true }).click();
  await escolherDia(painel, daquiA(7));
  await painel.getByPlaceholder('HH:MM').fill('14:00');
  await painel.getByRole('button', { name: 'Sugerir horário' }).click();

  await expect(painel.getByText('Horário sugerido ao paciente.')).toBeVisible();
  expect(await situacao()).toEqual({ dia: paraISO(daquiA(7)), horario: '14:00', status: 'aguardando_confirmacao_paciente' });
  await esperarEmail(ana, /horário|remarca/i);
});

test('paciente aceita o horário sugerido', async ({ cenario, entrarComo }) => {
  const { ana, situacao } = await prepararProposta(cenario);
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await expect(pagina.getByText('Novo horário confirmado!')).toBeVisible();
  expect(await situacao()).toEqual({ dia: paraISO(daquiA(7)), horario: '14:00', status: 'confirmado' });
});

test('paciente recusa o horário sugerido', async ({ cenario, entrarComo }) => {
  const { ana, situacao } = await prepararProposta(cenario);
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Recusar' }).click();
  await expect(pagina.getByText('Remarcação recusada.')).toBeVisible();
  expect((await situacao()).status).not.toBe('confirmado');
});
