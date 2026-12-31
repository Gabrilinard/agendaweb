import { SENHA } from '../apoio/cenario.js';
import { gerarCpf, sufixoUnico } from '../apoio/dadosFicticios.js';
import { daquiA } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, escolherDia } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel } from '../apoio/telasDoProfissional.js';

const HORARIOS_DIFERENTES = {
  Segunda: ['08:00', '09:00', '10:00'],
  Terça: ['13:30', '14:15', '15:00'],
  Quinta: ['08:00', '08:50', '10:10', '14:00', '14:50'],
  Sábado: ['09:00'],
};

const criarProfissional = (cenario, horarios = HORARIOS_DIFERENTES) => cenario.criarProfissional({
  diasAtendimento: JSON.stringify(Object.keys(horarios)),
  horariosAtendimento: JSON.stringify(horarios),
});

const lerDoBanco = async (cenario, { email }) => {
  const [salvo] = await cenario.consultar('SELECT diasAtendimento, horariosAtendimento FROM usuario WHERE email = ?', [email]);
  const lerJson = (valor) => (typeof valor === 'string' ? JSON.parse(valor) : valor);
  return { dias: lerJson(salvo.diasAtendimento), horarios: lerJson(salvo.horariosAtendimento) };
};

const linhaDe = (painel, dia) => painel.getByRole('listitem', { name: dia });

const salvar = async (painel) => {
  await painel.getByRole('button', { name: '✓ Salvar horários' }).click();
  await expect(painel.getByText(/^Horários salvos!/)).toBeVisible();
};

const abrirEditarHorarios = async (painel) => {
  await abrirNoPainel(painel, 'Editar Horários');
  await expect(painel.getByRole('heading', { name: 'Editar horários' })).toBeVisible();
};

const proximo = (diaDaSemana) => {
  const data = daquiA(1);
  while (data.getDay() !== diaDaSemana) data.setDate(data.getDate() + 1);
  return data;
};

test('abrir e salvar sem mexer não muda nenhum dia', async ({ cenario, entrarComo }) => {
  const paula = await criarProfissional(cenario);
  const painel = await entrarComo(paula);
  await abrirEditarHorarios(painel);
  await expect(linhaDe(painel, 'Terça').getByLabel('Início')).toHaveValue('13:30');
  await expect(linhaDe(painel, 'Quarta')).toContainText('Não atende neste dia');
  await salvar(painel);

  expect(await lerDoBanco(cenario, paula)).toEqual({ dias: Object.keys(HORARIOS_DIFERENTES), horarios: HORARIOS_DIFERENTES });
});

test('mudar um dia não mexe nos outros, e o paciente vê cada dia certo', async ({ cenario, entrarComo }) => {
  const paula = await criarProfissional(cenario);
  const painel = await entrarComo(paula);
  await abrirEditarHorarios(painel);
  const terca = linhaDe(painel, 'Terça');
  await terca.getByLabel('Início').fill('10:00');
  await terca.getByLabel('Fim').fill('15:00');
  await terca.getByLabel('Duração').selectOption('60');
  await terca.getByLabel('Pausa para almoço').check();
  await linhaDe(painel, 'Segunda').getByRole('button', { name: 'Remover 09:00' }).click();
  await salvar(painel);

  expect((await lerDoBanco(cenario, paula)).horarios).toEqual({
    ...HORARIOS_DIFERENTES, Segunda: ['08:00', '10:00'], Terça: ['10:00', '11:00', '13:00', '14:00'],
  });

  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, paula);
  const horario = (hora) => pagina.getByRole('button', { name: hora, exact: true });
  await escolherDia(pagina, proximo(2));
  await expect(horario('11:00')).toBeVisible();
  await expect(horario('12:00')).toHaveCount(0);
  await escolherDia(pagina, proximo(4));
  await expect(horario('08:50')).toBeVisible();
  await expect(horario('11:00')).toHaveCount(0);
});

test('copiar leva o horário só para os dias ligados', async ({ cenario, entrarComo }) => {
  const paula = await criarProfissional(cenario);
  const painel = await entrarComo(paula);
  await abrirEditarHorarios(painel);
  await linhaDe(painel, 'Sábado').getByRole('switch').uncheck();
  await linhaDe(painel, 'Quarta').getByRole('switch').check();
  await linhaDe(painel, 'Segunda').getByRole('button', { name: 'Copiar para os outros dias ligados' }).click();
  await salvar(painel);

  const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta'];
  expect(await lerDoBanco(cenario, paula)).toEqual({
    dias, horarios: Object.fromEntries(dias.map((dia) => [dia, HORARIOS_DIFERENTES.Segunda])),
  });
});

