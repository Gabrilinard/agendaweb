import { SINTOMAS_ALERTA } from '../../../utils/sintomasAlerta';

const ROTULO = { margin: '0 0 8px', fontSize: '11px', fontWeight: '700', color: '#666', textTransform: 'uppercase', letterSpacing: '0.6px' };

const RespostasTriagem = ({ alertas }) => (
  <div>
    <p style={ROTULO}>Sintomas de alerta</p>
    {alertas?.respostas ? (
      <details style={{ fontSize: '14px', color: '#1a1a1a', lineHeight: '1.6' }}>
        <summary style={{ cursor: 'pointer' }}>O paciente disse que não tem nenhum dos sintomas da lista</summary>
        <ul style={{ margin: '8px 0 0', paddingLeft: '20px', color: '#555', fontSize: '13px' }}>
          {SINTOMAS_ALERTA.filter(({ id }) => id in alertas.respostas).map(({ id, texto }) => <li key={id}>{texto}: não</li>)}
        </ul>
      </details>
    ) : (
      <p style={{ margin: 0, fontSize: '14px', color: '#555' }}>Não respondido (pedido sem o checklist)</p>
    )}
  </div>
);

export default RespostasTriagem;
