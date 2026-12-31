import { expect } from '@playwright/test';

export const abrirNoPainel = async (pagina, tela) => {
  await pagina.locator('nav').getByRole('button', { name: new RegExp(`^${tela}`) }).click();
};

export const buscarSolicitacao = async (pagina, paciente) => {
  await abrirNoPainel(pagina, 'Solicitações');
  await pagina.getByPlaceholder('Buscar por nome...').fill(paciente.nomeCompleto);
  await expect(pagina.getByText('1 solicitação encontrada')).toBeVisible();
};

export const buscarNoHistorico = async (pagina, paciente) => {
  await abrirNoPainel(pagina, 'Histórico');
  await pagina.getByPlaceholder('Buscar paciente ou desfecho...').fill(paciente.nomeCompleto);
};
