import client from './client';

export const getMeuRegistro = () => client.get('/meu-registro');
export const putMeuRegistro = (numeroConselho) => client.put('/meu-registro', { numeroConselho });

export const getVerificacoes = (situacao) => client.get('/verificacoes-registro', { params: { situacao } });
export const putVerificacao = (id, decisao) => client.put(`/verificacoes-registro/${id}`, decisao);
