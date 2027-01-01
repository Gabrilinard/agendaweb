import { daquiA } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel, buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const COM_ALERTAS = {
  comorbidades: ['Diabetes'], proteses: ['Marca-passo'], anticoagulantes: 'sim', anticoagulantesDetalhe: 'Varfarina',
  alergias: 'sim', alergiasDetalhe: 'Dipirona', gestacao: 'sim', gestacaoDetalhe: '20',
};
const ETIQUETAS = ['Anticoagulante: Varfarina', 'Prótese: Marca-passo', 'Alergia: Dipirona', 'Gestação: 20 semanas'];
const SEM_INFORMACAO = /não informou alergia, anticoagulante, prótese nem gestação/;

const preparar = async (cenario) => ({
  paula: await cenario.criarProfissional(), ana: await cenario.criarPaciente(),
});
const criarUrgencia = (cenario, ana, paula) => cenario.criarConsulta(ana, paula, {
  dia: daquiA(0), horario: '23:59', is_urgente: 1, descricao_urgencia: 'Torci o pé', modalidade_urgencia: 'paciente_escolhe',
});

test('as etiquetas aparecem na lista, na agenda e no topo do formulário', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await preparar(cenario);
  const reserva = await cenario.criarConsulta(ana, paula, { dia: daquiA(0), horario: '23:00', status: 'confirmado' });
  await cenario.criarFormulario(reserva, ana, paula, { saudeGeral: COM_ALERTAS });

  const painel = await entrarComo(paula);
  const etiquetas = painel.getByRole('list', { name: 'Alertas de saúde' });
  await expect(etiquetas.getByRole('listitem')).toHaveText(ETIQUETAS);

  await abrirNoPainel(painel, 'Agenda');
  const naAgenda = painel.getByRole('img', { name: `Alertas de saúde: ${ETIQUETAS.join('; ')}` }).first();
  await painel.getByRole('button', { name: /^dia$/i }).click();
  await expect(naAgenda).toBeVisible();

  await buscarSolicitacao(painel, ana);
  await expect(etiquetas.getByRole('listitem')).toHaveText(ETIQUETAS);
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
  const topo = painel.getByRole('group', { name: 'Alertas de saúde da consulta' });
  await expect(topo.getByRole('listitem')).toHaveText(ETIQUETAS);
  await expect(topo).toContainText('Informado pelo paciente em');
});

test('sem resposta, o profissional é avisado para perguntar, mesmo que o paciente tenha perfil', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await preparar(cenario);
  await cenario.criarPerfilDeSaude(ana, COM_ALERTAS);
  await criarUrgencia(cenario, ana, paula);

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Urgências');
  const topo = painel.getByRole('group', { name: 'Alertas de saúde da consulta' });
  await expect(topo).toContainText(SEM_INFORMACAO);
  await expect(painel.getByText('Dipirona')).toHaveCount(0);
});

test('na urgência, o paciente escolhe enviar só os alertas do perfil', async ({ cenario, entrarComo }) => {
  const { paula, ana } = await preparar(cenario);
  await cenario.criarPerfilDeSaude(ana, COM_ALERTAS);
  const pagina = await entrarComo(ana);
  await abrirAgendaDe(pagina, paula);
  await pagina.getByRole('button', { name: '⚡ Não pode esperar?' }).click();
  await pagina.getByRole('button', { name: 'Não tenho nenhum destes sintomas' }).click();
  const formulario = pagina.locator('form');
  await formulario.getByText(/^Online/).click();
  await formulario.locator('textarea').fill('Torci o pé');
  const enviarAlertas = formulario.getByLabel('Enviar também estas respostas sobre a minha saúde');
  await expect(enviarAlertas).not.toBeChecked();
  await enviarAlertas.check();
  await formulario.getByRole('button', { name: '⚡ Enviar urgência' }).click();
  await expect(pagina).toHaveURL(/minhas-consultas/);

  const painel = await entrarComo(paula);
  await abrirNoPainel(painel, 'Urgências');
  await expect(painel.getByRole('group', { name: 'Alertas de saúde da consulta' }).getByRole('listitem')).toHaveText(ETIQUETAS);

  const [{ conteudo }] = await cenario.consultar('SELECT conteudo FROM formularios WHERE usuario_id = ?', [ana.id]);
  const soAlertas = { ...COM_ALERTAS };
  delete soAlertas.comorbidades;
  expect(JSON.parse(conteudo)).toEqual({ saudeGeral: soAlertas });
});
