import { daquiA, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas, escolherDia } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel } from '../apoio/telasDoProfissional.js';

test('profissional marca consulta para um paciente pelo CPF', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Criar Consulta');
  await painel.getByPlaceholder('000.000.000-00').fill(ana.cpf);
  await expect(painel.getByText(ana.nomeCompleto)).toBeVisible();
  await escolherDia(painel, daquiA(6));
  await painel.getByPlaceholder('HH:MM').fill('14:00');
  await painel.getByRole('button', { name: '✓ Criar consulta' }).click();
  await expect(painel.getByText('Consulta criada!')).toBeVisible();

  const [reserva] = await cenario.consultar('SELECT dia, horario, status FROM reservas WHERE usuario_id = ?', [ana.id]);
  expect(reserva).toEqual({ dia: paraISO(daquiA(6)), horario: '14:00', status: 'confirmado' });
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await expect(pagina.getByText(paula.nomeCompleto)).toBeVisible();
});

test('horários novos do profissional aparecem para o paciente', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Editar Horários');
  const segunda = painel.getByRole('listitem', { name: 'Segunda' });
  await segunda.getByLabel('Fim').fill('11:00');
  await segunda.getByLabel('Horário extra').fill('11:15');
  await segunda.getByRole('button', { name: '+ Adicionar' }).click();
  await segunda.getByRole('button', { name: 'Copiar para os outros dias ligados' }).click();
  await painel.getByRole('button', { name: /Salvar horários/ }).click();
  await expect(painel.getByText(/^Horários salvos!/)).toBeVisible();

  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, paula);
  await escolherDia(pagina, daquiA(5));
  await expect(pagina.getByRole('button', { name: '11:15', exact: true })).toBeVisible();
  await expect(pagina.getByRole('button', { name: '15:00', exact: true })).toHaveCount(0);
});

test('vaga liberada é oferecida a outro paciente, que aceita', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const bia = await cenario.criarPaciente({ nome: 'Bia' });
  const dia = daquiA(4);
  await cenario.criarConsulta(ana, paula, { dia, horario: '10:00', horarioFinal: '11:00', status: 'liberado' });
  await cenario.criarConsulta(bia, paula, { dia: daquiA(10), status: 'confirmado' });

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Vagas');
  await expect(painel.getByRole('checkbox', { name: bia.nomeCompleto })).toBeVisible();
  await painel.getByRole('button', { name: 'Oferecer este horário' }).click();
  await expect(painel.getByText('Oferecido', { exact: true })).toBeVisible();

  const pagina = await entrarComo(bia);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Aceitar vaga' }).click();
  await expect(pagina.getByText('Vaga aceita! Sua consulta foi atualizada.')).toBeVisible();
  const confirmadas = await cenario.consultar("SELECT dia, horario FROM reservas WHERE usuario_id = ? AND status = 'confirmado'", [bia.id]);
  expect(confirmadas).toEqual([{ dia: paraISO(dia), horario: '10:00' }]);
});
