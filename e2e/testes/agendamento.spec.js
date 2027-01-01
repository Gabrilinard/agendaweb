import { documentoWord, examePdf, pdfGrandeDemais } from '../apoio/anexos.js';
import { daquiA, paraISO } from '../apoio/datas.js';
import { esperarEmail } from '../apoio/emails.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, abrirMinhasConsultas, enviarFormulario, pedirConsulta, preencherFormulario } from '../apoio/telasDoPaciente.js';
import { buscarSolicitacao } from '../apoio/telasDoProfissional.js';

const PROFISSOES = ['fisioterapeuta', 'dentista', 'nutricionista', 'fonoaudiologo', 'psicologo', 'Cardiologista'];

for (const tipoProfissional of PROFISSOES) {
  test(`paciente marca consulta e preenche o formulário: ${tipoProfissional}`, async ({ cenario, entrarComo }) => {
    const profissional = await cenario.criarProfissional({ tipoProfissional });
    const ana = await cenario.criarPaciente();
    const pagina = await entrarComo(ana);

    await abrirAgendaDe(pagina, profissional);
    await pedirConsulta(pagina, { dia: daquiA(5), horario: '09:00' });
    await preencherFormulario(pagina);
    await enviarFormulario(pagina);

    await expect(pagina.getByText('Aguardando confirmação')).toBeVisible();
    const [reserva] = await cenario.consultar('SELECT dia, horario, status, profissional_id FROM reservas WHERE usuario_id = ?', [ana.id]);
    expect(reserva).toEqual({ dia: paraISO(daquiA(5)), horario: '09:00', status: 'pendente', profissional_id: profissional.id });
    await esperarEmail(ana, /Recebemos seu pedido/);
  });
}

test('profissional lê o formulário, abre o exame e confirma a consulta', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();

  const telaDaAna = await entrarComo(ana);
  await abrirAgendaDe(telaDaAna, paula);
  await pedirConsulta(telaDaAna, { dia: daquiA(5), horario: '10:00' });
  await preencherFormulario(telaDaAna);
  await telaDaAna.locator('input[type=file]').setInputFiles(examePdf);
  await expect(telaDaAna.getByText(examePdf.name)).toBeVisible();
  await enviarFormulario(telaDaAna);

  const painel = await entrarComo(paula);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Ver formulário' }).click();
  await expect(painel.getByText('Resposta de teste').first()).toBeVisible();
  const exame = await painel.request.get(await painel.getByRole('link', { name: 'Ver / baixar arquivo' }).getAttribute('href'));
  expect(exame.status()).toBe(200);
  expect(await exame.body()).toEqual(examePdf.buffer);
  await painel.getByRole('button', { name: 'Fechar formulário' }).click();

  await painel.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await expect(painel.getByRole('button', { name: 'Tirar confirmação' })).toBeVisible();

  await telaDaAna.getByRole('button', { name: 'Início', exact: true }).first().click();
  await telaDaAna.getByRole('button', { name: 'Minhas Consultas', exact: true }).first().click();
  await expect(telaDaAna.getByText('Confirmada', { exact: true })).toBeVisible();
});

test('formulário recusa arquivo Word e arquivo com mais de 10 MB', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, paula);
  await pedirConsulta(pagina, { dia: daquiA(5), horario: '09:00' });

  const anexo = pagina.locator('input[type=file]');
  await anexo.setInputFiles(documentoWord);
  await expect(pagina.getByText('Envie um arquivo PDF, JPG ou PNG.')).toBeVisible();
  await anexo.setInputFiles(pdfGrandeDemais);
  await expect(pagina.getByText('O arquivo deve ter no máximo 10 MB.')).toBeVisible();
});

test('confirmar um pedido nega os outros do mesmo horário', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  const bia = await cenario.criarPaciente({ nome: 'Bia' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(5) });
  await cenario.criarConsulta(bia, paula, { dia: daquiA(5) });

  const painel = await entrarComo(paula);
  await buscarSolicitacao(painel, ana);
  await painel.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await expect(painel.getByRole('button', { name: 'Tirar confirmação' })).toBeVisible();

  await esperarEmail(bia, /negad|recusad|não/i);
  const telaDaBia = await entrarComo(bia);
  await abrirMinhasConsultas(telaDaBia, 'Canceladas');
  await expect(telaDaBia.getByText(paula.nomeCompleto)).toBeVisible();
});
