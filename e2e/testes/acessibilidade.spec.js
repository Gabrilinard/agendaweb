import { esperarSemBarreiras } from '../apoio/acessibilidade.js';
import { daquiA, paraISO } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { linkDePresenca } from '../apoio/presenca.js';
import { abrirAgendaDe, abrirMinhasConsultas, contarMais, pedirConsulta } from '../apoio/telasDoPaciente.js';
import { abrirNoPainel } from '../apoio/telasDoProfissional.js';

test('telas de entrada não têm barreiras', async ({ page }) => {
  for (const [caminho, texto] of [['/', 'Agende Aqui'], ['/entrar', 'Entrar'], ['/registrar', 'Registrar-se'], ['/registrar?tipo=profissional', 'Registrar-se'], ['/EsqueciSenha', 'senha']]) {
    await page.goto(caminho);
    await expect(page.getByText(new RegExp(texto, 'i')).filter({ visible: true }).first()).toBeVisible();
    await esperarSemBarreiras(page, caminho);
  }
});

test('o caminho do paciente não tem barreiras', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  for (const status of ['pendente', 'confirmado', 'aguardando_confirmacao_paciente']) {
    await cenario.criarConsulta(ana, paula, { dia: daquiA(3), status });
  }
  const confirmada = await cenario.criarConsulta(ana, paula, { dia: daquiA(3), horario: '10:00', status: 'confirmado' });
  const pagina = await entrarComo(ana);
  await expect(pagina.getByText('Complete seu perfil')).toBeVisible();
  await esperarSemBarreiras(pagina, 'início');
  await pagina.goto(linkDePresenca({ id: confirmada, dia: paraISO(daquiA(3)), horario: '10:00' }));
  await expect(pagina.getByRole('heading', { name: 'Presença confirmada!' })).toBeVisible();
  await esperarSemBarreiras(pagina, 'confirmar presença');
  await abrirMinhasConsultas(pagina);
  await expect(pagina.getByText('Aguardando confirmação')).toBeVisible();
  await esperarSemBarreiras(pagina, 'minhas consultas');
  await pagina.goto('/Conta');
  await expect(pagina.getByText('Minha saúde').first()).toBeVisible();
  await esperarSemBarreiras(pagina, 'conta');

  await abrirAgendaDe(pagina, paula);
  await esperarSemBarreiras(pagina, 'agendar');
  await pagina.getByRole('button', { name: '⚡ Não pode esperar?' }).click();
  await esperarSemBarreiras(pagina, 'sintomas de alerta');
  await pagina.getByRole('button', { name: 'Não tenho nenhum destes sintomas' }).click();
  await esperarSemBarreiras(pagina, 'pedido de urgência');
  await pagina.getByRole('dialog').getByRole('button', { name: '← Voltar' }).click();

  await pedirConsulta(pagina, { dia: daquiA(5), horario: '09:00' });
  await contarMais(pagina);
  await esperarSemBarreiras(pagina, 'formulário');
});

test('o painel do profissional não tem barreiras', async ({ cenario, entrarComo }) => {
  const paula = await cenario.criarProfissional();
  const ana = await cenario.criarPaciente();
  await cenario.criarConsulta(ana, paula, { dia: daquiA(2) });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(0), horario: '23:00', status: 'confirmado' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(-2), status: 'confirmado' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(4), status: 'liberado' });
  await cenario.criarConsulta(await cenario.criarPaciente({ nome: 'Bia' }), paula, { dia: daquiA(9), status: 'confirmado' });
  await cenario.criarConsulta(ana, paula, { dia: daquiA(0), horario: '23:59', is_urgente: 1, descricao_urgencia: 'Torci o pé', modalidade_urgencia: 'paciente_escolhe' });

  const painel = await entrarComo(paula);
  await expect(painel.getByText('Torci o pé')).toBeVisible();
  await esperarSemBarreiras(painel, 'início do painel');
  for (const tela of ['Agenda', 'Editar Horários', 'Criar Consulta', 'Solicitações', 'Urgências', 'Vagas', 'Histórico', 'Editar Mapa', 'Perfil']) {
    await abrirNoPainel(painel, tela);
    await painel.waitForLoadState('networkidle');
    await esperarSemBarreiras(painel, tela);
  }
});

test('dá para pedir urgência só com o teclado', async ({ cenario, entrarComo }) => {
  const pagina = await entrarComo(await cenario.criarPaciente());
  await abrirAgendaDe(pagina, await cenario.criarProfissional());
  const abrir = pagina.getByRole('button', { name: '⚡ Não pode esperar?' });
  await abrir.focus();
  await pagina.keyboard.press('Enter');

  const janela = pagina.getByRole('dialog', { name: 'Consulta urgente' });
  await expect(janela).toBeFocused();
  await pagina.keyboard.press('Shift+Tab');
  await expect(janela.getByRole('button', { name: '← Voltar' })).toBeFocused();
  await pagina.keyboard.press('Tab');
  await expect(janela.getByRole('button', { name: 'Fechar' })).toBeFocused();

  const semSintomas = janela.getByRole('button', { name: 'Não tenho nenhum destes sintomas' });
  await semSintomas.focus();
  await pagina.keyboard.press('Enter');
  const escolherDia = janela.getByRole('button', { name: /^Eu escolho o dia/ });
  await escolherDia.focus();
  await pagina.keyboard.press('Space');
  await expect(escolherDia).toHaveAttribute('aria-pressed', 'true');
  await expect(janela.getByLabel('Dia preferencial')).toBeVisible();

  await pagina.keyboard.press('Escape');
  await expect(janela).toHaveCount(0);
  await expect(abrir).toBeFocused();
});

test('ao trocar de página, o título e o foco acompanham', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Início · Agende Aqui');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Pular para o conteúdo' })).toBeFocused();
  await page.getByRole('button', { name: 'Profissionais', exact: true }).first().click();
  await expect(page).toHaveTitle('Profissionais · Agende Aqui');
  await expect(page.locator('main')).toBeFocused();
});
