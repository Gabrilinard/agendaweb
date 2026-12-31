import { URL_API } from '../ambiente.js';
import { daquiA, paraBR, paraExtenso, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas, escolherDia } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel } from '../apoio/telasDoProfissional.js';

const INICIO = daquiA(3);
const FIM = daquiA(6);
const TITULO = `Agenda fechada de ${paraBR(INICIO)} a ${paraBR(FIM)}`;

const abrirBloqueio = async (painel) => {
  await abrirNoPainel(painel, 'Editar Horários');
  await painel.getByRole('button', { name: 'Bloquear período' }).click();
};

const fecharAgenda = async (painel, { inicio = INICIO, fim = FIM, motivo = '' } = {}) => {
  await painel.getByLabel('Primeiro dia').fill(paraISO(inicio));
  await painel.getByLabel('Último dia').fill(paraISO(fim));
  await painel.getByLabel(/^Motivo/).fill(motivo);
  await painel.getByRole('button', { name: 'Fechar agenda' }).click();
};

const criarBloqueio = (cenario, { id }, inicio = INICIO, fim = FIM) => cenario.consultar(
  'INSERT INTO bloqueios_agenda (profissional_id, dia_inicio, dia_fim, motivo) VALUES (?, ?, ?, ?)',
  [id, paraISO(inicio), paraISO(fim), 'Cirurgia'],
);

const diaNoCalendario = async (tela, data) => {
  const dia = tela.locator(`.react-datepicker__day[aria-label*=", ${paraExtenso(data)}"]:not(.react-datepicker__day--outside-month)`);
  if (!(await dia.count())) await tela.locator('.react-datepicker__navigation--next').click();
  return dia;
};

const FECHADO = /react-datepicker__day--disabled/;

test('profissional fecha a agenda, o paciente vê o aviso e não consegue escolher esses dias', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const painel = await entrarComo(paula);
  await abrirBloqueio(painel);
  await fecharAgenda(painel, { motivo: 'Cirurgia' });
  await expect(painel.getByRole('listitem', { name: TITULO })).toContainText('Cirurgia');

  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, paula);
  await expect(pagina.getByText(TITULO)).toBeVisible();
  await expect(pagina.getByText('Cirurgia')).toHaveCount(0);
  await expect(await diaNoCalendario(pagina, daquiA(2))).not.toHaveClass(FECHADO);
  for (const dias of [3, 4, 5, 6]) await expect(await diaNoCalendario(pagina, daquiA(dias))).toHaveClass(FECHADO);
  await escolherDia(pagina, daquiA(7));
  await expect(pagina.getByRole('button', { name: '09:00', exact: true })).toBeVisible();
});

test('reabrir a agenda libera os dias de novo', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  await criarBloqueio(cenario, paula);
  const painel = await entrarComo(paula);
  await abrirBloqueio(painel);
  await painel.getByRole('listitem', { name: TITULO }).getByRole('button', { name: 'Reabrir agenda' }).click();
  await expect(painel.getByText('Agenda reaberta nesse período.')).toBeVisible();
  await expect(painel.getByRole('listitem', { name: TITULO })).toHaveCount(0);

  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, paula);
  await expect(pagina.getByText(/^Agenda fechada/)).toHaveCount(0);
  await escolherDia(pagina, daquiA(4));
  await expect(pagina.getByRole('button', { name: '09:00', exact: true })).toBeVisible();
});

test('mostra as consultas que já estavam marcadas e não cancela nenhuma', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const dentro = await cenario.criarConsulta(ana, paula, { dia: daquiA(4), status: 'confirmado' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(5), status: 'cancelado' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(8), status: 'confirmado' });

  const painel = await entrarComo(paula);
  await abrirBloqueio(painel);
  await fecharAgenda(painel);
  const periodo = painel.getByRole('listitem', { name: TITULO });
  await expect(periodo).toContainText('Já existe 1 consulta nesse período.');
  await expect(periodo).toContainText(`${ana.nomeCompleto} · ${paraBR(daquiA(4))} às 09:00`);
  expect(await cenario.consultar('SELECT status FROM reservas WHERE id = ?', [dentro])).toEqual([{ status: 'confirmado' }]);

  await periodo.getByRole('button', { name: 'Ver solicitações' }).click();
  await expect(painel.getByText(ana.nomeCompleto).first()).toBeVisible();
});

test('não aceita dois bloqueios nos mesmos dias', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  await criarBloqueio(cenario, paula);
  const painel = await entrarComo(paula);
  await abrirBloqueio(painel);
  await fecharAgenda(painel, { inicio: FIM, fim: daquiA(9) });
  await expect(painel.getByText(/^Sua agenda já está fechada de/)).toBeVisible();
  expect(await cenario.consultar('SELECT id FROM bloqueios_agenda WHERE profissional_id = ?', [paula.id])).toHaveLength(1);
});

test('fechada hoje: o cartão avisa e o calendário já abre depois da volta', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  await criarBloqueio(cenario, paula, daquiA(0), daquiA(70));
  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, paula);
  await expect(pagina.locator('.react-datepicker__day--selected')).toHaveAttribute('aria-label', new RegExp(paraExtenso(daquiA(71))));

  await pagina.getByRole('button', { name: '← Voltar para lista' }).click();
  await pagina.getByRole('button', { name: /^Fisioterapeutas/ }).click();
  await pagina.getByPlaceholder('Buscar por nome ou subespecialidade...').fill(paula.nomeCompleto);
  await expect(pagina.getByText(`Agenda fechada até ${paraBR(daquiA(70))}`)).toBeVisible();
});

test('paciente não consegue remarcar a consulta para um dia fechado', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const id = await cenario.criarConsulta(ana, paula, { dia: daquiA(9) });
  await criarBloqueio(cenario, paula);

  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Editar', exact: true }).click();
  await expect(pagina.getByText(TITULO)).toBeVisible();
  await pagina.locator('.react-datepicker__input-container input').click();
  await expect(await diaNoCalendario(pagina, daquiA(4))).toHaveClass(FECHADO);

  const resposta = await pagina.request.patch(`${URL_API}/reservas/editar/${id}`, {
    headers: { Authorization: `Bearer ${ana.token}` },
    data: { dia: paraISO(daquiA(4)), horario: '09:00', horarioFinal: '10:00', status: 'pendente' },
  });
  expect(resposta.status()).toBe(409);
  expect(await cenario.consultar('SELECT dia FROM reservas WHERE id = ?', [id])).toEqual([{ dia: paraISO(daquiA(9)) }]);
});
