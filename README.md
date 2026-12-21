# Certidão Fácil

Protótipo de app para oficial de justiça montar certidões de **citação** e **intimação**, **positivas** e **negativas**, respondendo perguntas simples, uma por tela.

## O que já faz
- Foto do mandado para consulta (não sai do celular)
- Certidão positiva: dia e hora, contrafé recebida ou recusada, ciente assinado ou recusado
- Certidão negativa: várias idas ao endereço, motivo (mudou-se, desconhecido, endereço não localizado, ausente, falecido), quem informou e novo endereço
- Concordância automática com Senhora ou Senhor
- Diligência: ato gratuito ou guia com valor
- Texto editável, botão de copiar e histórico salvo no aparelho
- Funciona sem internet depois de aberto uma vez

## O que ainda não faz
- Ler o mandado sozinho pela foto (precisa de servidor com IA)
- Citação por hora certa
- Penhora, arresto, busca e apreensão e outros atos
- Guardar os dados fora do aparelho

## Arquivos
| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro (telas, textos e lógica) |
| `manifest.json` | Permite instalar na tela inicial do celular |
| `sw.js` | Guarda o app para abrir sem internet |
| `icon.svg` | Ícone do app |

## Publicar no GitHub Pages
1. Suba estes arquivos na raiz do repositório.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
3. Em 1 a 2 minutos o app fica em `https://SEU-USUARIO.github.io/certidao-facil/`.

## Instalar no celular
- **Android (Chrome):** abra o link, toque nos três pontos e em **Adicionar à tela inicial**.
- **iPhone (Safari):** abra o link, toque em **Compartilhar** e em **Adicionar à Tela de Início**.

## Privacidade
Tudo fica no navegador do próprio celular. Nada é enviado para servidor. Se limpar os dados do navegador, o histórico some.

> Os textos das certidões são modelos provisórios e precisam ser revisados por um oficial de justiça antes do uso real.
