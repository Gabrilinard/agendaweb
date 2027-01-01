const temConteudo = (valor) => Boolean(String(valor ?? '').trim());

const lerObjeto = (valor) => {
  try { return (typeof valor === 'string' ? JSON.parse(valor) : valor) || {}; } catch { return {}; }
};

const VALOR_DA_MODALIDADE = { presencial: 'valorPresencial', online: 'valorOnline', domiciliar: 'valorDomiciliar' };

const temPrecos = (dados) => {
  const modalidades = String(dados.modalidade || '').split(',').filter((nome) => VALOR_DA_MODALIDADE[nome]);
  return modalidades.length > 0 && modalidades.every((nome) => temConteudo(dados[VALOR_DA_MODALIDADE[nome]]));
};

const temHorarios = (dados) => Object.values(lerObjeto(dados.horariosAtendimento)).some((horarios) => horarios?.length > 0);

export const PASSOS_DO_PACIENTE = [
  { titulo: 'Escolha o profissional e o horário', texto: 'Veja quem atende e quais horários estão livres.', acao: 'Ver profissionais', destino: '/profissionais' },
  { titulo: 'Responda o formulário', texto: 'Ele abre logo depois do horário. Assim o profissional já chega sabendo do seu caso.' },
  { titulo: 'Confirme que você vai', texto: 'Mandamos um e-mail com um botão. Sem confirmar até 15 horas antes, o horário vai para outra pessoa.' },
  { titulo: 'Não vai poder ir? Libere o horário', texto: 'Outra pessoa aproveita a vaga e você escolhe outro dia.', acao: 'Ver minhas consultas', destino: '/minhas-consultas' },
];

export const PASSOS_DO_PROFISSIONAL = [
  { titulo: 'Aceite uma solicitação', texto: 'Os pedidos chegam em Solicitações. Clique em “Confirmar” para aceitar.', acao: 'Abrir solicitações', destino: 'solicitacoes' },
  { titulo: 'Veja o formulário do paciente', texto: 'Em cada consulta há o botão “Ver formulário” e um aviso: preenchido ou pendente.', acao: 'Abrir consultas', destino: 'solicitacoes' },
  { titulo: 'Ofereça uma vaga', texto: 'Quando alguém desiste, o horário aparece em Vagas. Clique em “Oferecer este horário”.', acao: 'Abrir vagas', destino: 'vagas' },
];

export const itensDoPaciente = (user, perfilDeSaude) => [
  { rotulo: 'Telefone para contato', feito: temConteudo(user.telefone), destino: 'dados' },
  { rotulo: 'Gênero', feito: temConteudo(user.genero), destino: 'dados' },
  { rotulo: 'Minha saúde (opcional): responda uma vez e não digite de novo', feito: Boolean(perfilDeSaude), destino: 'minha-saude' },
];

export const itensDoProfissional = (dados) => [
  { rotulo: 'Apresentação e público atendido', feito: temConteudo(dados.descricao) && temConteudo(dados.publicoAtendido), destino: 'informacoes' },
  { rotulo: 'Preço de cada tipo de atendimento', feito: temPrecos(dados), destino: 'informacoes' },
  { rotulo: 'Dias e horários de atendimento', feito: temHorarios(dados), destino: 'horarios' },
  { rotulo: 'Local no mapa', feito: temConteudo(dados.latitude) && temConteudo(dados.longitude), destino: 'mapa' },
];
