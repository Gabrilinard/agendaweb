import client from '../../api/client';

export const confirmarPeloLink = (token) => client.post('/presenca/confirmar', { token });
