import { examePdf } from '../apoio/anexos.js';
import { daquiA, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas, enviarFormulario, pedirConsulta } from '../apoio/telasDoPaciente.js';
import { buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const INR = 'INR (coagulação do sangue)';
const emBR = (data) => paraISO(data).split('-').reverse().join('/');
const ANTIGO = daquiA(-60);
const NOVO = daquiA(-5);

const pastaDe = (pagina) => pagina.getByRole('region', { name: 'Meus exames' });
const caixa = (tela, name) => tela.getByRole('checkbox', { name });

const responderPsicologia = async (pagina) => {
  await pagina.getByLabel('O que te trouxe a buscar atendimento psicológico?').fill('Ansiedade');
  await pagina.getByLabel('Há quanto tempo está vivenciando isso?').fill('2 meses');
  for (const pergunta of ['Qual o impacto disso no seu dia a dia?', 'Já fez terapia antes?', 'Toma algum remédio todos os dias?']) {
    await pagina.getByLabel(pergunta).selectOption({ index: 2 });
  }
};

const abrirFormulario = async (pagina, profissional) => {
  await abrirAgendaDe(pagina, profissional);
  await pedirConsulta(pagina, { dia: daquiA(5), horario: '09:00' });
  await expect(pagina.locator('form')).toBeVisible();
};

const verFormulario = async (painel, paciente) => {
  await buscarSolicitacao(painel, paciente);
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
};

const preparar = async ({ cenario, entrarComo }) => {
  const profissional = await cenario.criarProfissional({ tipoProfissional: 'psicologo' });
  const ana = await cenario.criarPaciente();
  return { profissional, ana, pagina: await entrarComo(ana) };
};

test('em Conta, a pessoa guarda exames em ordem de data, abre e apaga', async ({ cenario, entrarComo }) => {
  const { pagina } = await preparar({ cenario, entrarComo });
  await pagina.goto('/Conta');
  const pasta = pastaDe(pagina);

  for (const data of [ANTIGO, NOVO]) {
    await pasta.getByRole('button', { name: 'Adicionar exame' }).click();
    await pasta.locator('input[type=file]').setInputFiles(examePdf);
    await pasta.getByLabel('Tipo do exame').selectOption('inr');
    await pasta.getByLabel('Data do exame').fill(paraISO(data));
    await pasta.getByRole('button', { name: 'Guardar exame' }).click();
    await expect(pasta.getByRole('button', { name: 'Adicionar exame' })).toBeVisible();
  }
  const grupo = pasta.getByRole('group', { name: INR });
  await expect(grupo.getByRole('listitem')).toContainText([emBR(NOVO), emBR(ANTIGO)]);

  const [aba] = await Promise.all([
    pagina.context().waitForEvent('response', (resposta) => resposta.url().includes('/uploads/')),
    grupo.getByRole('button', { name: `Ver ${INR}, ${emBR(NOVO)}` }).click(),
  ]);
  expect(aba.status()).toBe(200);

  await grupo.getByRole('button', { name: `Apagar ${INR}, ${emBR(ANTIGO)}` }).click();
  await grupo.getByRole('button', { name: 'Sim, apagar' }).click();
  await expect(grupo.getByRole('listitem')).toHaveCount(1);
});

test('no formulário, a pessoa escolhe o exame, e o profissional vê só esse', async ({ cenario, entrarComo }) => {
  const { profissional, ana, pagina } = await preparar({ cenario, entrarComo });
  await cenario.criarExame(ana, { tipo: 'inr', data_exame: paraISO(NOVO) });
  await cenario.criarExame(ana, { tipo: 'urina', data_exame: paraISO(ANTIGO) });

  await abrirFormulario(pagina, profissional);
  await responderPsicologia(pagina);
  await caixa(pagina, `${INR}, ${emBR(NOVO)}`).check();
  await enviarFormulario(pagina);

  const painel = await entrarComo(profissional);
  await verFormulario(painel, ana);
  const exames = painel.getByRole('region', { name: 'Exames do paciente' });
  await expect(exames.getByRole('listitem')).toHaveCount(1);
  await expect(exames).toContainText(INR);

  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Exames', exact: true }).click();
  const gaveta = pagina.getByRole('dialog', { name: 'Exames da consulta' });
  await expect(caixa(gaveta, `${INR}, ${emBR(NOVO)}`)).toBeChecked();
  await caixa(gaveta, `${INR}, ${emBR(NOVO)}`).uncheck();
  await gaveta.getByRole('button', { name: 'Salvar escolha' }).click();
  await expect(gaveta).toHaveCount(0);

  // O painel ainda mostra a lista de antes, mas o exame não abre mais.
  await exames.getByRole('button', { name: /^Ver/ }).click();
  await expect(painel.getByText('Exame não encontrado.')).toBeVisible();
});

test('exame novo no formulário pode ir para a pasta, sem duplicar se o envio falhar', async ({ cenario, entrarComo }) => {
  const { profissional, ana, pagina } = await preparar({ cenario, entrarComo });
  await abrirFormulario(pagina, profissional);
  await responderPsicologia(pagina);
  await pagina.locator('input[type=file]').setInputFiles(examePdf);
  await pagina.getByRole('button', { name: 'Guardar na minha pasta' }).click();
  await pagina.getByLabel('Tipo do exame').selectOption('outro');
  await pagina.getByLabel('Data do exame').fill(paraISO(NOVO));
  await pagina.getByRole('button', { name: 'Guardar exame' }).click();
  await expect(pagina.getByText('Diga qual é o exame.')).toBeVisible();
  await pagina.getByLabel('Qual exame?').fill('Teste do olhinho');
  await pagina.getByLabel('Qual exame?').press('Enter');
  await pagina.getByRole('button', { name: 'Guardar exame' }).click();
  await expect(caixa(pagina, `Teste do olhinho, ${emBR(NOVO)}`)).toBeChecked();

  await pagina.route('**/formularios', (rota) => rota.abort(), { times: 1 });
  await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
  await expect(pagina.getByText('Erro ao enviar o formulário. Tente novamente.')).toBeVisible();
  await enviarFormulario(pagina);

  const compartilhados = await cenario.consultar(
    'SELECT c.reserva_id FROM documentos_compartilhados c JOIN documentos_paciente d ON d.id = c.documento_id WHERE d.usuario_id = ?', [ana.id],
  );
  expect(compartilhados).toHaveLength(1);
});

test('em Conta, a pessoa vê quem tem acesso e para de compartilhar', async ({ cenario, entrarComo }) => {
  const { profissional, ana, pagina } = await preparar({ cenario, entrarComo });
  const exame = await cenario.criarExame(ana, { tipo: 'laudo', data_exame: paraISO(NOVO) });
  const reserva = await cenario.criarConsulta(ana, profissional, { dia: daquiA(5) });
  await cenario.consultar('INSERT INTO documentos_compartilhados VALUES (?, ?, NOW())', [exame, reserva]);

  await pagina.goto('/Conta');
  await expect(pastaDe(pagina)).toContainText(`${profissional.nomeCompleto} pode ver (consulta de ${emBR(daquiA(5))})`);
  await pastaDe(pagina).getByRole('button', { name: 'Parar de compartilhar' }).click();
  await expect(pagina.getByText('O profissional não vê mais este exame.')).toBeVisible();
  await expect(pastaDe(pagina)).not.toContainText(profissional.nomeCompleto);

  const painel = await entrarComo(profissional);
  await verFormulario(painel, ana);
  await expect(painel.getByText(/Formulário não encontrado|Nenhum formulário|não preench/i).first()).toBeVisible();
  await expect(painel.getByRole('region', { name: 'Exames do paciente' })).toHaveCount(0);
});
