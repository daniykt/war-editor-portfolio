<div align="center">

<img src="docs/assets/banner.png" alt="War Editor: portfólio de Felipe Guerra, editor de vídeo" width="100%">

<br>

---

![React](https://img.shields.io/badge/React-1B1919?style=for-the-badge&logo=react&logoColor=F5E8C7)
![Vite](https://img.shields.io/badge/Vite-1B1919?style=for-the-badge&logo=vite&logoColor=F5E8C7)
![TypeScript](https://img.shields.io/badge/TypeScript-1B1919?style=for-the-badge&logo=typescript&logoColor=F5E8C7)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-1B1919?style=for-the-badge&logo=tailwindcss&logoColor=F5E8C7)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-1B1919?style=for-the-badge&logo=shadcnui&logoColor=F5E8C7)
![Motion](https://img.shields.io/badge/Motion-1B1919?style=for-the-badge&logoWidth=28&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgNDAgMTI4IDQ4IiB3aWR0aD0iMzciIGhlaWdodD0iMTQiPjxwYXRoIGZpbGw9IiNGNUU4QzciIGQ9Ik00OC4zNzkgMzkuOTk3TDIzLjA2MyA4OC4wMDNIMEwxOS43NyA1MC41MmMzLjA2NC01LjgxNCAxMC43MDgtMTAuNTIzIDE3LjA3OC0xMC41MjNaTTEwNC45MzcgNTJjMC02LjYzMSA1LjE2Mi0xMi4wMDIgMTEuNTMxLTEyLjAwMlMxMjggNDUuMzY4IDEyOCA1MmMwIDYuNjI5LTUuMTYyIDEyLTExLjUzMiAxMmMtNi4zNjkgMC0xMS41MzEtNS4zNy0xMS41MzEtMTIuMDAxTTUyLjcwMyAzOS45OTdoMjMuMDYzTDUwLjQ1IDg4LjAwM0gyNy4zODdabTI3LjIzOCAwaDIzLjA2M0w4My4yNDEgNzcuNDhjLTMuMDY1IDUuODE0LTEwLjcxNSAxMC41MjMtMTcuMDg0IDEwLjUyM0g1NC42MjVaIi8%2BPC9zdmc%2B)
![Vitest](https://img.shields.io/badge/Vitest-1B1919?style=for-the-badge&logo=vitest&logoColor=F5E8C7)

[![CI](https://img.shields.io/github/actions/workflow/status/daniykt/war-editor-portfolio/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/daniykt/war-editor-portfolio/actions)
![Idiomas](https://img.shields.io/badge/idiomas-PT%20%7C%20EN-C6D3F5?style=flat-square)

<br>

<img src="docs/assets/telas.png" alt="Quatro telas do site no celular: abertura, depoimentos, sobre e contato" width="100%">

<br>

<img src="docs/assets/tela-desktop.png" alt="Abertura do site no computador" width="100%">

</div>

---

## War Editor

Redesign do portfólio do editor de vídeo **Felipe Guerra** (War Editor), reconstruído do zero como projeto de estudo em design system, tipografia e motion.

O visual segue o Custom Editing Kit do War: fundo escuro, creme, azul claro, fonte pixelada nos títulos e movimento em passos, como em stop-motion.

> [!NOTE]
> A landing está completa em português e inglês, publicada em [war-editor-portfolio.vercel.app](https://war-editor-portfolio.vercel.app).

---

## O que tem no site

| Seção | O que faz |
|---|---|
| **Abertura** | Menu, frase animada e o vídeo em destaque |
| **Talking-head** e **Motion** | Vídeos do YouTube que abrem em um modal, com 1 vertical e 3 horizontais por seção |
| **Depoimentos** | Fala, foto, canal e número de inscritos de cada cliente |
| **Sobre** | Retrato com as mãos em pixel art, texto e ferramentas |
| **Contato** | Copiar o e-mail, abrir o app de e-mail, Instagram e Discord |
| **Faixa** | Texto grande que anda com a rolagem, entre os vídeos e os depoimentos |
| **Rodapé** | Voltar ao topo, YouTube, idioma e crédito |
| **Idioma** | Segue o navegador (PT ou EN) e guarda a escolha do toggle |

<details>
<summary><b>Detalhes de movimento e acessibilidade</b></summary>

<br>

- **Frase de abertura:** entra palavra por palavra (intervalo de 80ms) em 4 passos; a palavra de destaque dá um salto e muda de cor.
- **Parágrafo e botão:** o parágrafo surge em fade; o botão entra com ease-out depois da frase.
- **Capítulos e depoimentos:** número, título e faixa entram em passos quando aparecem na tela.
- **Idioma:** a troca faz uma varredura em degraus de pixel, nos navegadores com View Transitions.
- **Card do retrato:** inclina com o mouse.
- **Cursor:** com mouse, uma mão em pixel art acompanha o ponteiro; campos de texto e o player mantêm o cursor do sistema.
- **Modal de vídeo:** abre a partir do card clicado.
- **Som no clique:** efeitos curtos em links e botões, só com mouse.
- **Reduzir movimento:** com a opção ativa no sistema, os deslocamentos são desativados.

</details>

---

## Design system

<img src="docs/assets/design-system.png" alt="Cores bg #1b1919, primary #f5e8c7, accent #c6d3f5 e text #f5f4f0; fontes Jersey 25 e Raleway; mãos em pixel art" width="100%">

Os tokens ficam em [`src/index.css`](src/index.css). Há ainda o `surface` (`#221f1e`), usado no fundo das cartelas.

<details>
<summary><b>Tipografia</b></summary>

<br>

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

</details>

<details>
<summary><b>Breakpoints</b></summary>

<br>

| Faixa | Largura | O que muda |
|---|---|---|
| base (mobile) | < 768px | Uma coluna. O menu é uma barra fixa no rodapé, com o link de contato em destaque. Botão do Hero oculto (a barra já tem o link). |
| `md` (tablet) | 768px a 1023px | Mais respiro lateral e títulos maiores. Vídeos em duas colunas. Barra fixa centralizada, com 480px. |
| `lg` (laptop) | 1024px a 1279px | Menu no topo, em linha. Botão do Hero visível. Vídeos em três colunas e Sobre em duas. |
| `xl` (desktop) | ≥ 1280px | Hero em duas colunas: texto à esquerda, vídeo à direita. |

</details>

---

## Como o conteúdo chega na tela

```mermaid
flowchart LR
    DATA["src/data<br/>vídeos, depoimentos, contatos"]
    I18N["src/i18n<br/>textos em PT e EN"]
    UI["src/components<br/>seções da página"]
    PAGE["Página única<br/>React + Vite"]
    YT["YouTube<br/>capas e player"]

    DATA --> UI
    I18N --> UI
    UI --> PAGE
    PAGE -. "capas na página, player no clique" .-> YT
```

Não há back-end nem banco de dados. O site é estático.

---

## Stack

<img src="docs/assets/stack.png" alt="Stack: React 19, TypeScript 6, Vite 8, Tailwind CSS v4, shadcn/ui, Motion, Vitest, GitHub Actions, Penpot e Vercel" width="100%">

<details>
<summary><b>Stack em texto</b></summary>

<br>

| Camada | Escolha |
|---|---|
| Interface | **React 19** + **TypeScript 6** |
| Build | **Vite 8** |
| Estilo | **Tailwind CSS v4** + **shadcn/ui** (sobre Base UI) |
| Animação | **Motion** (antigo Framer Motion) |
| Testes | **Vitest** + **Testing Library** |
| CI | **GitHub Actions**: lint, testes e build |
| Design | **Penpot** |
| Deploy | **Vercel** |

</details>

<div align="center">

| Testes | Idiomas | Vídeos |
|:-:|:-:|:-:|
| **211** | **2** | **8 + showreel** |

</div>

---

## Para devs

<details>
<summary><b>Como rodar</b></summary>

<br>

> **Pré-requisitos:** Node.js 22.22.2+ (linha 22), 24.15.0+ (linha 24) ou 26+, e npm.

```bash
git clone https://github.com/daniykt/war-editor-portfolio.git
cd war-editor-portfolio
npm ci
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checa os tipos e gera o build de produção |
| `npm run preview` | Serve localmente o build gerado |
| `npm run lint` | Roda o ESLint |
| `npm test` | Vitest em modo watch |
| `npm test -- --run` | Roda os testes uma vez |
| `npm run cn:build` | Gera as tabelas do `cn` (`src/lib/cn-tables.ts`) |

O CI roda lint, testes e build em cada pull request e a cada push na `main`.

</details>

<details>
<summary><b>Onde editar o conteúdo</b></summary>

<br>

- **Vídeos:** `src/data/videos.ts` guarda o ID do YouTube, a categoria e o formato. Cada seção mostra 1 vertical e 3 horizontais.
- **Textos e títulos:** `src/i18n/pt.json` e `src/i18n/en.json`. As duas listas precisam ter as mesmas chaves.
- **Depoimentos e contatos:** `src/data/testimonials.ts` e `src/data/contact.ts`.

</details>

<details>
<summary><b>Estrutura de pastas</b></summary>

<br>

```text
war-editor-portfolio/
├── .github/            # CI e modelo de issue
├── docs/assets/        # imagens deste README
├── public/             # favicon, imagens de compartilhamento e do showreel, robots.txt
└── src/
    ├── assets/         # imagens importadas pelo código
    ├── components/
    │   ├── about/       # seção Sobre: retrato e inclinação do card
    │   ├── chapter/     # título de capítulo das seções
    │   ├── contact/     # seção Contato e botões de copiar
    │   ├── cursor/      # cursor em forma de mão
    │   ├── feedback/    # depoimentos
    │   ├── hero/        # seção Hero e a frase animada
    │   ├── layout/      # Nav, toggle de idioma e Footer
    │   ├── lower-third/ # faixa com nome e função
    │   ├── strip/       # faixa de texto que anda com a rolagem
    │   ├── ui/          # componentes shadcn/ui
    │   ├── video/       # card, seção e modal de vídeo
    │   └── Styleguide.tsx  # referência visual (não usada na aplicação)
    ├── data/           # vídeos, depoimentos, contatos, ferramentas e mãos
    ├── hooks/          # hooks da aplicação
    ├── i18n/           # textos em PT e EN
    ├── lib/            # utilitários
    ├── test/           # setup do Vitest
    ├── App.tsx
    ├── index.css       # tokens e typographies
    └── main.tsx
```

</details>

<details>
<summary><b>Deploy e compartilhamento</b></summary>

<br>

A Vercel está ligada ao repositório: cada pull request gera uma prévia, e o merge na `main` publica em produção.

O título, a descrição e as tags Open Graph estão no `index.html`. A imagem de compartilhamento é `public/og-image.jpg` (1200 × 630). `og:url` e `og:image` usam o endereço `https://war-editor-portfolio.vercel.app`: se o domínio mudar, atualize o `index.html`.

</details>

<details>
<summary><b>Fluxo de trabalho</b></summary>

<br>

- **Scrum no GitHub:** cada tarefa é uma issue, agrupada em sprints por milestones.
- **Branches:** uma por issue, com pull request para a `main` depois do CI verde.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em português (`feat:`, `fix:`, `docs:`, `chore:`…).
- **Fim de linha:** LF em todos os arquivos de texto, definido no `.gitattributes` e no `.editorconfig`. No Windows, não é preciso alterar o `core.autocrlf`.

</details>

---

## Direitos

Todos os direitos reservados. O código está disponível para consulta; vídeos, marca, retrato e artes pertencem aos respectivos titulares. Veja o [LICENSE](LICENSE).

---

<div align="center">

Design e desenvolvimento: **Danilo Silva** ([daniykt](https://github.com/daniykt))<br>
Vídeos, marca e retrato: **Felipe Guerra** ([War Editor](https://www.youtube.com/@War.Editor))

</div>
