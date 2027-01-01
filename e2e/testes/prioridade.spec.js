import { daquiA } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirMinhasConsultas } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel } from '../apoio/telasDoProfissional.js';

const MINUTO = 60 * 1000;

const criarUrgencia = async (cenario, paula, nome, minutosDeEspera) => {
  const paciente = await cenario.criarPaciente({ nome });
  const id = await cenario.criarConsulta(paciente, paula, {
    dia: daquiA(0), horario: '23:59', is_urgente: 1, descricao_urgencia: `Caso de ${nome}`,
    modalidade_urgencia: 'paciente_escolhe', created_at: new Date(Date.now() - minutosDeEspera * MINUTO),
  });
  return { ...paciente, reserva: id };
};

const abrirCaso = async (painel, paciente) => {
  await painel.getByText(paciente.nomeCompleto, { exact: true }).first().click();
  await expect(painel.getByRole('heading', { name: paciente.nomeCompleto })).toBeVisible();
};

const esperarOrdem = (painel, nomes) => (
  expect(painel.getByText(/^Caso de /).and(painel.locator('p[style*="line-clamp"]'))).toHaveText(nomes.map((nome) => `Caso de ${nome}`))
);

test('o profissional escolhe a prioridade com um clique e a lista se reordena', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const bia = await criarUrgencia(cenario, paula, 'Bia', 10);
  const ana = await criarUrgencia(cenario, paula, 'Ana', 40);
  const caio = await criarUrgencia(cenario, paula, 'Caio', 25);

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Urgências');
  await esperarOrdem(painel, ['Ana', 'Caio', 'Bia']);

  const prioridade = painel.getByRole('group', { name: 'Prioridade do caso' });
  const escolher = async (paciente, nivel) => {
    await abrirCaso(painel, paciente);
    const opcao = prioridade.getByRole('button', { name: nivel });
    await opcao.click();
    await expect(opcao).toHaveAttribute('aria-pressed', 'true');
  };

  await escolher(ana, 'Leve');
  await esperarOrdem(painel, ['Caio', 'Bia', 'Ana']);
  await escolher(bia, 'Importante');
  await esperarOrdem(painel, ['Bia', 'Caio', 'Ana']);
  await escolher(caio, 'Extrema urgência');
  await esperarOrdem(painel, ['Caio', 'Bia', 'Ana']);
  await expect(painel.getByText(/ligar para o 192/)).toBeVisible();

  await painel.reload();
  await abrirNoPainel(painel, 'Urgências');
  await esperarOrdem(painel, ['Caio', 'Bia', 'Ana']);

  await abrirCaso(painel, caio);
  await prioridade.getByRole('button', { name: 'Tirar prioridade' }).click();
  await esperarOrdem(painel, ['Bia', 'Caio', 'Ana']);

  const historico = await cenario.consultar(
    'SELECT decisao_anterior, decisao, decidido_por FROM classificacoes WHERE reserva_id = ? ORDER BY id', [caio.reserva],
  );
  expect(historico).toEqual([
    { decisao_anterior: null, decisao: 'extrema', decidido_por: paula.id },
    { decisao_anterior: 'extrema', decisao: null, decidido_por: paula.id },
  ]);
});

test('o paciente não recebe a prioridade que o profissional escolheu', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await criarUrgencia(cenario, paula, 'Ana', 5);
  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Urgências');
  await painel.getByRole('group', { name: 'Prioridade do caso' }).getByRole('button', { name: 'Leve' }).click();
  await expect(painel.getByRole('button', { name: 'Tirar prioridade' })).toBeVisible();

  const pagina = await entrarComo(ana);
  const resposta = pagina.waitForResponse((r) => /\/reservas(\?|$)/.test(r.url()) && r.request().method() === 'GET');
  await abrirMinhasConsultas(pagina);
  const reservas = await (await resposta).json();
  expect(reservas.find(({ id }) => id === ana.reserva)).not.toHaveProperty('prioridade');
});
