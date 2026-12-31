import { Download } from 'lucide-react';
import { ordenarRespostas, rotuloDaPergunta, rotuloDaResposta, tituloDoGrupo } from '../../../utils/perguntas';

const formatarTitulo = (chave) => {
  if (!chave) return '';
  const t = { created_at: 'Criado em', createdat: 'Criado em', updated_at: 'Atualizado em', updatedat: 'Atualizado em' };
  if (t[chave.toLowerCase()]) return t[chave.toLowerCase()];
  return String(chave)
    .replace(/_/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(' ').map(w => {
      const wl = w.toLowerCase();
      if (['cpf', 'rg', 'sus', 'crm', 'id', 'cep'].includes(wl)) return wl.toUpperCase();
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
};

const comDoisPontos = (titulo) => (titulo.endsWith('?') ? titulo : `${titulo}:`);

const isArquivoUrl = (v) =>
  typeof v === 'string' && (/^\/uploads\//.test(v.trim()) || /^https?:\/\/.*\/uploads\//.test(v.trim()));

const getArquivoUrl = (v) =>
  /^https?:\/\//.test(v) ? v : `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${v}`;

const formatarValor = (v) => {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
  if (typeof v === 'string') {
    const m = v.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    const h = v.trim().match(/^(\d{1,2}):(\d{2})/);
    if (h) return `${String(parseInt(h[1], 10)).padStart(2, '0')}:${h[2]}`;
  }
  return String(v);
};

const ConteudoFormulario = ({ valor, grupo }) => {
  if (valor === null || valor === undefined) return <span style={{ color: '#aaa' }}>—</span>;
  if (Array.isArray(valor)) {
    if (!valor.length) return <span style={{ color: '#aaa' }}>—</span>;
    const primitivos = valor.every(v => ['string', 'number', 'boolean'].includes(typeof v) || v == null);
    if (primitivos) return <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px' }}>{valor.map((v, i) => <li key={i}>{formatarValor(v)}</li>)}</ul>;
    return <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>{valor.map((v, i) => <div key={i} style={{ border: '1px solid #E0DFD9', borderRadius: '8px', padding: '10px' }}><ConteudoFormulario valor={v} /></div>)}</div>;
  }
  if (typeof valor === 'object') {
    const entries = ordenarRespostas(grupo, Object.entries(valor).sort(([a], [b]) => a.localeCompare(b, 'pt-BR')));
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {entries.map(([k, v]) => {
          const nested = v && typeof v === 'object';
          return (
            <div key={k}>
              {nested ? (
                <>
                  <div style={{ fontWeight: '700', fontSize: '13px', color: '#333', marginBottom: '6px' }}>{tituloDoGrupo(k) || rotuloDaPergunta(grupo, k) || formatarTitulo(k)}</div>
                  <div style={{ borderLeft: '3px solid #E0DFD9', paddingLeft: '12px' }}><ConteudoFormulario valor={v} grupo={k} /></div>
                </>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 8px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '600', color: '#555', minWidth: '160px', flexShrink: 0 }}>{comDoisPontos(rotuloDaPergunta(grupo, k) || formatarTitulo(k))}</span>
                  {isArquivoUrl(v) ? (
                    <a
                      href={getArquivoUrl(v)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#1B4D3E', fontWeight: '600', textDecoration: 'none' }}
                    >
                      <Download size={13} /> Ver / baixar arquivo
                    </a>
                  ) : (
                    <span style={{ color: '#1a1a1a' }}>{formatarValor(rotuloDaResposta(grupo, k, v))}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }
  return <span style={{ fontSize: '13px', color: '#1a1a1a' }}>{formatarValor(valor)}</span>;
};

export default ConteudoFormulario;
