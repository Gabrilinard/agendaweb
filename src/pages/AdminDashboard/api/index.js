import client from '../../../api/client';

export const getReservas = (params) => client.get('/reservas', { params });
export const createReserva = (data) => client.post('/reservas', data);
export const updateReserva = (id, data) => client.patch(`/reservas/${id}`, data);
export const negarReserva = (id, data) => client.patch(`/reservas/negado/${id}`, data);
export const deleteReserva = (id) => client.delete(`/reservas/${id}`);
export const marcarAusente = (id, motivoFalta) => client.put(`/reservas/solicitar/${id}`, { motivoFalta });
export const definirPrioridade = (id, nivel) => client.put(`/reservas/${id}/prioridade`, { nivel });
export const marcarAtendido = (id) => client.put(`/reservas/marcarAtendido/${id}`);

export const solicitarDados = (id) => client.get(`/usuarios/solicitarDados/${id}`);
export const buscarPorCPF = (cpf) => client.get(`/usuarios/buscarPorCPF/${cpf}`);
export const updateLocalizacao = (id, data) => client.patch(`/usuarios/${id}/localizacao`, data);
export const updateInformacoes = (id, data) => client.patch(`/usuarios/${id}/informacoes`, data);
export const excluirPerfilProfissional = (id) => client.delete(`/usuarios/${id}/perfil-profissional`);
export const excluirConta = (id) => client.delete(`/usuarios/${id}`);

export const getBloqueios = () => client.get('/bloqueios-agenda');
export const criarBloqueio = (periodo) => client.post('/bloqueios-agenda', periodo);
export const removerBloqueio = (id) => client.delete(`/bloqueios-agenda/${id}`);

export const getFormularioByReserva = (reservaId) => client.get(`/formularios/reserva/${reservaId}`);

export const getCandidatos = (profissional_id, dia, excluir_usuario_id, reserva_liberada_id) =>
  client.get('/vagas/candidatos', { params: { profissional_id, dia, excluir_usuario_id, reserva_liberada_id } });
export const notificarVaga = (data) => client.post('/vagas/notificar', data);

export const getNotificacoesProfissional = (profissionalId) =>
  client.get(`/notificacoes-profissional/${profissionalId}`);
export const marcarNotificacoesProfissionalLidas = (profissionalId) =>
  client.post(`/notificacoes-profissional/${profissionalId}/lidas`);
export const getUsuariosNotificadosPendentes = (profissionalId) =>
  client.get(`/vagas/notificados-pendentes/${profissionalId}`);
