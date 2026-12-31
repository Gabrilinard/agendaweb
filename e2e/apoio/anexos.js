// Os anexos deste prefixo são apagados da pasta uploads da API no fim dos testes.
export const PREFIXO_ANEXO = 'teste_e2e_';

export const examePdf = {
  name: `${PREFIXO_ANEXO}exame.pdf`,
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF'),
};

export const documentoWord = {
  name: `${PREFIXO_ANEXO}exame.docx`,
  mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  buffer: Buffer.from('PK'),
};

export const pdfGrandeDemais = {
  ...examePdf,
  buffer: Buffer.concat([examePdf.buffer, Buffer.alloc(10 * 1024 * 1024)]),
};
