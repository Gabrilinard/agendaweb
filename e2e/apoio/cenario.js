import { credenciaisDoBanco, pacoteDaApi, BANCO, JWT_SECRET } from '../ambiente.js';
import { gerarCpf, sufixoUnico } from './dadosFicticios.js';
import { paraISO } from './datas.js';

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
export const HORARIOS = ['08:00', '09:00', '10:00', '14:00', '15:00'];
export const SENHA = 'Senha123';

export const conectar = () => pacoteDaApi('mysql2/promise').createPool({
  ...credenciaisDoBanco(), database: BANCO, connectionLimit: 2,
});

// Cria os dados de cada teste direto no banco. Cada teste tem as próprias pessoas,
// então eles podem rodar ao mesmo tempo sem um mexer no outro.
export const criarCenario = (banco) => {
  const inserir = async (tabela, dados) => {
    const [{ insertId }] = await banco.query('INSERT INTO ?? SET ?', [tabela, dados]);
    return insertId;
  };

  const criarUsuario = async (dados) => {
    const sufixo = sufixoUnico();
    const usuario = {
      sobrenome: `Teste${sufixo}`,
      email: `${dados.nome}.${sufixo}@exemplo.test`.toLowerCase(),
      telefone: '(11) 90000-0000',
      cpf: gerarCpf(),
      senha: pacoteDaApi('bcryptjs').hashSync(SENHA, 4),
      genero: 'feminino',
      ...dados,
    };
    const id = await inserir('usuario', usuario);
    const token = pacoteDaApi('jsonwebtoken').sign({ id }, JWT_SECRET, { expiresIn: '1h' });
    return { ...usuario, id, token, nomeCompleto: `${usuario.nome} ${usuario.sobrenome}` };
  };

  return {
    consultar: async (sql, valores) => (await banco.query(sql, valores))[0],

    criarPaciente: (dados) => criarUsuario({ nome: 'Ana', tipoUsuario: 'paciente', tipoProfissional: null, ...dados }),

    criarProfissional: (dados) => criarUsuario({
      nome: 'Paula',
      tipoUsuario: 'profissional',
      tipoProfissional: 'fisioterapeuta',
      modalidade: 'online,presencial',
      valorOnline: 100,
      valorPresencial: 150,
      publicoAtendido: 'Adultos',
      diasAtendimento: JSON.stringify(DIAS_SEMANA),
      horariosAtendimento: JSON.stringify(Object.fromEntries(DIAS_SEMANA.map((dia) => [dia, HORARIOS]))),
      aceitandoConsultas: 1,
      situacaoRegistro: 'verificado',
      ...dados,
    }),

    criarPerfilDeSaude: (paciente, respostas) => inserir('perfil_saude', {
      usuario_id: paciente.id, respostas: JSON.stringify(respostas), consentimento_em: new Date(), atualizado_em: new Date(),
    }),

    criarExame: (paciente, dados) => inserir('documentos_paciente', {
      usuario_id: paciente.id, arquivo: '/uploads/nao-existe.pdf', criado_em: new Date(), ...dados,
    }),

    criarFormulario: (reservaId, paciente, profissional, conteudo) => inserir('formularios', {
      reserva_id: reservaId, tipo_formulario: 'saude_geral', usuario_id: paciente.id, profissional_id: profissional.id, conteudo: JSON.stringify(conteudo),
    }),

    criarConsulta: async (paciente, profissional, { dia, ...dados }) => inserir('reservas', {
      nome: paciente.nome,
      sobrenome: paciente.sobrenome,
      email: paciente.email,
      telefone: paciente.telefone,
      usuario_id: paciente.id,
      profissional_id: profissional.id,
      dia: paraISO(dia),
      horario: '09:00',
      horarioFinal: '10:00',
      qntd_pessoa: 1,
      status: 'pendente',
      modalidade: 'online',
      valor: '100',
      ...dados,
    }),
  };
};
