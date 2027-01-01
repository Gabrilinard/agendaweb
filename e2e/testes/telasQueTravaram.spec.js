import { daquiA, paraISO } from '../apoio/datas.js';
import { linkDePresenca } from '../apoio/presenca.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirMinhasConsultas } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel, buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const prepararPessoas = async (cenario) => ({ paula: await cenario.criarProfissional(), ana: await cenario.criarPaciente() });

test('o botão do e-mail confirma a presença com um clique, sem login', async ({ cenario, page }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  const consulta = { dia: paraISO(daquiA(2)), horario: '09:00' };
  const id = await cenario.criarConsulta(ana, paula, { ...consulta, dia: daquiA(2), status: 'confirmado' });

  await page.goto(linkDePresenca({ id, ...consulta }));
  await expect(page.getByRole('heading', { name: 'Presença confirmada!' })).toBeVisible();
  await expect(page.getByText(`Dra. ${paula.nomeCompleto}`)).toBeVisible();
  const [{ presenca_confirmada: confirmada }] = await cenario.consultar('SELECT presenca_confirmada FROM reservas WHERE id = ?', [id]);
  expect(confirmada).toBe(1);
});

test('link vencido ou de consulta remarcada não confirma', async ({ cenario, page }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  const id = await cenario.criarConsulta(ana, paula, { dia: daquiA(2), status: 'confirmado' });
  const dia = paraISO(daquiA(2));

  await page.goto(linkDePresenca({ id, dia, horario: '09:00' }, -10));
  await expect(page.getByText('O prazo para confirmar por este link já passou.')).toBeVisible();
  await page.goto(linkDePresenca({ id, dia, horario: '15:00' }));
  await expect(page.getByText('Esta consulta mudou ou não está mais marcada para este horário.')).toBeVisible();
  const [{ presenca_confirmada: confirmada }] = await cenario.consultar('SELECT presenca_confirmada FROM reservas WHERE id = ?', [id]);
  expect(confirmada).toBe(0);
});

test('sem internet, dá para tentar confirmar de novo', async ({ cenario, page }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  const id = await cenario.criarConsulta(ana, paula, { dia: daquiA(2), status: 'confirmado' });
  await page.route('**/presenca/confirmar', (rota) => rota.abort());
  await page.goto(linkDePresenca({ id, dia: paraISO(daquiA(2)), horario: '09:00' }));
  await expect(page.getByText('Confira sua internet.')).toBeVisible();
  await page.unroute('**/presenca/confirmar');
  await page.getByRole('button', { name: 'Tentar de novo' }).click();
  await expect(page.getByRole('heading', { name: 'Presença confirmada!' })).toBeVisible();
});

test('a consulta avisa se o formulário está pendente ou preenchido', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  const id = await cenario.criarConsulta(ana, paula, { dia: daquiA(0), horario: '23:30', status: 'confirmado' });

  const painel = await entrarComo(paula);
  await expect(painel.getByText('Formulário pendente')).toBeVisible();
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await expect(pagina.getByText('Formulário pendente')).toBeVisible();
  await pagina.getByRole('button', { name: 'Preencher formulário' }).click();
  await expect(pagina.getByRole('heading', { name: 'Formulário Pré-Consulta' })).toBeVisible();

  await cenario.criarFormulario(id, ana, paula, { motivo: 'Dor no joelho' });
  await abrirMinhasConsultas(pagina);
  await expect(pagina.getByRole('main').getByText('Formulário preenchido')).toBeVisible();
  await pagina.getByRole('button', { name: 'Ver formulário' }).click();
  await expect(pagina.getByRole('dialog', { name: 'Formulário preenchido' })).toContainText('Dor no joelho');

  await painel.reload();
  await expect(painel.getByText('Formulário preenchido')).toBeVisible();
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
  await expect(painel.getByText('Dor no joelho')).toBeVisible();
  await buscarSolicitacao(painel, ana);
  await expect(painel.getByText('Formulário preenchido')).toBeVisible();
});

test('consulta urgente não cobra formulário', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  await cenario.criarConsulta(ana, paula, { dia: daquiA(2), is_urgente: 1, descricao_urgencia: 'Torci o pé' });
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await expect(pagina.getByText('⚡ Urgente')).toBeVisible();
  await expect(pagina.getByText('Formulário pendente')).toHaveCount(0);
});

