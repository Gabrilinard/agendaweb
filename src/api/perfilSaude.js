import client from './client';

export const getPerfilSaude = () => client.get('/perfil-saude');
export const putPerfilSaude = (respostas) => client.put('/perfil-saude', { respostas, consentimento: true });
export const deletePerfilSaude = () => client.delete('/perfil-saude');