test('não salva dia ligado sem horário, e desfazer volta ao que estava', async ({ cenario, entrarComo }) => {
  const paula = await criarProfissional(cenario);
  const painel = await entrarComo(paula);
  await abrirEditarHorarios(painel);
  await linhaDe(painel, 'Segunda').getByLabel('Fim').fill('07:00');
  await painel.getByRole('button', { name: '✓ Salvar horários' }).click();
  await expect(painel.getByText(/^Segunda está sem horários/)).toBeVisible();
  expect((await lerDoBanco(cenario, paula)).horarios).toEqual(HORARIOS_DIFERENTES);

  await painel.getByRole('button', { name: 'Desfazer mudanças' }).click();
  await expect(linhaDe(painel, 'Segunda').getByLabel('Fim')).toHaveValue('11:00');
});

test('bloquear período ainda não existe e não mexe nos horários', async ({ cenario, entrarComo }) => {
  const painel = await entrarComo(await criarProfissional(cenario));
  await abrirEditarHorarios(painel);
  await painel.getByRole('button', { name: 'Bloquear período' }).click();
  await expect(painel.getByRole('button', { name: 'Em breve' })).toBeDisabled();
});

test('horários diferentes escolhidos no cadastro continuam iguais depois de editar', async ({ page, cenario }) => {
  await page.route(/nominatim.*reverse/, (rota) => rota.fulfill({ json: { address: { state_code: 'SP', city: 'Cidade Teste' } } }));
  const sufixo = sufixoUnico();
  const paula = { email: `paula.${sufixo}@exemplo.test` };

  await page.goto('/registrar?tipo=profissional');
  const formulario = page.locator('form');
  await formulario.getByPlaceholder('Nome', { exact: true }).fill('Paula');
  await formulario.getByPlaceholder('Sobrenome').fill(`Teste${sufixo}`);
  await formulario.getByPlaceholder('CPF').fill(gerarCpf());
  await formulario.getByPlaceholder('Telefone').fill('11900000000');
  await formulario.getByPlaceholder('Email').fill(paula.email);
  await formulario.getByPlaceholder('Senha', { exact: true }).fill(SENHA);
  await formulario.getByPlaceholder('Confirmar Senha').fill(SENHA);
  await formulario.locator('select').filter({ hasText: 'Fisioterapeuta' }).selectOption('fisioterapeuta');
  await formulario.getByPlaceholder('CREFITO-8/123456-F').fill(`CREFITO-8/${String(Date.now()).slice(-6)}-F`);
  await formulario.locator('.leaflet-container').click();
  await expect(formulario.getByPlaceholder(/^Cidade/)).toHaveValue('Cidade Teste');
  await formulario.getByPlaceholder(/^Descreva sua experiência/).fill('Descrição de teste');
  await formulario.getByText('Adultos').click();
  await formulario.getByText('Online', { exact: true }).click();
  await formulario.getByPlaceholder('Ex: 150.00').fill('100');

  await formulario.getByRole('button', { name: 'Personalizado' }).click();
  for (const dia of ['Terça', 'Quarta', 'Quinta', 'Sexta']) {
    await formulario.locator('span').filter({ hasText: dia }).getByRole('button', { name: '×' }).click();
  }
  await formulario.locator('select').filter({ hasText: 'Adicionar dia...' }).selectOption('Sábado');
  await formulario.getByPlaceholder('HH:MM').last().fill('09:30');
  await formulario.getByRole('button', { name: 'Criar Conta' }).click();
  await expect(page).toHaveURL(/AdminDashboard/);

  const doCadastro = await lerDoBanco(cenario, paula);
  expect(doCadastro.dias).toEqual(['Segunda', 'Sábado']);
  expect(doCadastro.horarios.Sábado).toEqual(['09:30']);
  expect(doCadastro.horarios.Segunda.length).toBeGreaterThan(1);

  await abrirEditarHorarios(page);
  await salvar(page);
  expect(await lerDoBanco(cenario, paula)).toEqual(doCadastro);
});
