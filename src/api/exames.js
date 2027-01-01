import client from './client';

export const getExames = () => client.get('/documentos');
export const postExame = ({ arquivo, ...dados }) => {
  const formData = new FormData();
  Object.entries(dados).forEach(([campo, valor]) => formData.append(campo, valor));
  formData.append('arquivo', arquivo);
  return client.post('/documentos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const deleteExame = (id) => client.delete(`/documentos/${id}`);
export const getLinkDoExame = async (id) => {
  const { data } = await client.get(`/documentos/${id}/link`);
  return new URL(data.url, client.defaults.baseURL).href;
};

export const getExamesDaConsulta = (reservaId) => client.get(`/reservas/${reservaId}/documentos`);
export const putExamesDaConsulta = (reservaId, documentoIds) => client.put(`/reservas/${reservaId}/documentos`, { documentoIds });
export const deleteExameDaConsulta = (reservaId, id) => client.delete(`/reservas/${reservaId}/documentos/${id}`);
