const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
const ESPACO_MIN_MS = 1100;

let proximoPedidoLiberadoEm = 0;
const aguardarVez = async () => {
  const agora = Date.now();
  const espera = Math.max(0, proximoPedidoLiberadoEm - agora);
  proximoPedidoLiberadoEm = Math.max(agora, proximoPedidoLiberadoEm) + ESPACO_MIN_MS;
  if (espera > 0) await new Promise(r => setTimeout(r, espera));
};

const cacheNominatim = new Map();

const buscarNominatimTexto = async (termo, limit = 5) => {
  const chave = `${termo.toLowerCase()}|${limit}`;
  if (cacheNominatim.has(chave)) return cacheNominatim.get(chave);

  await aguardarVez();
  try {
    const res = await fetch(
      `${NOMINATIM_URL}/search?format=json&q=${encodeURIComponent(termo)}&addressdetails=1&limit=${limit}&countrycodes=br&accept-language=pt-BR`
    );
    const data = await res.json();
    const resultado = Array.isArray(data) ? data : [];
    cacheNominatim.set(chave, resultado);
    return resultado;
  } catch (e) {
    return [];
  }
};

const buscarPorCep = async (cepDigits) => {
  let viaCep = null;
  try {
    viaCep = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`).then(r => r.json());
  } catch (e) { /* segue sem o ViaCEP, tenta o CEP como texto puro */ }

  if (!viaCep || viaCep.erro) {
    return buscarNominatimTexto(cepDigits);
  }

  const { logradouro, bairro, localidade, uf } = viaCep;
  const enderecoTexto = [logradouro, bairro, localidade && uf ? `${localidade} - ${uf}` : (localidade || uf)]
    .filter(Boolean).join(', ');

  const tentativas = [
    [logradouro, bairro, localidade, uf].filter(Boolean).join(', '),
    [bairro, localidade, uf].filter(Boolean).join(', '),
    [localidade, uf].filter(Boolean).join(', '),
  ].filter(Boolean);

  for (const tentativa of tentativas) {
    const resultados = await buscarNominatimTexto(tentativa, 1);
    if (resultados.length > 0) {
      return [{ ...resultados[0], display_name: enderecoTexto || resultados[0].display_name }];
    }
  }
  return [];
};

const PREFIXOS_GENERICOS = {
  condominio: 'cond', residencial: 'res', conjunto: 'conj', loteamento: null,
};

const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const gerarVariacoes = (termo) => {
  const variacoes = [termo];
  const palavras = termo.split(/\s+/);
  if (palavras.length > 1) {
    const primeira = semAcento(palavras[0].replace(/[.,]/g, ''));
    if (Object.prototype.hasOwnProperty.call(PREFIXOS_GENERICOS, primeira)) {
      const resto = palavras.slice(1).join(' ');
      const abrev = PREFIXOS_GENERICOS[primeira];
      if (abrev) variacoes.push(`${abrev}. ${resto}`);
      variacoes.push(resto);
    }
  }
  return variacoes;
};

export const buscarEndereco = async (termoOriginal) => {
  const termo = termoOriginal.trim();
  const digitos = termo.replace(/\D/g, '');
  const pareceCep = /^\d{5}-?\d{3}$/.test(termo) && digitos.length === 8;
  if (pareceCep) return buscarPorCep(digitos);

  for (const variacao of gerarVariacoes(termo)) {
    const resultados = await buscarNominatimTexto(variacao);
    if (resultados.length > 0) return resultados;
  }
  return [];
};

export const buscarDetalhesPorCoordenadas = async (lat, lng) => {
  const chave = `reverse|${lat}|${lng}`;
  if (cacheNominatim.has(chave)) return cacheNominatim.get(chave);

  await aguardarVez();
  try {
    const res = await fetch(
      `${NOMINATIM_URL}/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=pt-BR`
    );
    const data = await res.json();
    cacheNominatim.set(chave, data || null);
    return data || null;
  } catch (e) {
    return null;
  }
};

export const buscarEnderecoPorCoordenadas = async (lat, lng) => {
  const data = await buscarDetalhesPorCoordenadas(lat, lng);
  return data?.display_name || null;
};
