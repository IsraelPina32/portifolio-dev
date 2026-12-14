# CLAUDE.md — Portfólio de Israel Pina

Portfólio pessoal (SPA de página única) de Israel Pina, Full Stack Developer em Belém, PA.
Publicado na **Vercel**, que faz deploy de produção a partir da branch `main`.
Responda e escreva textos para o usuário em **português do Brasil**.

## Stack

- **Vite 6 + React 18 + TypeScript**, gerado originalmente pelo Lovable (plugin `lovable-tagger`).
- **Tailwind CSS 3** + componentes **shadcn/ui** (Radix) em `src/components/ui/`.
- **framer-motion** para animações, **lucide-react** para ícones.
- **Three.js** (`three` 0.170) para a androide holográfica da Home.
- Alias `@` → `src/`.

## Comandos

O projeto fica no **WSL (Ubuntu)**: `~/work/open-source/portifolio-dev`
(no Windows: `\\wsl.localhost\Ubuntu\home\israel\work\open-source\portifolio-dev`).
Node vem do nvm no Ubuntu, então rode os comandos num shell de login.

```bash
npm run dev      # servidor em http://localhost:8080 (porta definida em vite.config.ts)
npm run build    # build de produção (dist/)
npm run lint     # ESLint
```

- Para testar o build sem sujar o projeto: `npx vite build --outDir /tmp/pf-build-check --emptyOutDir`.
- O aviso de "chunk grande" no build vem do Three.js e é esperado.
- `npx tsc -p tsconfig.app.json` falha por um erro **pré-existente** em `tsconfig.app.json` (`ignoreDeprecations` inválido); o build do Vite não é afetado.

## Estrutura

```
src/
├── pages/Index.tsx          # monta as seções na ordem abaixo
├── pages/NotFound.tsx       # página 404 (chuva Matrix vermelha)
├── components/
│   ├── Hero.tsx             # Home: nome, links, botão de idioma, androide, fundo
│   ├── HologramAndroid.tsx  # androide 3D (Three.js) que segue o mouse
│   ├── Android.tsx          # androide procedural antiga (fallback se o .glb falhar)
│   ├── MatrixRain.tsx       # chuva de caracteres cinza no fundo da Home
│   ├── LightCurtain.tsx     # cortina de fios de luz + piso pontilhado da Home
│   ├── LanguageToggle.tsx   # seletor PT | EN estilo Apple
│   ├── About.tsx, Technologies.tsx, Projects.tsx, Experience.tsx, Contact.tsx, Footer.tsx
│   └── ui/                  # shadcn/ui (não editar sem necessidade)
├── i18n/
│   ├── translations.ts      # TODOS os textos do site, em pt e en
│   ├── LanguageContext.tsx  # LanguageProvider (salva o idioma no localStorage)
│   ├── context.ts           # o React context
│   └── useLanguage.ts       # hook: const { t, lang, setLang } = useLanguage()
├── assets/images/           # imagens dos cards de projetos
└── index.css                # tokens de cor (HSL) e utilitários (hologram-*, light-*)
public/models/cabeca.glb     # cabeça 3D usada pelo holograma
```

Ordem das seções: Hero → About → Technologies → Projects (`id="projects"`) → Experience → Contact → Footer.

## Idiomas (PT/EN)

- **Nunca escreva texto visível direto no JSX.** Adicione a chave em `src/i18n/translations.ts`,
  nos objetos `pt` **e** `en`, e use `t.secao.chave` no componente.
- O tipo `Translations` vem de `pt`; se faltar uma chave em `en`, o TypeScript acusa.
- Projetos: os textos ficam em `t.projects.items[id]`; os dados (imagem, links, tecnologias) ficam em `Projects.tsx`.
- Experiência: `t.experience.items` contém os textos **e** as tecnologias; os ícones ficam em
  `Experience.tsx`, no array `icons`, **na mesma ordem** dos itens.
- Categorias de Tecnologias (Frontend, Language, Database, Cloud…) são traduzidas por `t.technologies.categories`.

## Design

- Tema escuro elegante: fundo quase preto **levemente quente** (`--background: 25 10% 6%`), texto cinza claro e destaque
  `brand`, que é **cobre/âmbar vivo** `hsl(28 75% 55%)` (`brand-light` para brilhos e hover). Texto sobre `bg-brand` é escuro (`text-brand-foreground`).
- Cores extras (tokens em `src/index.css`, classes no Tailwind), usadas **com moderação**:
  - `award` (dourado `hsl(42 95% 58%)`): selos de conquista, como o "1º lugar • Web Media" (campo `award` em `t.experience.items`);
  - `amazon` (verde-Amazônia `hsl(155 45% 45%)`): detalhes ligados à Amazônia, como o ícone do card Amazônia IA;
  - `holo` (ciano `hsl(190 70% 60%)`): **só na Home**, no halo do holograma (`.hologram-glow`).