test('depois de liberar, um clique abre a troca de horário', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  const id = await cenario.criarConsulta(ana, paula, { dia: daquiA(5), status: 'confirmado' });
  const pagina = await entrarComo(ana);
  await abrirMinhasConsultas(pagina);
  await pagina.getByText('Liberar horário', { exact: true }).click();
  await pagina.getByRole('button', { name: 'Sim, liberar' }).click();

  await pagina.getByRole('button', { name: 'Escolher outro horário' }).click();
  const janela = pagina.getByRole('dialog', { name: 'Editar consulta' });
  await expect(janela.getByLabel('Data')).toBeInViewport();
  await janela.getByLabel('Horário').selectOption('15:00');
  await janela.getByRole('button', { name: 'Salvar alteração' }).click();

  await expect(pagina).toHaveURL(/minhas-consultas/);
  await expect(pagina.getByText('Aguardando confirmação', { exact: true })).toBeVisible();
  const [reserva] = await cenario.consultar('SELECT horario, status FROM reservas WHERE id = ?', [id]);
  expect(reserva).toEqual({ horario: '15:00', status: 'pendente' });
});

test('profissional oferece a vaga só para quem deixou marcado', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await prepararPessoas(cenario);
  const bia = await cenario.criarPaciente({ nome: 'Bia' });
  const caio = await cenario.criarPaciente({ nome: 'Caio' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(4), status: 'liberado' });
  await cenario.criarConsulta(bia, paula, { dia: daquiA(10), status: 'confirmado' });
  await cenario.criarConsulta(caio, paula, { dia: daquiA(6), is_urgente: 1, descricao_urgencia: 'Dor forte no dente' });

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Vagas');
  await expect(painel.getByText('Pediu urgência: Dor forte no dente')).toBeVisible();
  await expect(painel.getByText('Nesta vaga, seria 6 dias antes.')).toBeVisible();
  await painel.getByRole('checkbox', { name: bia.nomeCompleto }).uncheck();
  await expect(painel.getByText('1 paciente vai receber o aviso.')).toBeVisible();
  await painel.getByRole('button', { name: 'Oferecer este horário' }).click();
  await expect(painel.getByText('Oferecido', { exact: true })).toHaveCount(1);

  const avisados = await cenario.consultar('SELECT usuario_notificado_id AS id FROM notificacoes_vaga WHERE profissional_id = ?', [paula.id]);
  expect(avisados).toEqual([{ id: caio.id }]);
});

test('paciente novo vê os primeiros passos e vai direto ao que falta', async ({ cenario, entrarComo }) => {
  const ana = await cenario.criarPaciente({ telefone: '' });
  const pagina = await entrarComo(ana);
  const guia = pagina.getByRole('region', { name: 'Primeiros passos' });
  await expect(guia.getByRole('listitem').filter({ has: pagina.getByRole('heading') })).toHaveCount(4);
  await expect(guia.getByText('1 de 3')).toBeVisible();
  await guia.getByRole('button', { name: 'Telefone para contato' }).click();
  await expect(pagina.getByLabel('Telefone')).toBeEditable();

  await pagina.goto('/');
  await guia.getByRole('button', { name: /^Minha saúde/ }).click();
  await expect(pagina.getByRole('region', { name: 'Minha saúde' }).getByRole('button', { name: 'Guardar' })).toBeVisible();
  await expect(pagina.getByRole('heading', { name: 'Minha saúde' })).toBeInViewport();

  await pagina.goto('/');
  await guia.getByRole('button', { name: 'Já entendi, esconder' }).click();
  await pagina.reload();
  await pagina.getByRole('button', { name: 'Ver os primeiros passos' }).click();
  await expect(guia).toBeVisible();
});

test('profissional novo aprende a aceitar, ver o formulário e oferecer vaga', async ({ cenario, entrarComo }) => {
  const painel = await entrarComo(await cenario.criarProfissional({ valorPresencial: null, descricao: 'Atendo coluna', latitude: -5.08, longitude: -42.8 }));
  const guia = painel.getByRole('region', { name: 'Primeiros passos' });
  await expect(guia.getByRole('heading', { level: 3 })).toHaveText([
    'Aceite uma solicitação', 'Veja o formulário do paciente', 'Ofereça uma vaga', /^Complete seu perfil/,
  ]);
  await expect(guia.getByText('3 de 4')).toBeVisible();
  await guia.getByRole('button', { name: 'Abrir vagas' }).click();
  await expect(painel.getByRole('heading', { name: 'Vagas liberadas' })).toBeVisible();
  await abrirNoPainel(painel, 'Início');
  await guia.getByRole('button', { name: 'Preço de cada tipo de atendimento' }).click();
  await expect(painel.getByRole('button', { name: /Salvar/ })).toBeVisible();
});
