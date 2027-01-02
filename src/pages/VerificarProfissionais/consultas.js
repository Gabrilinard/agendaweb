export const CONSULTA_DO_CONSELHO = {
  medico: { nome: 'CFM', url: 'https://portal.cfm.org.br/busca-medicos/' },
  dentista: { nome: 'CFO', url: 'https://busca-profissionais.cfo.org.br/' },
  psicologo: { nome: 'CFP', url: 'https://cadastro.cfp.org.br/' },
  nutricionista: { nome: 'CFN', url: 'https://cnn.cfn.org.br/application/index/consulta-nacional' },
  fonoaudiologo: { nome: 'CFFa', url: 'https://fonoaudiologia.org.br/buscar-profissionais-por-regiao/' },
  fisioterapeuta: { nome: 'COFFITO', url: 'https://www.coffito.gov.br/nsite/' },
};

export const SITUACOES = [
  { valor: 'em_verificacao', rotulo: 'Para conferir', vazio: 'Nenhum registro esperando conferência.' },
  { valor: 'verificado', rotulo: 'Verificados', vazio: 'Nenhum profissional verificado ainda.' },
  { valor: 'recusado', rotulo: 'Recusados', vazio: 'Nenhum registro recusado.' },
];
