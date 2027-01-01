import { daquiA } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, contarMais, enviarFormulario, pedirConsulta } from '../apoio/telasDoPaciente.js';
import { buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const GUARDAR = 'Guardar minhas respostas de saúde para a próxima consulta';
const ATUALIZAR = 'Atualizar o meu perfil de saúde com estas respostas';
const SAUDE = {
  comorbidades: ['Diabetes'], proteses: ['Nenhuma'], cirurgias: 'nao', medicamentos: 'sim', medicamentosDetalhe: 'Metformina',
  anticoagulantes: 'nao', alergias: 'sim', alergiasDetalhe: 'Dipirona', gestacao: 'nao',
};

const abrirFormulario = async (pagina, profissional, dia = daquiA(5)) => {
  await abrirAgendaDe(pagina, profissional);
  await pedirConsulta(pagina, { dia, horario: '09:00' });
  await expect(pagina.locator('form')).toBeVisible();
};

const responderMotivoMedico = async (pagina) => {
  await pagina.getByLabel('Qual o principal motivo da consulta?').fill('Dor de cabeça');
  await pagina.getByLabel('Quais sintomas você está sentindo?').fill('Dor do lado direito');
  await pagina.getByLabel('Há quanto tempo os sintomas começaram?').fill('2 dias');
  await pagina.getByLabel('Intensidade').selectOption('leve');
};

const responderPsicologia = async (pagina, motivo = 'Ansiedade') => {
  await pagina.getByLabel('O que te trouxe a buscar atendimento psicológico?').fill(motivo);
  await pagina.getByLabel('Há quanto tempo está vivenciando isso?').fill('3 meses');
  await pagina.getByLabel('Qual o impacto disso no seu dia a dia?').selectOption('leve');
  await pagina.getByLabel('Já fez terapia antes?').selectOption('nao');
};

const marcar = (pagina, pergunta, opcao) => pagina.getByRole('group', { name: pergunta }).getByRole('checkbox', { name: opcao, exact: true });

const responderSaude = async (pagina) => {
  await marcar(pagina, 'Doenças ou condições de saúde', 'Diabetes').check();
  await marcar(pagina, 'Próteses ou implantes', 'Nenhuma').check();
  await pagina.getByLabel('Já fez alguma cirurgia?').selectOption('nao');
  await pagina.getByLabel('Toma algum remédio todos os dias?').selectOption('sim');
  await pagina.getByLabel('Quais remédios?').fill('Metformina');
  await pagina.getByLabel('Usa remédio para afinar o sangue (anticoagulante)?').selectOption('nao');
  await pagina.getByLabel('Tem alergia a remédio, látex, alimento ou outra coisa?').selectOption('sim');
  await pagina.getByLabel('Alergia a quê?').fill('Dipirona');
  await pagina.getByLabel('Está grávida?').selectOption('nao');
};

const preparar = async ({ cenario, entrarComo }, { tipoProfissional = 'Cardiologista', perfil } = {}) => {
  const profissional = await cenario.criarProfissional({ tipoProfissional });
  const ana = await cenario.criarPaciente();
  if (perfil) await cenario.criarPerfilDeSaude(ana, perfil);
  const pagina = await entrarComo(ana);
  return {
    profissional, ana, pagina,
    perfilSalvo: async () => (await cenario.consultar('SELECT respostas FROM perfil_saude WHERE usuario_id = ?', [ana.id]))[0]?.respostas,
    enviados: async () => (await cenario.consultar('SELECT conteudo FROM formularios WHERE usuario_id = ? ORDER BY id', [ana.id])).map(({ conteudo }) => JSON.parse(conteudo)),
  };
};

const continuaIgual = (pagina) => pagina.getByRole('button', { name: 'Sim, continua igual' });
const mudou = (pagina) => pagina.getByRole('button', { name: 'Mudou alguma coisa' });

test('paciente guarda a saúde e, na consulta seguinte, só confirma que continua igual', async ({ cenario, entrarComo }) => {
  const { profissional, pagina, perfilSalvo, enviados } = await preparar({ cenario, entrarComo });
  await abrirFormulario(pagina, profissional);
  await responderMotivoMedico(pagina);
  await responderSaude(pagina);
  await pagina.getByLabel(GUARDAR).check();
  await enviarFormulario(pagina);
  expect(await perfilSalvo()).toEqual(SAUDE);

  await abrirFormulario(pagina, profissional, daquiA(6));
  await expect(pagina.getByRole('group', { name: 'Sua saúde' })).toContainText('Dipirona');
  await expect(pagina.getByLabel('Alergia a quê?')).toHaveCount(0);
  await responderMotivoMedico(pagina);
  await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
  await expect(pagina.getByText('Responda se a sua saúde continua igual.')).toBeVisible();

  await continuaIgual(pagina).click();
  await enviarFormulario(pagina);
  const [, segundo] = await enviados();
  expect(segundo.saudeGeral).toEqual(SAUDE);
});

test('sem autorização, nada fica guardado', async ({ cenario, entrarComo }) => {
  const { profissional, pagina, perfilSalvo, enviados } = await preparar({ cenario, entrarComo });
  await abrirFormulario(pagina, profissional);
  await responderMotivoMedico(pagina);
  await responderSaude(pagina);
  await expect(pagina.getByLabel(GUARDAR)).not.toBeChecked();
  await enviarFormulario(pagina);
  expect(await enviados()).toHaveLength(1);
  expect(await perfilSalvo()).toBeUndefined();
});

test('quando algo muda, a resposta nova vai para o profissional e para o perfil', async ({ cenario, entrarComo }) => {
  const { profissional, pagina, perfilSalvo, enviados } = await preparar({ cenario, entrarComo }, { perfil: { ...SAUDE, fumo: 'Parei de fumar' } });
  await abrirFormulario(pagina, profissional);
  await responderMotivoMedico(pagina);
  await mudou(pagina).click();
  await expect(pagina.getByLabel('Quais remédios?')).toHaveValue('Metformina');
  await pagina.getByLabel('Toma algum remédio todos os dias?').selectOption('nao');
  await expect(pagina.getByLabel(ATUALIZAR)).toBeChecked();
  await enviarFormulario(pagina);

  const semRemedio = { ...SAUDE, medicamentos: 'nao' };
  delete semRemedio.medicamentosDetalhe;
  expect((await enviados())[0].saudeGeral).toEqual(semRemedio);
  expect(await perfilSalvo()).toEqual({ ...semRemedio, fumo: 'Parei de fumar' });
});

test('psicologia: cinco respostas bastam, e o psicólogo não recebe o resto do perfil', async ({ cenario, entrarComo }) => {
  const { profissional, pagina, perfilSalvo, enviados } = await preparar({ cenario, entrarComo }, { tipoProfissional: 'psicologo', perfil: SAUDE });
  await abrirFormulario(pagina, profissional);
  await expect(pagina.locator('form [required]')).toHaveCount(4);
  await expect(pagina.getByLabel('Nível de ansiedade')).toHaveCount(0);
  await expect(pagina.getByRole('group', { name: 'Sua saúde' })).not.toContainText('Dipirona');
  await responderPsicologia(pagina);
  await continuaIgual(pagina).click();
  await contarMais(pagina);
  await pagina.getByLabel('Nível de ansiedade').selectOption('leve');
  await enviarFormulario(pagina);

  const [enviado] = await enviados();
  expect(enviado.saudeGeral).toEqual({ medicamentos: 'sim', medicamentosDetalhe: 'Metformina' });
  expect(enviado.saudeEmocional).toEqual({ nivelAnsiedade: 'leve' });
  expect(JSON.stringify(enviado)).not.toContain('Dipirona');
  expect(await perfilSalvo()).toEqual(SAUDE);
});

test('o que foi digitado volta se a pessoa sair da página, e some ao enviar', async ({ cenario, entrarComo }) => {
  const { profissional, pagina } = await preparar({ cenario, entrarComo }, { tipoProfissional: 'psicologo' });
  const rascunhos = () => pagina.evaluate(() => Object.keys(localStorage).filter((chave) => chave.startsWith('rascunho_')).length);
  const motivo = pagina.getByLabel('O que te trouxe a buscar atendimento psicológico?');
  await abrirFormulario(pagina, profissional);
  await motivo.fill('Estou dormindo mal');
  await expect.poll(rascunhos).toBe(1);
  await pagina.getByRole('button', { name: 'Início', exact: true }).first().click();

  await abrirFormulario(pagina, profissional);
  await expect(motivo).toHaveValue('Estou dormindo mal');
  await pagina.getByRole('button', { name: 'Começar do zero' }).click();
  await expect(motivo).toHaveValue('');
  expect(await rascunhos()).toBe(0);

  await responderPsicologia(pagina);
  await pagina.getByLabel('Toma algum remédio todos os dias?').selectOption('nao');
  await expect.poll(rascunhos).toBe(1);
  await enviarFormulario(pagina);
  expect(await rascunhos()).toBe(0);
});

test('sair da conta apaga o rascunho do aparelho', async ({ cenario, entrarComo }) => {
  const { profissional, pagina } = await preparar({ cenario, entrarComo }, { tipoProfissional: 'psicologo' });
  const rascunhos = () => pagina.evaluate(() => Object.keys(localStorage).filter((chave) => chave.startsWith('rascunho_')).length);
  await abrirFormulario(pagina, profissional);
  await pagina.getByLabel('O que te trouxe a buscar atendimento psicológico?').fill('Algo particular');
  await expect.poll(rascunhos).toBe(1);
  await pagina.goto('/conta');
  await pagina.getByRole('button', { name: 'Sair da conta' }).click();
  await expect.poll(rascunhos).toBe(0);
});

test('em Conta, a pessoa preenche, muda e apaga o perfil', async ({ cenario, entrarComo }) => {
  const { pagina, perfilSalvo } = await preparar({ cenario, entrarComo });
  await pagina.goto('/conta');
  const cartao = pagina.getByRole('region', { name: 'Minha saúde' });
  await cartao.getByRole('button', { name: 'Preencher' }).click();
  await cartao.getByLabel('Tem alergia a remédio, látex, alimento ou outra coisa?').selectOption('sim');
  await cartao.getByLabel('Alergia a quê?').fill('Látex');
  await cartao.getByRole('button', { name: 'Guardar' }).click();
  await expect(cartao).toContainText('Látex');
  expect(await perfilSalvo()).toEqual({ alergias: 'sim', alergiasDetalhe: 'Látex' });

  await cartao.getByRole('button', { name: 'Mudar respostas' }).click();
  await cartao.getByLabel('Alergia a quê?').fill('Látex e camarão');
  await cartao.getByRole('button', { name: 'Guardar' }).click();
  await expect(cartao).toContainText('Látex e camarão');

  await cartao.getByRole('button', { name: 'Apagar' }).click();
  await cartao.getByRole('button', { name: 'Sim, apagar' }).click();
  await expect(cartao.getByRole('button', { name: 'Preencher' })).toBeVisible();
  expect(await perfilSalvo()).toBeUndefined();
});

test('formulário de médico enviado antes do perfil continua legível', async ({ cenario, entrarComo }) => {
  const medico = await cenario.criarProfissional({ tipoProfissional: 'Cardiologista' });
  const ana = await cenario.criarPaciente();
  const id = await cenario.criarConsulta(ana, medico, { dia: daquiA(5) });
  const antigo = { medicamentosAlergias: { usaMedicamento: 'sim', medicamentosDetalhe: 'Losartana', alergiaMedicamento: 'nao' } };
  await cenario.consultar('INSERT INTO formularios (reserva_id, tipo_formulario, usuario_id, profissional_id, conteudo) VALUES (?, ?, ?, ?, ?)',
    [id, 'medico', ana.id, medico.id, JSON.stringify(antigo)]);

  const painel = await entrarComo(medico);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
  await expect(painel.getByText('Medicamentos e alergias')).toBeVisible();
  await expect(painel.getByText('Quais medicamentos?')).toBeVisible();
  await expect(painel.getByText('Losartana')).toBeVisible();
});
