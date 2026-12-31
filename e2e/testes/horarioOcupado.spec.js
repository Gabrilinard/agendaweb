import { URL_API } from '../ambiente.js';
import { daquiA, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas, escolherDia, pedirConsulta, preencherFormulario } from '../apoio/telasDoPaciente.js';

const DIA = daquiA(5);
const OCUPADO = 'Este horário já está ocupado por outra consulta. Escolha outro horário.';

const prepararAgenda = async (cenario, status = 'confirmado') => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const bia = await cenario.criarPaciente({ nome: 'Bia' });
  const idDaBia = await cenario.criarConsulta(bia, paula, { dia: DIA, status });
  return { paula, ana, bia, idDaBia };
};

const abrirDia = async (pagina, profissional) => {
  await abrirAgendaDe(pagina, profissional);
  await escolherDia(pagina, DIA);
  await expect(pagina.getByRole('button', { name: '10:00', exact: true })).toBeVisible();
};

const abrirEdicao = async (pagina) => {
  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Editar', exact: true }).click();
  await pagina.locator('.react-datepicker__input-container input').click();
};

test('horário confirmado para um paciente some para os outros', async ({ cenario, entrarComo }) => {
  const { paula, ana, bia } = await prepararAgenda(cenario);
  const pagina = await entrarComo(ana);
  await abrirDia(pagina, paula);
  await expect(pagina.getByRole('button', { name: '09:00', exact: true })).toHaveCount(0);

  const resposta = await pagina.request.post(`${URL_API}/reservas`, {
    headers: { Authorization: `Bearer ${ana.token}` },
    data: { nome: ana.nome, profissional_id: paula.id, dia: paraISO(DIA), horario: '09:00', horarioFinal: '10:00' },
  });
  expect(resposta.status()).toBe(409);

  const perfil = await (await pagina.request.get(`${URL_API}/profissionais/${paula.id}`)).json();
  expect(perfil.horariosOcupados).toEqual([{ dia: paraISO(DIA), horario: '09:00' }]);
  expect(JSON.stringify(perfil)).not.toContain(bia.sobrenome);
});

for (const status of ['pendente', 'cancelado', 'liberado']) {
  test(`horário de consulta com status ${status} continua livre`, async ({ cenario, entrarComo }) => {
    const { paula, ana } = await prepararAgenda(cenario, status);
    const pagina = await entrarComo(ana);
    await abrirDia(pagina, paula);
    await expect(pagina.getByRole('button', { name: '09:00', exact: true })).toBeVisible();
  });
}

test('se o horário for ocupado enquanto o paciente preenche o formulário, ele é avisado', async ({ cenario, entrarComo }) => {
  const { paula, ana, idDaBia } = await prepararAgenda(cenario, 'pendente');
  const pagina = await entrarComo(ana);
  await abrirAgendaDe(pagina, paula);
  await pedirConsulta(pagina, { dia: DIA, horario: '09:00' });
  await preencherFormulario(pagina);
  await cenario.consultar("UPDATE reservas SET status = 'confirmado' WHERE id = ?", [idDaBia]);

  await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
  await expect(pagina.getByText(OCUPADO)).toBeVisible();
  expect(await cenario.consultar('SELECT id FROM reservas WHERE usuario_id = ?', [ana.id])).toEqual([]);
});

test('ao remarcar, o horário de outro paciente não aparece, mas o próprio sim', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararAgenda(cenario);
  await cenario.criarConsulta(ana, paula, { dia: daquiA(6), horario: '10:00', horarioFinal: '11:00', status: 'confirmado' });
  const pagina = await entrarComo(ana);
  await abrirEdicao(pagina);
  const horarios = pagina.locator('select option');
  await escolherDia(pagina, daquiA(6));
  await expect(horarios.filter({ hasText: '10:00' })).toHaveCount(1);

  await pagina.locator('.react-datepicker__input-container input').click();
  await escolherDia(pagina, DIA);
  await expect(horarios.filter({ hasText: '10:00' })).toHaveCount(1);
  await expect(horarios.filter({ hasText: '09:00' })).toHaveCount(0);
});