- No card de Experiência, a cor do ícone de cada item fica no array `iconStyles` de `Experience.tsx`, na mesma ordem dos itens.
- A Home é um holograma em **cinza claro**: fundo com cortina de luz e chuva Matrix, e uma androide feita de
  **camadas de código** em linhas verticais de luz. Os olhos são **marrom bem leve**, o cabelo é **chanel curto** e
  a cabeça segue o mouse em 3D dentro da seção.
- Botões e controles novos: estilo Apple (pílula, vidro fosco, transições suaves).
- Respeite `prefers-reduced-motion` nas animações.

## Androide holográfica (HologramAndroid.tsx)

- Carrega `/models/cabeca.glb` com GLTFLoader e desenha tudo com um `ShaderMaterial` próprio: caracteres de
  código em grade de tela, fio de luz por coluna e brilho de borda. Uma cópia só de profundidade evita ver a nuca através do rosto.
- O cabelo chanel é geometria criada em código (tampo, têmporas e "saia" cilíndrica). As medidas ficam no objeto `HAIR`,
  em proporções do modelo normalizado (altura 1, topo da cabeça em y = 0,5, olhos em y ≈ 0,15, queixo em y ≈ −0,2).
- Peças escondidas: dentes, gengiva e "drip". Os olhos (`Eyeball`, `Sclera`) giram para seguir o cursor; a íris tem tom marrom.
- Se o modelo não carregar, o componente cai para `<Android>` (versão procedural).
- **Modelo:** "Female Head Textured" de Alexander Antipov (Sketchfab), licença **CC BY 4.0**. O crédito no Footer
  é obrigatório: não remova. O arquivo foi otimizado de 35 MB para ~1,1 MB (texturas e atributos além de POSITION/NORMAL removidos).
- A personagem deve ser **original**: não copie personagens existentes (por exemplo, a Alt de Cyberpunk 2077), mesmo que o usuário cite como referência de estilo.

## Projetos (cards)

| id | Título | Repositório | Demo |
|---|---|---|---|
| 1 | Sistema de Notas | IsraelPina32/Sistema-Notas | sistema-notas-rosy.vercel.app |
| 2 | Beasts Mini Game 3D | IsraelPina32/projeto-museu-emilio | projeto-museu-emilio.vercel.app |
| 3 | Pokedex | IsraelPina32/quest-pokedex | quest-pokedex-five.vercel.app |
| 4 | Movie Prime Pro | IsraelPina32/prime-movies-clone | prime-movies-clone.vercel.app |

O nome do jogo é **"Beasts"** (não "Beats"). A imagem do card é `src/assets/images/beasts.jpg`, um print da tela inicial.

## Fluxo de trabalho (git e deploy)

- Remoto: `git@github.com:IsraelPina32/portifolio-dev.git`.
- Uma branch por mudança, **criada a partir da `main` atualizada** (`git fetch && git switch -c feat/... origin/main`).
  Branches antigas que já foram mescladas ficam desatualizadas: não continue trabalhando nelas.
- Mensagens de commit no estilo do usuário: `feat(escopo): descrição em português`.
- **Só faça commit ou push quando o usuário pedir.** Mostre o resultado antes.
- Para publicar: abra um PR para a `main` e o usuário mescla; a Vercel publica a `main`. Push em outra branch gera só Preview.
  Se uma mudança "não apareceu na Vercel", confira primeiro se o commit está na `main` (`git log origin/main`).
- O `gh` (GitHub CLI) **não está instalado**. Para abrir um PR, passe o link
  `https://github.com/IsraelPina32/portifolio-dev/compare/main...<branch>?expand=1`.

## Armadilhas do ambiente (Windows + WSL)

- O shell padrão do Ubuntu é **zsh**: `^`, `|` dentro de aspas, `==` e parênteses quebram comandos passados por
  `wsl -- bash -lc '...'`. Para qualquer coisa não trivial, escreva um script `.sh` em `/tmp` e rode `wsl -d Ubuntu -- bash /tmp/script.sh`
  (e carregue o nvm, ou use `bash -lc`, quando precisar de `npm`/`npx`).
- **Não edite arquivos do projeto pelo PowerShell** (`Get-Content`/`Set-Content`): o Windows PowerShell 5.1 lê UTF-8 como ANSI,
  estraga os acentos (ex.: "ExperiÃªncia") e adiciona BOM. Use as ferramentas de edição de arquivo.
- Evite buscas recursivas em pastas do **OneDrive** do usuário: elas disparam downloads em massa (aviso "COM Surrogate is downloading").
- O Edge headless captura páginas, mas trava em telas de carregamento de jogos 3D. Para prints, prefira o navegador do app.

## Relacionados

- Projeto Amazônia IA (card em Experiência): repositório local em `C:\Users\israe\OneDrive\Área de Trabalho\work\amazonia-ia` (Python/Flask, MLP + LightGBM, DETER/INPE).
- Jogo Beasts: `IsraelPina32/projeto-museu-emilio` (React + Three.js + React Three Fiber).
