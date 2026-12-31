import { randomBytes, randomInt } from 'node:crypto';

export const sufixoUnico = () => [...randomBytes(6)].map((byte) => String.fromCharCode(97 + (byte % 26))).join('');

const digitoVerificador = (digitos) => {
  const soma = digitos.reduce((total, digito, i) => total + digito * (digitos.length + 1 - i), 0);
  return ((soma * 10) % 11) % 10;
};

export const gerarCpf = () => {
  const digitos = Array.from({ length: 9 }, () => randomInt(10));
  digitos.push(digitoVerificador(digitos));
  digitos.push(digitoVerificador(digitos));
  return digitos.join('');
};
