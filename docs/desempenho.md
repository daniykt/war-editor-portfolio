# Desempenho — linha de base

Registro da linha de base de bundle e Lighthouse do site, para comparar com mudanças futuras. Só medição: nada do código do site nem das dependências mudou para isso (#103).

- **Data:** 2026-12-02
- **Commit medido:** `beea447` (`main`, merge do PR #102)
- **Site publicado:** https://war-editor-portfolio.vercel.app (mesmo commit, medido no mesmo dia)

## Método

| Item | Versão |
| --- | --- |
| Node | 24.18.0 (npm 11.16.0) |
| Vite | 8.3.7 |
| Chrome | 158.0.8127.107 (headless) |
| Lighthouse | 13.7.0, via `npx --yes lighthouse` (fora do `package.json`) |
| Máquina | Windows 11 Pro, notebook pessoal |

**Bundle.** `npm run build`; tamanhos lidos de `dist/`. A coluna "gzip (Vite)" é o que o Vite imprime; a coluna "gzip -9" foi calculada com `zlib.gzipSync(buf, { level: 9 })` do Node, arquivo a arquivo. As duas diferem um pouco (nível de compressão); para o gatilho da #39 vale a do Vite.

**Lighthouse.** Duas fontes:

- **local:** `npm run preview` (http://localhost:4173/)
- **publicado:** https://war-editor-portfolio.vercel.app/

Em cada fonte, mobile (padrão do Lighthouse: emulação de celular, rede e CPU com limitação simulada) e desktop (`--preset=desktop`), **3 rodadas cada**, sempre com:

```
npx --yes lighthouse <url> --output=json --output=html --output-path=<arquivo> \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags=--headless=new --quiet [--preset=desktop]
```

As tabelas trazem a **mediana** das 3 rodadas e, entre parênteses, o mínimo e o máximo. Os relatórios ficaram fora do repositório.

> **Ressalva.** O Lighthouse varia entre rodadas (a nota de desempenho mobile local foi de 76 a 84) e varia mais ainda entre máquinas, redes e versões do Chrome. As métricas mobile são **simuladas** (o LCP medido "de verdade" no trace ficou em torno de 0,5 s; o simulado, em 3,5 s). Use estes números como referência para comparar medições feitas do mesmo jeito, e compare local com publicado só como ordem de grandeza.

## Bundle

Total de `dist/`: **906,77 kB** em 25 arquivos (539,36 kB com gzip -9).

### JS e CSS

| Arquivo | Disco | gzip (Vite) | gzip -9 |
| --- | ---: | ---: | ---: |
| `assets/index-Chgd3luH.js` | 435,28 kB | **143,73 kB** | 142,09 kB |
| `assets/index-yxC8tbaz.css` | 54,70 kB | 10,37 kB | 10,29 kB |
| `index.html` | 1,70 kB | 0,66 kB | 0,66 kB |

Total de JS gzip: **143,73 kB** (um único chunk). Gatilho da #39: 150 kB — folga de ~6,3 kB.

### Fontes

Todas em `assets/`. Fontes já comprimidas: o gzip não muda o tamanho.

| Arquivo | Família | Subset | Formato | Disco |
| --- | --- | --- | --- | ---: |
| `raleway-latin-wght-normal-CSF1BaNN.woff2` | Raleway Variable | latin | woff2 variável (100–900) | 48,26 kB |
| `raleway-latin-ext-wght-normal-CwtNDoQR.woff2` | Raleway Variable | latin-ext | woff2 variável | 31,48 kB |
| `raleway-cyrillic-ext-wght-normal-Dc5xu4We.woff2` | Raleway Variable | cyrillic-ext | woff2 variável | 26,99 kB |
| `raleway-cyrillic-wght-normal-B0Yo_ULV.woff2` | Raleway Variable | cyrillic | woff2 variável | 25,86 kB |
| `raleway-vietnamese-wght-normal-wikBsL6_.woff2` | Raleway Variable | vietnamese | woff2 variável | 11,38 kB |
| `jersey-25-latin-400-normal-BuYJnnt7.woff2` | Jersey 25 | latin | woff2 (400) | 20,93 kB |
| `jersey-25-latin-ext-400-normal-CP5Jl3WN.woff2` | Jersey 25 | latin-ext | woff2 (400) | 16,07 kB |
| `jersey-25-latin-400-normal-XLH5qs2C.woff` | Jersey 25 | latin | woff (fallback) | 8,95 kB |
| `jersey-25-latin-ext-400-normal-uA4qe_6D.woff` | Jersey 25 | latin-ext | woff (fallback) | 6,32 kB |
| **Total** | | | | **196,26 kB** |

Como chegam: `src/index.css` importa `@fontsource-variable/raleway` e `@fontsource/jersey-25`, que geram um `@font-face` por subset com `unicode-range` e `font-display: swap`. O navegador só baixa os subsets usados pelo texto da página: nas medições, **só `raleway-latin` (48 kB) e `jersey-25-latin` (21 kB)** foram baixados. O `jersey-25-latin` tem `preload` no `index.html` (plugin `preload-jersey-25` em `vite.config.ts`); o Raleway não.

### Imagens

| Arquivo | Disco | gzip -9 |
| --- | ---: | ---: |
| `assets/felipe-BPnKgbcZ.webp` | 72,09 kB | 67,41 kB |
| `og-image.jpg` (public) | 66,57 kB | 55,36 kB |
| `assets/edson-CfUKhJmS.webp` | 28,02 kB | 28,05 kB |
| `assets/eliel-Ct-C6Zci.webp` | 24,69 kB | 24,72 kB |
| `favicon.svg` (public) | 8,75 kB | 2,18 kB |
| `assets/logo-BDSthvHM.svg` | 8,75 kB | 2,19 kB |
| `assets/thumbs-up-DSz7fXP2.png` | 1,52 kB | 1,54 kB |
| `assets/cut-Bkoy0tmM.png` | 1,46 kB | 1,49 kB |
| `assets/move-CZhb3nar.png` | 1,44 kB | 1,46 kB |
| `assets/punch-CC29SHKc.png` | 1,40 kB | 1,42 kB |
| `assets/point-side-DODNDavP.png` | 1,39 kB | 1,42 kB |
| `assets/ok-DeUMOBWk.png` | 1,38 kB | 1,40 kB |
| `assets/point-up-DxVvBOEl.png` | 1,36 kB | 1,39 kB |
| **Total** | **218,83 kB** | |

As miniaturas dos vídeos não estão no bundle: vêm do YouTube (`i.ytimg.com`) em tempo de execução — e são a maior parte do peso transferido (ver abaixo).

### 5 maiores arquivos de `dist/`

| # | Arquivo | Disco |
| ---: | --- | ---: |
| 1 | `assets/index-Chgd3luH.js` | 435,28 kB |
| 2 | `assets/felipe-BPnKgbcZ.webp` | 72,09 kB |
| 3 | `og-image.jpg` | 66,57 kB |
| 4 | `assets/index-yxC8tbaz.css` | 54,70 kB |
| 5 | `assets/raleway-latin-wght-normal-CSF1BaNN.woff2` | 48,26 kB |

## Lighthouse

Mediana (mínimo–máximo) de 3 rodadas.

### Notas

| Cenário | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| Local · mobile | 84 (76–84) | 100 | 100 | 92 |
| Local · desktop | 99 (98–99) | 100 | 100 | 92 |
| Publicado · mobile | 86 (83–88) | 100 | 100 | 100 |
| Publicado · desktop | 100 (100–100) | 100 | 100 | 100 |

### Métricas

| Cenário | FCP | LCP | TBT | CLS | Speed Index | Transferido |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Local · mobile | 0,78 s (0,77–0,87) | 3,45 s (3,44–3,68) | 331 ms (328–523) | 0 | 1,68 s (1,55–1,72) | 1075 KiB |
| Local · desktop | 0,40 s (0,39–0,41) | 0,83 s (0,83–1,15) | 16 ms (13–20) | 0 | 0,61 s (0,58–0,63) | 1127 KiB |
| Publicado · mobile | 1,02 s (0,99–1,91) | 3,48 s (3,44–3,57) | 272 ms (214–286) | 0 | 1,83 s (1,76–2,45) | 1078 KiB |
| Publicado · desktop | 0,26 s (0,25–0,27) | 0,80 s (0,76–0,81) | 43 ms (40–58) | 0 | 0,46 s (0,46–0,70) | 1130 KiB |

O peso transferido foi o mesmo nas 3 rodadas de cada cenário. Página com 23 requisições.

### Elemento do LCP

Nos 4 cenários, o LCP é a **miniatura do YouTube do Showreel** no topo da página:

```html
<img alt="" loading="eager" fetchpriority="high" decoding="async"
     src="https://i.ytimg.com/vi/r_uNT8lOPr0/maxresdefault.jpg">
```

(seletor `section.container-page > div.flex > button#base-ui-_r_1_ > img.absolute`)

Já tem `fetchpriority="high"` e não usa `loading="lazy"`, mas o Lighthouse aponta que a requisição **não é descoberta no HTML inicial**: a imagem só aparece depois que o JS do React roda. Divisão do LCP no trace (publicado, mobile, rodada mediana): TTFB 30 ms, atraso de carga 214 ms, carga 108 ms, atraso de renderização 205 ms.

### CLS e TBT

- **CLS:** 0,000 em todas as 12 rodadas.
- **TBT:** ~270–330 ms no mobile, ~15–45 ms no desktop. No mobile, o trabalho da thread principal soma ~2,4–2,5 s (publicado: estilo e layout 777 ms, execução de script 702 ms, outros 670 ms, renderização 203 ms); quase todo o script é do `index-*.js`.

### Maiores oportunidades e diagnósticos

Iguais nos 4 cenários (as economias variam um pouco):

1. **Entrega de imagens** (`image-delivery-insight`): economia estimada de 650 KiB (mobile) a 764 KiB (desktop). As miniaturas do YouTube vêm maiores que o tamanho exibido — por exemplo, `oardefault.jpg` de 1080×1920 mostrada em 455×809. As miniaturas somam ~860 KB dos ~1,1 MB transferidos.
2. **Tempo de cache** (`cache-insight`): ~630 KiB com cache de 2 h — são as miniaturas de `i.ytimg.com`, cujo cabeçalho é do YouTube, não do site.
3. **JS não usado** (`unused-javascript`): 47–59 KiB do `index-*.js` (~42%) sem uso na carga inicial.

Também aparecem: descoberta do LCP (acima), árvore de dependências de rede e CSS bloqueando a renderização (`index-*.css`, ~11 KB, estimativa de 150 ms no mobile local).

### Falhas de acessibilidade

A nota é 100 porque a única falha é de uma auditoria com peso 0 (fica oculta no relatório):

- **`label-content-name-mismatch`** (WCAG 2.5.3, rótulo no nome): o nome acessível não contém o texto visível. Elementos, em todos os cenários: os 9 botões de vídeo (`VideoCard`), com `aria-label` "Assistir: <título>" enquanto o texto visível inclui número e categoria:
  - `button#base-ui-_r_1_` — "00 Showreel 2026 SHOWREEL"
  - `section#work` — `_r_4_` "01 Defeat Lust", `_r_6_` "02 Re-edit para Ronxhall", `_r_8_` "03 Re-edit para Brian Pruett", `_r_a_` "04 Re-edit para Anji Martin" (TALKING-HEAD)
  - `section#motion` — `_r_d_` "01 Investimentos", `_r_f_` "02 Gemini Era", `_r_h_` "03 Goggins no estilo Vox", `_r_j_` "04 Choose Your Anime" (MOTION)

### Outras falhas

- **SEO local 92 — `robots-txt`:** o projeto não tem `robots.txt`; o `vite preview` devolve o `index.html` em `/robots.txt`, que o Lighthouse lê como robots.txt inválido. No publicado a Vercel responde 404, que passa (SEO 100). É diferença do servidor, não do site.

## Achados principais

Só descrição; nenhuma correção feita aqui.

- O gargalo do mobile é o **LCP (~3,5 s simulado)**, causado por uma imagem de terceiro (YouTube) que só é pedida depois do JS.
- O **peso da página é dominado pelas miniaturas do YouTube** (~860 KB de ~1,1 MB), maiores que o necessário e com cache curto controlado pelo YouTube.
- O **JS está a ~6 kB do gatilho de 150 kB** (#39), em um único chunk; ~42% dele não é usado na carga inicial.
- **TBT mobile ~300 ms**, com estilo/layout e script equilibrados na thread principal.
- **CLS zero** e acessibilidade sem falhas pontuadas; a falha de "rótulo no nome" dos cartões de vídeo existe, mas não pesa na nota.

## Gatilhos

| Métrica | Meta | Atual | Origem |
| --- | --- | --- | --- |
| JS gzip (Vite) | ≤ 150 kB | 143,73 kB | #39 |

Demais metas: a definir com o Danilo.
