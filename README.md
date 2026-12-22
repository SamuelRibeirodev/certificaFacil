# Certidão Fácil

**Acesse o app:** https://samuelribeirodev.github.io/certificaFacil/

App para oficial de justiça **digitalizar o mandado**, ler os dados automaticamente e montar certidões de **citação** e **intimação**, **positivas** e **negativas**, respondendo perguntas simples, uma por tela.

## O que já faz
- **Digitalizar mandado:** foto pela câmera ou galeria, ajuste das 4 pontas da folha, endireita e deixa com cara de documento escaneado
- **Leitura automática** no próprio celular, sem enviar a foto: tipo de ato, número do mandado, processo, nome, Senhor ou Senhora, endereço, guia e valor
- Campos lidos aparecem em verde para conferir
- Certidão positiva: contrafé recebida ou recusada, ciente assinado ou recusado
- Certidão negativa: motivo (mudou-se, desconhecido, endereço não localizado, ausente, falecido), quem informou e novo endereço
- Concordância automática com Senhora ou Senhor
- Texto editável, copiar, histórico e contador do mês
- Aba **Melhorias** para guardar sugestões e enviar pelo WhatsApp
- Funciona no celular e no computador, instala na tela inicial e abre sem internet depois do primeiro uso

## O que ainda não faz
- Citação por hora certa
- Penhora, arresto, busca e apreensão e outros atos
- Guardar dados fora do aparelho
- Ler mandado escrito à mão ou foto muito escura

## Versões
Cada versão fica numa branch própria.

| Branch | O que mudou |
|---|---|
| `primeiraVersao` | Certidões de citação e intimação, positivas e negativas, digitando os dados |
| `segundaVersao` | Digitalizar e ler o mandado pela foto, tela em blocos, aba Melhorias, código em pastas |
| `terceiraVersao` | Identidade visual própria: verde-petróleo, amarelo-sol e cantos de scanner |
| `quartaVersao` | Certidão sem o dia e a hora da diligência, a pedido do oficial que testou (fica só a data da certidão no final) |

## Identidade visual
- **Conceito:** o oficial na rua, com o papel na mão. O símbolo são os 4 cantos de scanner enquadrando a folha.
- **Cores:** verde-petróleo `#0E4F4A` (principal), amarelo-sol `#F2B705` (destaque), fundo cor de papel `#F6F3EA`. Verde e vermelho só para certidão positiva e negativa.
- **Letras:** Space Grotesk nos títulos, Atkinson Hyperlegible no texto (feita para leitura fácil).
- **Formas:** cantos retos (8 a 10px) e bordas finas, como papel e prancheta.
- Tudo fica em variáveis no `css/base.css`.

## Estrutura

```
index.html                    só a estrutura da página
manifest.json, sw.js          instalação e uso sem internet
assets/icones/                ícone do app

css/
  base.css                    cores, fonte e regras gerais
  layout.css                  menu, conteúdo, rodapé, colunas (celular e computador)
  componentes.css             botões, campos, cartões, avisos
  telas/                      estilo próprio de cada tela

js/
  main.js                     ponto de entrada
  estado.js                   certidão em andamento e dados salvos no aparelho
  navegacao.js                desenha a tela e troca de tela
  eventos.js                  liga toques e digitação às ações
  util/                       formatação de texto e datas, ícones
  certidao/
    texto.js                  monta o texto da certidão
    fluxo.js                  ordem das perguntas e validação
  telas/                      HTML de cada tela
  acoes/                      o que cada botão faz
  scanner/
    digitalizador.js          acha as pontas, endireita e clareia a foto
    leitor.js                 lê o texto da imagem
    separar-dados.js          separa número, nome, endereço etc.

vendor/tesseract/             leitor de texto (Tesseract.js 5.1.1, Apache 2.0)
```

## Rodar no computador
Abrir o `index.html` direto não funciona, porque o app usa módulos. Rode um servidor na pasta:

```
python -m http.server 8000
```

e acesse `http://localhost:8000`.

## Publicar no GitHub Pages
1. Em **Settings → Pages**, escolha **Deploy from a branch**, a branch desta versão e a pasta `/ (root)`.
2. Em 1 a 2 minutos o app fica em `https://samuelribeirodev.github.io/certificaFacil/`.

## Instalar no celular
- **Android (Chrome):** três pontos → **Adicionar à tela inicial**.
- **iPhone (Safari):** Compartilhar → **Adicionar à Tela de Início**.

## Privacidade
A foto, a leitura e as certidões ficam no navegador do próprio aparelho. Nada é enviado para servidor.

> Os textos das certidões são modelos provisórios e precisam ser revisados por um oficial de justiça antes do uso real.
