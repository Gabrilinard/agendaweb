import { daquiA } from '../apoio/datas.js';
import { esperarEmail } from '../apoio/emails.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirMinhasConsultas } from '../apoio/telasDoPaciente.js';
import { buscarNoHistorico } from '../apoio/telasDoProfissional.js';

const marcarFalta = async (linha, painel) => {
  await linha.getByRole('button', { name: 'Ausência' }).click();
  await painel.getByRole('button', { name: 'Confirmar ausência' }).click();
  await expect(painel.getByRole('button', { name: 'Confirmar ausência' })).toHaveCount(0);
};

test('profissional marca presença e depois corrige para falta', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  await cenario.criarConsulta(ana, paula, { dia: daquiA(-2), status: 'confirmado' });

  const painel = await entrarComo(paula);
  await buscarNoHistorico(painel, ana);
  await expect(painel.getByText('Falta marcar')).toBeVisible();
  await painel.getByRole('button', { name: 'Presença' }).click();
  await expect(painel.getByText('Atendido', { exact: true })).toBeVisible();

  await marcarFalta(painel, painel);
  await expect(painel.getByText('Ausente', { exact: true })).toBeVisible();
});

test('duas faltas em consultas com presença confirmada bloqueiam o paciente', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  for (const dias of [-2, -3]) {
    await cenario.criarConsulta(ana, paula, { dia: daquiA(dias), status: 'confirmado', presenca_confirmada: 1 });
  }

  const painel = await entrarComo(paula);
  await buscarNoHistorico(painel, ana);
  const faltas = painel.getByText('Ausente', { exact: true });
  await marcarFalta(painel.getByRole('button', { name: 'Ausência' }).first().locator('..'), painel);
  await expect(faltas).toHaveCount(1);
  await marcarFalta(painel.getByRole('button', { name: 'Ausência' }).last().locator('..'), painel);
  await expect(faltas).toHaveCount(2);
  await esperarEmail(ana, /bloque/i);

  const pagina = await entrarComo(ana);
  await pagina.getByRole('button', { name: 'Profissionais', exact: true }).first().click();
  await expect(pagina.getByRole('button', { name: 'Agendamento bloqueado' }).first()).toBeDisabled();
});

test('paciente confirma presença quando faltam menos de 48h', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  await cenario.criarConsulta(ana, paula, { dia: daquiA(1), status: 'confirmado' });

  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.setViewportSize({ width: 360, height: 740 });
  const confirmar = pagina.getByRole('button', { name: 'Confirmar presença' });
  const { x, width } = await confirmar.boundingBox();
  expect(x + width, 'o botão cabe na tela do celular').toBeLessThan(345);
  await confirmar.click();
  await expect(pagina.getByText('✓ Presença confirmada')).toBeVisible();
});

test('paciente avalia a consulta depois do atendimento', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  await cenario.criarConsulta(ana, paula, { dia: daquiA(-2), status: 'atendido' });

  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina, 'Concluídas');
  await pagina.getByText('Avaliar agora').click();
  await pagina.getByRole('button', { name: '★' }).nth(4).click();
  await pagina.getByRole('button', { name: 'Enviar avaliação' }).click();
  await expect(pagina.getByText('✓ Você já avaliou esta consulta')).toBeVisible();
});
