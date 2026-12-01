# War Editor Portfolio

Redesign do portfólio do editor de vídeo Felipe Guerra (War Editor), reconstruído do zero como projeto de estudo em design system, tipografia e motion.

## Estado

Landing completa, em português e inglês:

1. **Hero:** menu, frase de abertura e vídeo em destaque
2. **Talking-head** e **Motion:** vídeos do YouTube que abrem em um modal
3. **Depoimentos** de clientes
4. **Sobre:** retrato, texto e ferramentas
5. **Contato:** copiar o e-mail, Instagram e Discord
6. **Footer:** YouTube, idioma e crédito

O idioma segue o do navegador (português ou inglês) e a escolha no toggle PT/EN fica salva.

## Stack

- React 19 + Vite 8
- TypeScript 6
- Tailwind CSS v4
- shadcn/ui (sobre Base UI)
- Motion (antigo Framer Motion)
- Vitest + Testing Library

## Como rodar

Pré-requisitos: Node.js 22.22.2+ (linha 22), 24.15.0+ (linha 24) ou 26+, e npm.

```bash
git clone https://github.com/daniykt/war-editor-portfolio.git
cd war-editor-portfolio
npm ci
npm run dev
```

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checa os tipos e gera o build de produção |
| `npm run preview` | Serve localmente o build gerado |
| `npm run lint` | Roda o ESLint |
| `npm test` | Vitest em modo watch |
| `npm test -- --run` | Roda os testes uma vez |
| `npm run cn:build` | Gera as tabelas do `cn` (`src/lib/cn-tables.ts`) |

O CI (GitHub Actions) roda lint, testes e build em cada pull request e a cada push na `main`.

## Deploy

Vercel, pela CLI:

```bash
npx vercel         # preview
npx vercel --prod  # produção
```

O título, a descrição e as tags Open Graph estão no `index.html`. A imagem de compartilhamento é `public/og-image.jpg` (1200 × 630). Faltam `og:url` e `og:image`, que dependem do endereço de produção.

## Estrutura de pastas

```text
src/
├── assets/             # imagens importadas pelo código
├── components/
│   ├── about/          # seção Sobre: retrato e inclinação do card
│   ├── chapter/        # título de capítulo das seções
│   ├── contact/        # seção Contato e botões de copiar
│   ├── feedback/       # depoimentos
│   ├── hero/           # seção Hero e a frase animada
│   ├── layout/         # Nav, toggle de idioma e Footer
│   ├── lower-third/    # faixa com nome e função
│   ├── ui/             # componentes shadcn/ui
│   ├── video/          # card, seção e modal de vídeo
│   └── Styleguide.tsx  # referência visual (não usada na aplicação)
├── data/               # vídeos, depoimentos, contatos e ferramentas
├── hooks/              # hooks da aplicação
├── i18n/               # textos em PT e EN
├── lib/                # utilitários
├── test/               # setup do Vitest
├── App.tsx
├── index.css           # tokens e typographies
└── main.tsx
```

## Conteúdo

- **Vídeos:** `src/data/videos.ts` guarda o ID do YouTube, a categoria e o formato. Cada seção mostra 1 vertical e 3 horizontais.
- **Textos e títulos:** `src/i18n/pt.json` e `src/i18n/en.json`. As duas listas precisam ter as mesmas chaves.
- **Depoimentos e contatos:** `src/data/testimonials.ts` e `src/data/contact.ts`.

## Design system

Baseado no Custom Editing Kit do War (cores 60/30/10). Os tokens ficam em `src/index.css`.

### Cores

| Token | Hex | Uso |
|---|---|---|
| `bg` | `#1b1919` | Fundo |
| `primary` | `#f5e8c7` | Títulos e elementos de marca |
| `accent` | `#c6d3f5` | CTAs e destaques |
| `text` | `#f5f4f0` | Texto de apoio |
| `surface` | `#221f1e` | Fundo das cartelas |

### Typographies

| Classe | Fonte | Tamanho / peso |
|---|---|---|
| `text-chapter` | Jersey 25 | 96px, 144px a partir de `md` / 400 |
| `text-display` | Jersey 25 | 48px, 72px a partir de `md` / 400 |
| `text-index` | Jersey 25 | 28px / 400 |
| `text-headline` | Raleway | 28px, 48px a partir de `md` / 700 |
| `text-quote` | Raleway | 18px, 24px a partir de `md` / 500 |
| `text-lead` | Raleway | 20px, 24px a partir de `md` / 500 |
| `text-body` | Raleway | 18px / 500 |
| `text-subtitle` | Raleway | 18px / 600 |
| `text-caption` | Raleway | 14px / 600 |
| `text-label` | Raleway, caixa alta | 12px / 700 |

### Breakpoints

| Faixa | Largura | O que muda |
|---|---|---|
| base (mobile) | < 768px | Uma coluna. O menu é uma barra fixa no rodapé, com o link de contato em destaque. CTA do Hero oculto (a barra já tem o CTA). |
| `md` (tablet) | 768px a 1023px | Mais respiro lateral e títulos maiores. Vídeos em duas colunas. Barra fixa centralizada, com 480px. |
| `lg` (laptop) | 1024px a 1279px | Menu no topo, em linha. CTA do Hero visível. Vídeos em três colunas e Sobre em duas. |
| `xl` (desktop) | ≥ 1280px | Hero em duas colunas: texto à esquerda, vídeo à direita. |

### Motion

Sensação stop-motion e controlada, sem bounce.

- **Frase do Hero:** entra palavra por palavra (intervalo de 80ms) em 4 passos; a palavra de destaque dá um salto e muda de cor.
- **Parágrafo e CTA:** o parágrafo surge em fade; o CTA entra com ease-out depois da frase.
- **Capítulos e depoimentos:** número, título e faixa entram em passos quando aparecem na tela.
- **Idioma:** a troca faz uma varredura em degraus de pixel, nos navegadores com View Transitions.
- **Card do retrato:** inclina com o mouse.
- **Acessibilidade:** com "reduzir movimento" ativo no sistema, os deslocamentos são desativados.

## Design

Protótipo feito no Penpot.

## Fim de linha

O projeto usa LF em todos os arquivos de texto, definido no `.gitattributes` e no
`.editorconfig`. O editor precisa respeitar o EditorConfig. No Windows, a configuração
`core.autocrlf` não precisa ser alterada: o `.gitattributes` tem prioridade.
