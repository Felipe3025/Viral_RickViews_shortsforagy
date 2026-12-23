# 🎬 Antigravity Viral Shorts Studio — Supreme Edition

> **Transforme o Google Antigravity / Gemini em uma máquina autônoma de criar vídeos virais 9:16 no estilo 2D-em-3D (Rick's Clips — e MUITO melhores).**
> 100% nativo para **Antigravity** (`GEMINI.md`, `AGENTS.md`, `.agents/skills/` com progressive disclosure e subagentes paralelos), com motor gráfico próprio **Remotion + Three.js + GLSL**, áudio procedural 48 kHz (`-14 LUFS`), **1.200 frames reais de referência** e loop automático de QA visual.

---

## 🚀 Por que este repositório é superior?

A maioria dos repositórios existentes foi feita apenas para Claude Code e sofre com motion genérico, câmeras estáticas, sombras cinzentas ou ausência de QA visual. Este estúdio sintetiza o melhor de toda a pesquisa open-source da comunidade e adapta nativamente para o **Google Antigravity / Gemini**:

| Recurso | Kits Comuns (Claude Code) | **Antigravity Viral Shorts Studio (Supreme)** |
| :--- | :--- | :--- |
| **Arquitetura de Agente** | 1 prompt gigante (`.claude/`) | **Nativo Antigravity**: `GEMINI.md` + `AGENTS.md` + **5 Skills modulares** (`.agents/skills/`) com *progressive disclosure* e delegação paralela via subagentes |
| **Motor Gráfico 3D+2D** | Primitivos lisos / fade linear | **Three.js + Remotion + GLSL**: texturas pintadas procedurais (`wood`, `brick`, `stone`, `grass`, `water`), **Sobel Ink Outlines**, **Golden-Angle Bokeh DOF**, **4 presets de luz** (`day`, `golden`, `night_reveal`, `dramatic_indoor`) e **Color Grade Split-Tone** |
| **Personagens 2D em 3D** | Estáticos ou 3 expressões | **16 expressões atuadas**, cabeça bean com contorno plum (`#241726`), chapéus/silhuetas instantâneas, walk-bob, piscar natural e sombra de contato no chão |
| **Câmera & Ritmo** | Cortes secos / holds travados | **Câmera C1 smootherstep** com micro push-in contínuo (`<15%` frames estáticos), impact shake kicks e dutch tilts |
| **Áudio & SFX** | Pago ou silencioso | **Sintetizador 48 kHz em Python** (`whoosh`, `pop`, `impact`, `boing`, `ding`, `riser`, `bed_story`) + **Sidechain Ducking** + **Masterização `-14 LUFS / -1 dBTP`** |
| **Base de Referência** | Nenhum ou links soltos | **1.200 frames reais** (20 contact sheets + 38 stills `540×960`) + **7 relatórios empíricos** + `youtube_catalog.json` (`@RicksClips3000`) + script `fetch_youtube_references.py` |
| **Controle de Qualidade** | Entrega no escuro | **Loop obrigatório de QA**: `qa_analyzer.py` (luminância, saturação, frames estáticos, LUFS) + `sbs_compare.py` (lado a lado com referências reais) |

---

## 🏗️ Arquitetura do Repositório

```text
Viral_RickViews_shortsforagy/
├── GEMINI.md                         # Regras always-on do Antigravity (12 Leis de Produção)
├── AGENTS.md                         # Protocolo multi-agente (Diretor, Mundo 3D, Áudio, QA)
├── .agents/skills/                   # 5 Skills nativas do Antigravity (Progressive Disclosure)
│   ├── viral-director/SKILL.md       # Orquestrador ponta a ponta (Fórmula 6-Beats + Storyboard)
│   ├── 3d-toon-engine/SKILL.md       # Guia técnico do motor 3D+2D, shaders e iluminação
│   ├── motion-craft-pro/SKILL.md     # Regras anti-slop (springs, stagger, VFX 2D, legendas)
│   ├── procedural-audio-studio/      # Síntese 48 kHz, cues de SFX e masterização -14 LUFS
│   └── visual-qa-critic/SKILL.md     # Auditoria quantitativa + inspeção visual obrigatória
├── engine/                           # Motor Gráfico Remotion + Three.js + Postprocessing
│   ├── src/core/
│   │   ├── theme.ts                  # Paletas, springs, easings e safe zones 9:16
│   │   ├── lights.ts                 # 4 climas calibrados (day, golden, night_reveal, indoor)
│   │   ├── camera.ts                 # Rig C1 smootherstep + breathing + impact kicks
│   │   ├── characters.tsx            # Sistema de personagens 2D-em-3D (16 expressões)
│   │   ├── vfx.tsx                   # Sprites 2D cartoon no espaço 3D
│   │   ├── captions.tsx              # Legendas virais word-by-word com spring pop
│   │   ├── PostStack.tsx             # Pipeline: Ink -> Bokeh DOF -> Split-Tone Grade
│   │   └── shaders/                  # ink.ts, lensblur.ts, grade.ts, toonMaterial.ts
│   └── src/templates/demo-short/     # Template completo pronto ("Why Bridges Ban Marching")
├── audio/
│   ├── sfx_synth.py                  # Sintetizador procedural 48 kHz (zero custo)
│   └── master_mix.py                 # Mixagem FFmpeg com sidechain ducking e -14 LUFS
├── scripts/
│   ├── doctor.py                     # Diagnóstico completo do ambiente
│   ├── fetch_youtube_references.py   # Baixa Shorts do YouTube + gera contact sheets e métricas
│   ├── qa_analyzer.py                # Mede luminância, saturação, câmera estática e LUFS
│   └── sbs_compare.py                # Compara nossos stills lado a lado com referências reais
└── references/
    ├── VIRAL_STYLE_BIBLE.md          # Bíblia de estilo e roteiro 6-Beats "Laugh at a Genius"
    ├── youtube_catalog.json          # Catálogo verificado de Shorts do @RicksClips3000
    ├── frames/                       # 38 frames em alta resolução (540x960)
    ├── contact_sheets/               # 20 contact sheets (60 frames cada = 1.200 frames!)
    └── reports/                      # 7 relatórios técnicos medidos (luz, cor, ink, câmera, DOF)
```

---

## ⚡ Quickstart (Em 3 Comandos)

### 1. Verifique o ambiente
```bash
python3 scripts/doctor.py
```

### 2. Instale o motor gráfico e gere o pacote de áudio 48 kHz
```bash
cd engine && npm install && cd ..
python3 audio/sfx_synth.py --out engine/public/audio --duration 12
```

### 3. Renderize um still ou o Short de demonstração
```bash
cd engine
npm run still:demo     # Gera engine/out/still_hook.png
npm run render:demo    # Gera engine/out/demo_short.mp4
```

### 4. (Opcional) Baixe novos vídeos de referência direto do YouTube na sua máquina
```bash
python3 scripts/fetch_youtube_references.py --catalog references/youtube_catalog.json --limit 5 --cookies-from-browser chrome
```
> *Nota:* Os **1.200 frames de referência** (20 contact sheets + 38 keyframes) e os **7 relatórios empíricos** já vêm prontos dentro de `references/` para uso imediato pelos agentes sem precisar baixar nada antes.

---

## 🤖 Como usar no Google Antigravity

Abra este repositório no **Google Antigravity** e simplesmente peça:

> *"Crie um Short viral de 60 segundos sobre por que os trilhos de trem têm um espaço a cada 12 metros, usando o estilo 2D-em-3D do estúdio, com áudio procedural e QA completo."*

O Antigravity lerá automaticamente `GEMINI.md` e ativará em sequência (e em paralelo via subagentes):
1. **`viral-director`** → pesquisa os fatos reais e escreve o roteiro nos **6 Beats Virais**.
2. **`3d-toon-engine`** + **`motion-craft-pro`** → constrói o cenário 3D pintado, iluminação dinâmica, personagens 2D expressivos, câmera C1, VFX e legendas.
3. **`procedural-audio-studio`** → sintetiza os SFX + trilha e masteriza para `-14 LUFS / -1 dBTP`.
4. **`visual-qa-critic`** → executa `qa_analyzer.py`, gera comparação lado a lado com `references/frames/` e só entrega após aprovação visual.

---

## 🙏 Créditos & Pesquisa Open-Source

Este projeto sintetiza, evolui e adapta para o ecossistema **Google Antigravity** aprendizados de referências abertas da comunidade:
- [`mromidev/claude-animated-shorts`](https://github.com/mromidev/claude-animated-shorts) (MIT) — Base de estudo de frames, relatórios técnicos e arquitetura Three.js + Remotion.
- [`haidrrrry/claude-remotion-skill`](https://github.com/haidrrrry/claude-remotion-skill) (MIT) — Leis de motion design, springs, stagger e loop de inspeção visual.
- [`Beerwerd/ricks-clips-checker`](https://github.com/Beerwerd/ricks-clips-checker) — Métricas empíricas de ritmo, câmera, pausas e loudness dos Shorts do Rick's Clips.
- [`thuann-vn/claude-3d-animated-shorts`](https://github.com/thuann-vn/claude-3d-animated-shorts) (MIT) — Evoluções de cena 3D e pipeline de áudio/legendas.

> *Aviso:* Este repositório não é afiliado ao canal Rick's Clips. Todos os frames de referência são incluídos exclusivamente para estudo de estilo visual, ritmo e engenharia de áudio. Crie sempre histórias, roteiros e vozes originais.