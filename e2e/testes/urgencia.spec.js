import { SINTOMAS_ALERTA, RISCO_DE_SE_MACHUCAR } from '../../src/utils/sintomasAlerta.js';
import { daquiA, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel } from '../apoio/telasDoProfissional.js';

const DESCRICAO = 'Torci o tornozelo e dói ao pisar';
const CELULAR = { viewport: { width: 390, height: 844 } };

const abrirUrgencia = async (pagina, profissional) => {
  await abrirAgendaDe(pagina, profissional);
  await pagina.getByRole('button', { name: '⚡ Não pode esperar?' }).click();
};

const criarUrgencia = (cenario, paciente, profissional, dados) => cenario.criarConsulta(paciente, profissional, {
  dia: daquiA(0), horario: '23:59', is_urgente: 1, descricao_urgencia: DESCRICAO, modalidade_urgencia: 'paciente_escolhe', ...dados,
});

test('qualquer sintoma grave bloqueia o pedido e manda ligar', async ({ cenario, entrarComo }) => {
  const ana = await cenario.criarPaciente();
  const pagina = await entrarComo(ana);
  await abrirUrgencia(pagina, await cenario.criarProfissional());

  for (const { id, texto } of SINTOMAS_ALERTA) {
    await pagina.getByRole('button', { name: texto, exact: true }).click();
    await expect(pagina.getByRole('link', { name: 'Ligar 192 (SAMU)' })).toHaveAttribute('href', 'tel:192');
    await expect(pagina.getByRole('link', { name: 'Ligar 188 (CVV)' })).toHaveCount(id === RISCO_DE_SE_MACHUCAR ? 1 : 0);
    await expect(pagina.getByRole('button', { name: '⚡ Enviar urgência' })).toHaveCount(0);
    await pagina.getByRole('button', { name: 'Marquei errado, voltar à lista' }).click();
  }
  expect(await cenario.consultar('SELECT id FROM reservas WHERE usuario_id = ?', [ana.id])).toEqual([]);
});

test('sem sintomas graves a urgência chega ao profissional, que aceita', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const pagina = await entrarComo(ana);
  await abrirUrgencia(pagina, paula);
  await pagina.getByRole('button', { name: 'Não tenho nenhum destes sintomas' }).click();
  const formulario = pagina.locator('form');
  await formulario.getByText(/^Online/).click();
  await formulario.getByText('Eu escolho o dia').click();
  await formulario.locator('input[type=date]').fill(paraISO(daquiA(0)));
  await formulario.locator('input[type=time]').fill('23:59');
  await formulario.locator('textarea').fill(DESCRICAO);
  await formulario.getByRole('button', { name: '⚡ Enviar urgência' }).click();
  await expect(pagina).toHaveURL(/minhas-consultas/);
  await expect(pagina.getByText('⚡ Urgente')).toBeVisible();

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Urgências');
  await expect(painel.getByText('O paciente disse que não tem nenhum dos sintomas da lista')).toBeVisible();
  await painel.getByRole('button', { name: 'Aceitar urgência' }).click();
  await expect(painel.getByText('Urgência aceita e convertida em consulta confirmada!')).toBeVisible();
  await painel.getByRole('button', { name: /^Confirmadas/ }).click();
  await expect(painel.getByRole('heading', { name: ana.nomeCompleto })).toBeVisible();
});

test('profissional propõe horário para a urgência e o paciente confirma', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const id = await criarUrgencia(cenario, ana, paula, { modalidade_urgencia: 'profissional_escolhe' });

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Urgências');
  await expect(painel.getByRole('button', { name: 'Aceitar urgência' })).toHaveCount(0);
  await painel.getByRole('button', { name: 'Amanhã 09:00' }).click();
  await painel.getByRole('button', { name: 'Propor ao paciente' }).click();
  await expect(painel.getByText('Horário proposto enviado ao paciente!')).toBeVisible();

  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await expect(pagina.getByText('Novo horário confirmado!')).toBeVisible();
  const [urgencia] = await cenario.consultar('SELECT dia, horario, status FROM reservas WHERE id = ?', [id]);
  expect(urgencia).toEqual({ dia: paraISO(daquiA(1)), horario: '09:00', status: 'confirmado' });
});

test('paciente nunca vê botões para aceitar a própria urgência', async ({ cenario, entrarComo }) => {
  const ana = await cenario.criarPaciente();
  await criarUrgencia(cenario, ana, await cenario.criarProfissional());
  const acoesDoProfissional = (pagina) => pagina.getByRole('button', { name: /Aceitar|Negar|Propor|Ajustar/ });

  const pagina = await entrarComo(ana, CELULAR);
  await pagina.locator('header button').last().click();
  await pagina.getByRole('button', { name: 'Consulta Urgente' }).click();
  await expect(pagina.getByRole('heading', { name: 'Profissionais disponíveis' })).toBeVisible();

  await pagina.goto('/urgencia');
  await expect(pagina).not.toHaveURL(/\/urgencia/);
  await expect(acoesDoProfissional(pagina)).toHaveCount(0);
});
