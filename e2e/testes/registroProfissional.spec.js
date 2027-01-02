import { esperarSemBarreiras } from '../apoio/acessibilidade.js';
import { esperarEmail } from '../apoio/emails.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe } from '../apoio/telasDoPaciente.js';

let sequencia = 0;
const numeroNovo = () => { sequencia += 1; return `CREFITO-8/${String(Date.now() + sequencia).slice(-6)}-F`; };
const criarPendente = (cenario, dados) => cenario.criarProfissional({ situacaoRegistro: 'em_verificacao', numeroConselho: numeroNovo(), ...dados });
const criarAdministrador = (cenario) => cenario.criarPaciente({ nome: 'Rita', administrador: 1 });
const situacaoDe = async (cenario, { id }) => (await cenario.consultar('SELECT situacaoRegistro FROM usuario WHERE id = ?', [id]))[0].situacaoRegistro;

const abrirConferencia = async (pagina) => {
  await pagina.getByRole('navigation', { name: 'Principal' }).getByRole('button', { name: 'Verificar' }).click();
  await expect(pagina.getByRole('heading', { name: 'Verificar profissionais' })).toBeVisible();
};
const cartaoDe = (pagina, { nomeCompleto }) => pagina.getByRole('listitem').filter({ has: pagina.getByRole('heading', { name: nomeCompleto }) });
const procurar = async (pagina, { nomeCompleto }) => {
  await pagina.goto('/profissionais');
  await pagina.getByRole('button', { name: 'Fisioterapeuta' }).click();
  await pagina.getByPlaceholder('Buscar por nome ou subespecialidade...').fill(nomeCompleto);
};
const avisoDe = (painel) => painel.getByRole('status', { name: 'Situação do seu registro' });

test('o administrador aprova, e o profissional passa a aparecer para os pacientes', async ({ cenario, entrarComo }) => {
  const paula = await criarPendente(cenario);
  const ana = await entrarComo(await cenario.criarPaciente());
  await procurar(ana, paula);
  await expect(ana.getByText(/^(0|Nenhum) profissiona/).first()).toBeVisible();

  const painel = await entrarComo(paula);
  await expect(avisoDe(painel)).toContainText('em verificação');

  const conferencia = await entrarComo(await criarAdministrador(cenario));
  await abrirConferencia(conferencia);
  await expect(cartaoDe(conferencia, paula).getByRole('link', { name: /site do COFFITO/ })).toBeVisible();
  await esperarSemBarreiras(conferencia, 'verificar profissionais');
  await cartaoDe(conferencia, paula).getByRole('button', { name: 'Aprovar' }).click();
  await expect(cartaoDe(conferencia, paula)).toHaveCount(0);
  await esperarEmail(paula, /registro foi verificado/);

  await painel.reload();
  await expect(painel.getByRole('button', { name: /^Solicitações/ })).toBeVisible();
  await expect(avisoDe(painel)).toHaveCount(0);
  await ana.reload();
  await abrirAgendaDe(ana, paula);
});

test('recusado vê o motivo, corrige o número e volta para a conferência', async ({ cenario, entrarComo }) => {
  const paula = await criarPendente(cenario);
  const conferencia = await entrarComo(await criarAdministrador(cenario));
  await abrirConferencia(conferencia);
  await cartaoDe(conferencia, paula).getByRole('button', { name: 'Recusar' }).click();
  await cartaoDe(conferencia, paula).getByLabel('O que o profissional precisa corrigir?').fill('Número não encontrado');
  await cartaoDe(conferencia, paula).getByRole('button', { name: 'Enviar recusa' }).click();
  await esperarEmail(paula, /Não conseguimos verificar/);

  const painel = await entrarComo(paula);
  await expect(avisoDe(painel)).toContainText('Número não encontrado');
  await esperarSemBarreiras(painel, 'aviso de registro');
  await avisoDe(painel).getByLabel('Número do conselho').fill(numeroNovo());
  await avisoDe(painel).getByRole('button', { name: 'Corrigir número' }).click();
  await expect(avisoDe(painel)).toContainText('em verificação');
  expect(await situacaoDe(cenario, paula)).toBe('em_verificacao');
});

test('quem não é administrador não vê os dados nem o link', async ({ cenario, entrarComo }) => {
  const paula = await criarPendente(cenario);
  const ana = await entrarComo(await cenario.criarPaciente());
  await expect(ana.getByRole('button', { name: 'Verificar', exact: true })).toHaveCount(0);
  await ana.goto('/verificar-profissionais');
  await expect(ana.getByRole('alert').filter({ hasText: 'Só administradores' })).toBeVisible();
  await expect(ana.getByText(paula.nomeCompleto)).toHaveCount(0);
});
