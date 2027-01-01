import { expect } from '@playwright/test';
import { daquiA, paraExtenso, paraISO } from './datas.js';

const CATEGORIAS = {
  fisioterapeuta: /^Fisioterapeutas/,
  dentista: /^Dentistas/,
  nutricionista: /^Nutricionistas/,
  fonoaudiologo: /^Fonoaudiólogos/,
  psicologo: /^Psicólogos/,
};
const categoriaDe = ({ tipoProfissional }) => CATEGORIAS[tipoProfissional] || /^Médicos/;

export const escolherDia = async (tela, data) => {
  const dia = tela.locator(`.react-datepicker__day[aria-label*=", ${paraExtenso(data)}"]:not(.react-datepicker__day--outside-month)`);
  for (let mes = 0; mes < 3 && !(await dia.count()); mes += 1) {
    await tela.locator('.react-datepicker__navigation--next').click();
  }
  await dia.click();
};

export const abrirAgendaDe = async (pagina, profissional) => {
  await pagina.getByRole('button', { name: 'Profissionais', exact: true }).first().click();
  await pagina.getByRole('button', { name: categoriaDe(profissional) }).click();
  await pagina.getByPlaceholder('Buscar por nome ou subespecialidade...').fill(profissional.nomeCompleto);
  await expect(pagina.getByText('1 profissional encontrado')).toBeVisible();
  await pagina.getByRole('button', { name: 'Ver agenda →' }).click();
  await expect(pagina.getByRole('heading', { name: 'Agendar consulta' })).toBeVisible();
  // Só com a agenda carregada o calendário para de trocar de mês sozinho.
  await expect(pagina.getByRole('button', { name: /^Online/ })).toBeVisible();
};

export const pedirConsulta = async (pagina, { dia, horario }) => {
  await pagina.getByRole('button', { name: /^Online/ }).click();
  await escolherDia(pagina, dia);
  await pagina.getByRole('button', { name: horario, exact: true }).click();
  await pagina.getByRole('button', { name: 'Solicitar e preencher formulário →' }).click();
};

const respostaPara = async (campo) => {
  const tipo = await campo.getAttribute('type');
  if (tipo === 'date') return paraISO(daquiA(-30));
  if (tipo === 'number') return (await campo.getAttribute('max')) === '10' ? '5' : '70';
  return 'Resposta de teste';
};

export const contarMais = (pagina) => pagina.getByRole('button', { name: 'Contar mais (opcional)' }).click();

// Serve para o formulário de qualquer profissão: responde tudo, até o que é opcional.
export const preencherFormulario = async (pagina) => {
  const formulario = pagina.locator('form');
  await expect(formulario).toBeVisible();
  await contarMais(pagina);
  for (const lista of await formulario.locator('select:enabled').all()) {
    const opcoes = await lista.locator('option').evaluateAll((itens) => itens.map(({ value }) => value).filter(Boolean));
    await lista.selectOption(opcoes.at(-1));
  }
  for (const grupo of await formulario.locator('fieldset').all()) await grupo.getByRole('checkbox').first().check();
  for (const campo of await formulario.locator('textarea:enabled, input:enabled:not([type=file]):not([type=checkbox]):not([type=radio])').all()) {
    await campo.fill(await respostaPara(campo));
  }
};

export const enviarFormulario = async (pagina) => {
  await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
  await expect(pagina.getByText(/^Formulário .*enviado com sucesso!$/)).toBeVisible();
  await expect(pagina).toHaveURL(/minhas-consultas/);
};

export const abrirMinhasConsultas = async (pagina, aba = 'Próximas') => {
  await pagina.getByRole('button', { name: 'Minhas Consultas', exact: true }).first().click();
  await expect(pagina.getByRole('heading', { name: 'Minhas consultas' })).toBeVisible();
  await pagina.getByRole('button', { name: new RegExp(`^${aba}`) }).click();
};
