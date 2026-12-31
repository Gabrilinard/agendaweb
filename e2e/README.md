# Testes no navegador

Abrem o site de verdade, com a API de verdade, e fazem os fluxos sozinhos: cadastro, marcação, formulário, remarcação, cancelamento, vagas, presença e urgência.

## Como rodar

Precisa do MySQL ligado e da pasta da API ao lado (`../backend`, com `npm install` feito). Não precisa subir a API nem o site antes.

| Comando | O que faz |
| --- | --- |
| `npx playwright install chromium` | Baixa o navegador dos testes (só na primeira vez) |
| `npm run test:e2e` | Roda tudo |
| `npm run test:e2e -- urgencia` | Roda só um arquivo |
| `npm run test:e2e:ver` | Abre uma janela para ver cada passo |
| `npm run test:e2e:relatorio` | Mostra o último resultado, com foto da tela em caso de falha |

Se a API estiver em outra pasta, informe em `API_DIR`.

## O que é isolado

- **Banco:** usa só o `agende_aqui_e2e`, criado no começo e apagado no fim.
- **E-mails:** nenhum é enviado. Ficam em um arquivo, e os testes conferem por ele.
- **Chaves:** do `.env` da API, só o acesso ao MySQL é usado.
- **Anexos:** os criados pelos testes são apagados no fim.
