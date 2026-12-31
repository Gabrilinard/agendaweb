import { daquiA, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas, enviarFormulario, pedirConsulta } from '../apoio/telasDoPaciente.js';
import { buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const PERGUNTAS_COM_NAO = [
  'Sente dor nos dentes ou gengiva?', 'Sangramento gengival?', 'Sensibilidade (frio / quente)?', 'Uso de fio dental',
  'Já fez tratamento de canal?', 'Uso de aparelho ortodôntico', 'Bruxismo (ranger os dentes)', 'Alergia a anestesia?',
  'Uso de medicamentos anticoagulantes', 'Problemas cardíacos', 'Já fez alguma cirurgia?', 'Toma algum remédio todos os dias?',
  'Tem alergia a remédio, látex, alimento ou outra coisa?',
];

const abrirFormulario = async ({ cenario, entrarComo }) => {
  const dentista = await cenario.criarProfissional({ tipoProfissional: 'dentista' });
  const ana = await cenario.criarPaciente();
  const pagina = await entrarComo(ana);
  await abrirAgendaDe(pagina, dentista);
  await pedirConsulta(pagina, { dia: daquiA(5), horario: '09:00' });
  const respostasSalvas = async () => {
    const [salvo] = await cenario.consultar('SELECT conteudo FROM formularios WHERE usuario_id = ?', [ana.id]);
    return salvo && JSON.parse(salvo.conteudo);
  };
  return { dentista, ana, pagina, respostasSalvas };
};

const marcar = (pagina, pergunta, opcao) => pagina.getByRole('group', { name: pergunta }).getByRole('checkbox', { name: opcao, exact: true });

// Quanto da resposta passa da borda do painel que rola, em pixels.
const larguraCortada = (resposta) => resposta.evaluate((elemento) => {
  let painel = elemento.parentElement;
  while (getComputedStyle(painel).overflowY !== 'auto') painel = painel.parentElement;
  return Math.max(0, Math.ceil(elemento.getBoundingClientRect().right - painel.getBoundingClientRect().right));
});

const responderObrigatorias = async (pagina) => {
  await pagina.getByLabel('Motivo da consulta').fill('Limpeza');
  await pagina.getByLabel('Frequência de escovação diária').selectOption('2x');
  await pagina.getByLabel('Última consulta ao dentista').fill(paraISO(daquiA(-200)));
  for (const pergunta of PERGUNTAS_COM_NAO) await pagina.getByLabel(pergunta).selectOption('nao');
  await marcar(pagina, 'Doenças ou condições de saúde', 'Nenhuma').check();
  await marcar(pagina, 'Próteses ou implantes', 'Nenhuma').check();
};

test('dentista recebe as respostas completas, com os nomes das perguntas', async ({ cenario, entrarComo }) => {
  const { dentista, ana, pagina, respostasSalvas } = await abrirFormulario({ cenario, entrarComo });
  await responderObrigatorias(pagina);
  await marcar(pagina, 'Doenças ou condições de saúde', 'Diabetes').check();
  await marcar(pagina, 'Doenças ou condições de saúde', 'Pressão alta').check();
  await marcar(pagina, 'Próteses ou implantes', 'Válvula no coração').check();
  await pagina.getByLabel('Já fez alguma cirurgia?').selectOption('sim');
  await pagina.getByLabel('Quais cirurgias e quando?').fill('Apendicite em 2019');
  await pagina.getByLabel('Toma algum remédio todos os dias?').selectOption('sim');
  await pagina.getByLabel('Quais remédios?').fill('Losartana');
  await pagina.getByLabel('Tem alergia a remédio, látex, alimento ou outra coisa?').selectOption('sim');
  await pagina.getByLabel('Alergia a quê?').fill('Látex');
  await marcar(pagina, /^Doenças na família/, 'Câncer').check();
  await pagina.getByLabel('Fuma?').selectOption('Parei de fumar');
  await pagina.getByLabel('Data de nascimento').fill('1990-05-20');
  await enviarFormulario(pagina);

  const { odontologia, saudeGeral, familiaEHabitos, sobreVoce } = await respostasSalvas();
  expect(odontologia).toMatchObject({ motivoConsulta: 'Limpeza', escovacaoFrequencia: '2x', problemasCardiacos: 'nao' });
  expect(saudeGeral).toEqual({
    comorbidades: ['Diabetes', 'Pressão alta'], proteses: ['Válvula no coração'],
    cirurgias: 'sim', cirurgiasDetalhe: 'Apendicite em 2019', medicamentos: 'sim', medicamentosDetalhe: 'Losartana',
    alergias: 'sim', alergiasDetalhe: 'Látex',
  });
  expect(familiaEHabitos).toEqual({ historicoFamiliar: ['Câncer'], fumo: 'Parei de fumar' });
  expect(sobreVoce).toEqual({ nascimento: '1990-05-20' });

  const painel = await entrarComo(dentista);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
  for (const texto of ['Saúde geral', 'Válvula no coração', 'Quais remédios?', 'Losartana', '20/05/1990', '2x ao dia']) {
    await expect(painel.getByText(texto, { exact: true })).toBeVisible();
  }

  expect(await larguraCortada(painel.getByText(/^Tem alergia a remédio/).locator('+ span'))).toBe(0);

  await abrirMinhasConsultas(pagina);
  await pagina.getByRole('button', { name: 'Formulário' }).click();
  await expect(pagina.getByText('Saúde geral › Doenças ou condições de saúde')).toBeVisible();
  await expect(pagina.getByText('Diabetes, Pressão alta')).toBeVisible();
});

test('só com as perguntas obrigatórias já dá para enviar', async ({ cenario, entrarComo }) => {
  const { pagina, respostasSalvas } = await abrirFormulario({ cenario, entrarComo });
  await responderObrigatorias(pagina);
  await enviarFormulario(pagina);

  const salvas = await respostasSalvas();
  expect(salvas.saudeGeral).toEqual({ comorbidades: ['Nenhuma'], proteses: ['Nenhuma'], cirurgias: 'nao', medicamentos: 'nao', alergias: 'nao' });
  expect(salvas).not.toHaveProperty('sobreVoce');
});

test('não envia sem responder sobre doenças, e "Nenhuma" desmarca as outras', async ({ cenario, entrarComo }) => {
  const { ana, pagina } = await abrirFormulario({ cenario, entrarComo });
  await responderObrigatorias(pagina);
  const doenca = (nome) => marcar(pagina, 'Doenças ou condições de saúde', nome);
  await doenca('Nenhuma').uncheck();
  await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
  await expect(pagina.getByText('Informe se tem alguma doença ou condição de saúde.')).toBeVisible();
  expect(await cenario.consultar('SELECT id FROM reservas WHERE usuario_id = ?', [ana.id])).toEqual([]);

  await doenca('Diabetes').check();
  await doenca('Nenhuma').check();
  await expect(doenca('Diabetes')).not.toBeChecked();
  await doenca('Epilepsia').check();
  await expect(doenca('Nenhuma')).not.toBeChecked();
});

test('se o envio falhar, tentar de novo não marca a consulta duas vezes', async ({ cenario, entrarComo }) => {
  const { ana, pagina } = await abrirFormulario({ cenario, entrarComo });
  await responderObrigatorias(pagina);
  await pagina.route('**/formularios', (rota) => rota.abort(), { times: 1 });
  await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
  await expect(pagina.getByText('Erro ao enviar o formulário. Tente novamente.')).toBeVisible();
  await enviarFormulario(pagina);
  expect(await cenario.consultar('SELECT id FROM reservas WHERE usuario_id = ?', [ana.id])).toHaveLength(1);
});

test('formulário de dentista enviado antes desta mudança continua legível', async ({ cenario, entrarComo }) => {
  const dentista = await cenario.criarProfissional({ tipoProfissional: 'dentista' });
  const ana = await cenario.criarPaciente();
  const id = await cenario.criarConsulta(ana, dentista, { dia: daquiA(5) });
  const antigo = { tipoProfissional: 'dentista', odontologia: { motivoConsulta: 'Dor antiga', anticoagulantes: 'nao', anticoagulantesDetalhe: '' } };
  await cenario.consultar('INSERT INTO formularios (reserva_id, tipo_formulario, usuario_id, profissional_id, conteudo) VALUES (?, ?, ?, ?, ?)',
    [id, 'dentista', ana.id, dentista.id, JSON.stringify(antigo)]);

  const painel = await entrarComo(dentista);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
  await expect(painel.getByText('Dor antiga')).toBeVisible();
  await expect(painel.getByText('Uso de medicamentos anticoagulantes:')).toBeVisible();
});
