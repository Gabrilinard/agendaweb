const DIA_MS = 24 * 60 * 60 * 1000;

export const daquiA = (dias) => new Date(Date.now() + dias * DIA_MS);

export const paraISO = (data) => data.toLocaleDateString('sv-SE');

export const paraBR = (data) => data.toLocaleDateString('pt-BR');

export const paraExtenso = (data) => data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

export const horaDaquiA = (horas) => {
  const data = new Date(Date.now() + horas * 60 * 60 * 1000);
  return { dia: data, horario: `${String(data.getHours()).padStart(2, '0')}:00` };
};
