import { examePdf } from '../apoio/anexos.js';
import { daquiA } from '../apoio/datas.js';
import { expect, test } from '../apoio/fixtures.js';
import { abrirAgendaDe, enviarFormulario, pedirConsulta, preencherFormulario } from '../apoio/telasDoPaciente.js';

const FORMULARIOS = {
  fisioterapeuta: { tipo_formulario: 'saude_geral', tipo_atendimento: 'fisioterapia' },
  dentista: { tipo_formulario: 'dentista', tipo_atendimento: null },
  nutricionista: { tipo_formulario: 'nutricionista', tipo_atendimento: null },
  fonoaudiologo: { tipo_formulario: 'saude_geral', tipo_atendimento: 'fonoaudiologia' },
  psicologo: { tipo_formulario: 'psicologia', tipo_atendimento: 'psicologia' },
  Cardiologista: { tipo_formulario: 'saude_geral', tipo_atendimento: 'medico' },
};

for (const [tipoProfissional, tipos] of Object.entries(FORMULARIOS)) {
  test(`se o envio falhar, tentar de novo não marca a consulta duas vezes: ${tipoProfissional}`, async ({ cenario, entrarComo }) => {
    const profissional = await cenario.criarProfissional({ tipoProfissional });
    const ana = await cenario.criarPaciente();
    const pagina = await entrarComo(ana);
    await abrirAgendaDe(pagina, profissional);
    await pedirConsulta(pagina, { dia: daquiA(5), horario: '09:00' });
    await preencherFormulario(pagina);
    await pagina.locator('input[type=file]').setInputFiles(examePdf);
    await expect(pagina.getByText(examePdf.name)).toBeVisible();

    await pagina.route('**/formularios', (rota) => rota.abort(), { times: 1 });
    await pagina.getByRole('button', { name: 'Enviar Formulário' }).click();
    await expect(pagina.getByText('Erro ao enviar o formulário. Tente novamente.')).toBeVisible();
    await enviarFormulario(pagina);

    const reservas = await cenario.consultar('SELECT id FROM reservas WHERE usuario_id = ?', [ana.id]);
    expect(reservas).toHaveLength(1);
    const formularios = await cenario.consultar(
      'SELECT reserva_id, tipo_formulario, tipo_atendimento FROM formularios WHERE usuario_id = ?', [ana.id],
    );
    expect(formularios).toEqual([{ reserva_id: reservas[0].id, ...tipos }]);
  });
}
