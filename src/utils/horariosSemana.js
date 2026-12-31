export const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const CONFIG_PADRAO = {
  inicio: '08:00', fim: '17:00', duracao: 30, almoco: true, almocoInicio: '12:00', almocoFim: '13:00',
};
const HORA = /^([01]?\d|2[0-3]):[0-5]\d/;
const FAIXA_DO_ALMOCO = { de: 11 * 60, ate: 14 * 60 };

const paraMinutos = (hora) => { const [h, m] = hora.split(':').map(Number); return h * 60 + m; };
const paraHora = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const normalizarDia = (dia) => String(dia || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/-?\s*feira/, '').trim();

export const gerarHorarios = ({ inicio, fim, duracao, almoco, almocoInicio, almocoFim }) => {
  if (!inicio || !fim || !(duracao > 0)) return [];
  const temAlmoco = almoco && almocoInicio && almocoFim;
  const comecoDoAlmoco = temAlmoco ? paraMinutos(almocoInicio) : null;
  const fimDoAlmoco = temAlmoco ? paraMinutos(almocoFim) : null;
  const fimDoDia = paraMinutos(fim);

  const horarios = [];
  let atual = paraMinutos(inicio);
  while (atual + duracao <= fimDoDia) {
    if (temAlmoco && atual < fimDoAlmoco && atual + duracao > comecoDoAlmoco) {
      atual = fimDoAlmoco;
    } else {
      horarios.push(paraHora(atual));
      atual += duracao;
    }
  }
  return horarios;
};

const inferirAlmoco = (minutos, duracao) => {
  const i = minutos.findIndex((minuto, idx) => {
    const livreDesde = minuto + duracao;
    const proximo = minutos[idx + 1];
    return proximo > livreDesde && livreDesde < FAIXA_DO_ALMOCO.ate && proximo > FAIXA_DO_ALMOCO.de;
  });
  if (i < 0) return { almoco: false };
  return { almoco: true, almocoInicio: paraHora(minutos[i] + duracao), almocoFim: paraHora(minutos[i + 1]) };
};

// O banco guarda só a lista de horários. Início, fim, duração e almoço são deduzidos dela.
const inferirConfig = (horarios) => {
  if (!horarios.length) return CONFIG_PADRAO;
  const minutos = horarios.map(paraMinutos);
  const intervalos = minutos.slice(1).map((minuto, i) => minuto - minutos[i]).filter((intervalo) => intervalo > 0);
  const duracao = intervalos.length ? Math.min(...intervalos) : CONFIG_PADRAO.duracao;
  return {
    ...CONFIG_PADRAO,
    inicio: horarios[0],
    fim: paraHora(minutos.at(-1) + duracao),
    duracao,
    ...inferirAlmoco(minutos, duracao),
  };
};

export const montarSemana = (dias, horariosPorDia) => {
  const diasLigados = new Set((Array.isArray(dias) ? dias : []).map(normalizarDia));
  const todos = diasLigados.has(normalizarDia('Todos os dias'));
  const salvos = Object.fromEntries(Object.entries(horariosPorDia || {}).map(([dia, lista]) => [normalizarDia(dia), lista]));

  return DIAS_SEMANA.map((dia) => {
    const chave = normalizarDia(dia);
    const lista = Array.isArray(salvos[chave]) ? salvos[chave].filter((hora) => HORA.test(hora)) : [];
    const horarios = [...new Set(lista.map((hora) => paraHora(paraMinutos(hora))))].sort();
    return { dia, ativo: todos || diasLigados.has(chave), ...inferirConfig(horarios), horarios };
  });
};

export const semanaParaSalvar = (semana) => {
  const ligados = semana.filter(({ ativo }) => ativo);
  return {
    diasAtendimento: ligados.map(({ dia }) => dia),
    horariosAtendimento: Object.fromEntries(ligados.map(({ dia, horarios }) => [dia, horarios])),
  };
};

export const erroNaSemana = (semana) => {
  const ligados = semana.filter(({ ativo }) => ativo);
  if (!ligados.length) return 'Ligue pelo menos um dia da semana.';
  const vazio = ligados.find(({ horarios }) => !horarios.length);
  return vazio ? `${vazio.dia} está sem horários. Ajuste o início e o fim ou desligue o dia.` : null;
};
