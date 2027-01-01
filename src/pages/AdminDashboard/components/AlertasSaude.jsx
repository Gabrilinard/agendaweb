import styled from 'styled-components';
import { origemDosAlertas, textoDoAlerta, textoDoQueFalta, TIPOS_DE_ALERTA } from '../../../utils/alertasSaude';

const Lista = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: 'Figtree', sans-serif;
`;

const Etiqueta = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 3px 9px;
  border-radius: 6px;
  background: ${({ $fundo }) => $fundo};
  color: ${({ $cor }) => $cor};
  font-size: 12px;
  font-weight: 700;

  svg { flex-shrink: 0; }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: ${({ $inteiro }) => ($inteiro ? 'normal' : 'nowrap')};
    overflow-wrap: anywhere;
    max-width: ${({ $inteiro }) => ($inteiro ? 'none' : '220px')};
  }
`;

const Nota = styled.p`
  margin: 6px 0 0;
  color: #555;
  font-family: 'Figtree', sans-serif;
  font-size: 12px;
`;

const Icones = styled.span`
  display: inline-flex;
  gap: 2px;
  vertical-align: middle;
`;

// Nas listas: só o que precisa de atenção, com o texto completo ao passar o mouse.
export const EtiquetasSaude = ({ alertas, inteiro = false, style }) => {
  if (!alertas?.itens.length) return null;
  return (
    <Lista aria-label="Alertas de saúde" style={style}>
      {alertas.itens.map((item) => {
        const { icone: Icone, fundo, cor } = TIPOS_DE_ALERTA[item.tipo];
        const texto = textoDoAlerta(item);
        return (
          <Etiqueta key={item.tipo} $fundo={fundo} $cor={cor} $inteiro={inteiro} title={inteiro ? undefined : `${texto}. ${origemDosAlertas(alertas)}`}>
            <Icone size={12} aria-hidden /> <span>{texto}</span>
          </Etiqueta>
        );
      })}
    </Lista>
  );
};

// No topo da consulta: diz também o que não foi informado, para o silêncio não parecer "sem risco".
export const AlertasDaConsulta = ({ alertas, style }) => (
  <div role="group" aria-label="Alertas de saúde da consulta" style={style}>
    {alertas ? (
      <>
        <EtiquetasSaude alertas={alertas} inteiro />
        {!alertas.itens.length && <Nota style={{ margin: 0 }}>Nenhum alerta de saúde informado.</Nota>}
        <Nota>{[textoDoQueFalta(alertas), origemDosAlertas(alertas)].filter(Boolean).join(' ')}</Nota>
      </>
    ) : <Nota style={{ margin: 0 }}>O paciente não informou alergia, anticoagulante, prótese nem gestação. Pergunte antes de atender.</Nota>}
  </div>
);

// Na grade da agenda, onde não cabe texto.
export const IconesSaude = ({ alertas }) => {
  if (!alertas?.itens.length) return null;
  const descricao = alertas.itens.map(textoDoAlerta).join('; ');
  return (
    <Icones role="img" aria-label={`Alertas de saúde: ${descricao}`} title={descricao}>
      {alertas.itens.map(({ tipo }) => {
        const { icone: Icone, cor } = TIPOS_DE_ALERTA[tipo];
        return <Icone key={tipo} size={12} color={cor} strokeWidth={2.5} aria-hidden />;
      })}
    </Icones>
  );
};
