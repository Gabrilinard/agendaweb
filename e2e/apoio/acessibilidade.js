import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';

const REGRAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const resumir = ({ id, help, nodes }) => `${id}: ${help}\n${nodes.map(({ target, failureSummary }) => (
  `  ${target.join(' ')} → ${failureSummary.split('\n').at(-1).trim()}`
)).join('\n')}`;

// Confere a tela como ela está agora: rótulos, botões, contraste e o resto das regras WCAG 2.1 AA.
export const esperarSemBarreiras = async (pagina, nome) => {
  const { violations } = await new AxeBuilder({ page: pagina }).withTags(REGRAS).analyze();
  expect.soft(violations.map(resumir), `barreiras em ${nome}`).toEqual([]);
};
