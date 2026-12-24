# DESIGN.md: redesign do portfólio

Status: **aprovado e implementado em 24/12/2026.**

## 1. Direção

Página editorial, escura e sóbria, para ser lida em 20 segundos por quem contrata: quem é, o que está em produção, como falar com ele.

- **O que fica na memória:** o HMPCF, com o caminho real do dado, da recepção do hospital até o arquivo de faturamento do SUS. É a única peça grande da página.
- **Um acento só:** azul-petróleo claro, em links, foco e no botão principal.
- **Verde só no ponto de status** de "Em produção" e "Ao vivo".
- **Continua sem framework e sem build:** HTML, CSS e JavaScript puro no GitHub Pages.

## 2. Cores

Tudo vira token em `:root`. Nenhuma cor escrita fora desse bloco.

| Token | HEX | Uso | Contraste sobre fundo / superfície |
|---|---|---|---|
| `--cor-fundo` | `#151617` | Página (60%) | |
| `--cor-superficie` | `#1C1E1F` | Projetos, campos, lightbox (30%) | |
| `--cor-elevada` | `#25282A` | Hover de linha e de botão secundário | |
| `--cor-borda` | `#303436` | Divisórias e contornos de 1px | decorativa |
| `--cor-controle` | `#6F777A` | Contorno de campo e botão | 4,0 / 3,7 |
| `--cor-texto` | `#ECEDED` | Títulos e texto principal | 15,4 / 14,3 |
| `--cor-texto-2` | `#B1B6B8` | Descrições | 8,8 / 8,2 |
| `--cor-texto-3` | `#8F9699` | Datas, legendas, rótulos | 6,0 / 5,6 |
| `--cor-acento` | `#86B8C6` | Link, foco e botão principal (10%) | 8,4 / 7,7 |
| `--cor-acento-hover` | `#A3CCD7` | Hover do acento | 10,5 / 9,7 |
| `--cor-status` | `#4DB07F` | Só o ponto de status | 6,8 / 6,2 |
| `--cor-erro` | `#F0958C` | Só erro do formulário | 8,1 / 7,5 |

O botão principal usa `--cor-fundo` como texto sobre o acento (8,4). Mínimos: 4,5 para texto e 3,0 para controles (WCAG AA).

## 3. Tipografia

**Geist** e **Geist Mono**, em `.woff2` variável, hospedadas em `fontes/` junto da licença OFL. Nenhuma requisição a servidor de terceiros.

| Papel | Fonte | Desktop | Celular |
|---|---|---|---|
| Nome (h1) | Geist 600 | 64px / 1,0 | 44px |
| Posicionamento | Geist 500 | 24px / 1,3 | 20px |
| Título de seção (h2) | Geist 600 | 32px / 1,15 | 26px |
| Projeto âncora | Geist 600 | 36px / 1,1 | 28px |
| Título de projeto | Geist 600 | 20px / 1,3 | 19px |
| Texto | Geist 400 | 16px / 1,6 | 16px |
| Período, status, stack, legenda | Geist Mono 400 | 13px / 1,5 | 13px |

- `tabular-nums` em períodos e números.
- Rótulos em caixa normal, sem maiúsculas espaçadas.
- Stack como texto corrido em mono, sem pílula em volta de cada item.

## 4. Espaço e forma

- **Escala:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px.
- **Largura:** 1120px centralizados; texto corrido até 64 caracteres por linha.
- **Entre seções:** 128px no desktop, 80px no celular.
- **Cantos:** 6px em botões e campos, 8px em imagens e projetos.
- **Separação:** borda de 1px. Sem sombra, brilho, gradiente ou desfoque.

## 5. Estrutura

Mesma ordem nos dois idiomas. "Sobre" sai do menu: o resumo sobe para o topo e a formação vai para "Experiência".

### Navegação

`Fábio Gomes` à esquerda; Projetos, Experiência, Stack, Contato e `PT / EN` à direita. Fundo sólido, com o idioma atual marcado.

### Topo

| | PT | EN |
|---|---|---|
| Disponibilidade | Disponível para vagas remotas · Back-end & Automação | Available for remote roles · Back-end & Automation |
| Nome | Fábio Gomes | Fábio Gomes |
| Posicionamento | Desenvolvedor Python para automação e sistemas internos | Python developer for automation and internal systems |
| Resumo | Mantenho em produção o sistema que um hospital municipal usa na recepção, na gestão e no faturamento do SUS. Também construo aplicações full-stack com FastAPI, React e PostgreSQL. | I run the system a public hospital in Brazil uses for reception, management and public health billing. I also build full-stack apps with FastAPI, React and PostgreSQL. |
| Ações | **Baixar currículo (PDF)**, Copiar e-mail, GitHub, LinkedIn | **Download CV (PDF)**, Copy email, GitHub, LinkedIn |

O ponto da disponibilidade é cinza-claro, porque o verde fica reservado a sistemas no ar. Tudo cabe sem rolar em 1366×768.

### Projetos

**Âncora: HMPCF Automation System** (`● Em produção`), largura total, 2 colunas.

```
┌─────────────────────────────┬──────────────────────────────┐
│ ● Em produção               │ Com prints: galeria          │
│ HMPCF Automation System     │  ┌────────────────────────┐  │
│ Resumo em 2 linhas          │  │ Desktop                │  │
│ 4 resultados                │  └────────────────────────┘  │
│ Stack · Ver no GitHub       │  ┌─────────┐ ┌────────────┐  │
│                             │  │ Celular │ │ Relatório  │  │
├─────────────────────────────┴──┴─────────┴─┴────────────┴──┤
│ Arquitetura (fluxo na horizontal, largura toda)            │
└────────────────────────────────────────────────────────────┘
```

- **Arquitetura:** Recepção → FastAPI + PostgreSQL → Painel e Auditoria → BPA local + Firebird → arquivo BPA-I. Sem IP, porta, usuário ou nome de serviço.
- **Sem os prints**, a coluna da direita mostra a arquitetura em tamanho maior. Assim o site pode ser publicado antes deles, sem caixa vazia nem "em breve".
- **Com os prints**, a galeria aparece sozinha e a arquitetura passa para baixo, na horizontal.

**Slot dos prints.** Basta colocar estes arquivos, sem editar HTML:

| Arquivo em `imagens/` | Conteúdo | Tamanho sugerido |
|---|---|---|
| `hmpcf-desktop.webp` | Recepção ou painel | 1440×900 |
| `hmpcf-mobile.webp` | App da diretoria | 780×1688 |
| `hmpcf-relatorio.webp` | Página do relatório em PDF | 1240×1754 |

Usar somente dados fictícios. Borrar nome não basta: CPF, CNS, prontuário, data de nascimento e endereço também identificam.

**Grade de 2 colunas:**

| Linha | Esquerda | Direita |
|---|---|---|
| 1, com prints | BarrioERP | CoTrip `● Ao vivo`, com e-mail e senha da demo copiáveis |
| 2, só texto | Chapa Delivery | Controle de Atendimentos do Cadastro Único `● Em produção` |

Cada um traz título, 1 frase, até 3 resultados, stack e links, sempre na mesma posição. Status que não seja produção ou ao vivo aparece em texto cinza, sem ponto.

**Outros projetos e estudos**, uma linha por item, com nome, descrição curta, stack e links:

1. io.legenda, com "Ver tela" abrindo o print
2. KOrreio, com "Ver tela" abrindo o print
3. Luma Control
4. Análise Preditiva de Evasão Acadêmica
5. Sheet2Zap MVP
6. Sanji.Fit
7. Driver POS80 para Arch Linux

No celular, cada linha vira duas: nome e links em cima, descrição embaixo.

### Experiência

Período em mono à esquerda (`2025 — atual`, `2021 — 2025`), cargo, instituição e 3 a 4 resultados à direita. Fecha com uma linha de formação: Análise e Desenvolvimento de Sistemas, Centro Universitário Senac, 2025 — 2027 (em curso).

### Stack

Matriz de 4 linhas, rótulo à esquerda e itens à direita:

| Grupo | Itens |
|---|---|
| Back-end & Dados | Python, FastAPI, Flask, SQLAlchemy, Alembic, PostgreSQL, Pandas |
| Front-end | TypeScript, React, Next.js, Tailwind CSS |
| Infraestrutura & Qualidade | Linux, Docker, Git, GitHub Actions, pytest |
| Fluxo com IA | Claude, NotebookLM |

### Contato

Canais diretos à esquerda (Copiar e-mail, LinkedIn, GitHub, Currículo) e formulário compacto à direita. No celular, os canais vêm primeiro.

## 6. Interação

| Elemento | Comportamento |
|---|---|
| Botões | Cor em 150ms; `scale(0.97)` ao pressionar, em 120ms |
| Copiar e-mail e demo | O texto vira "Copiado!" por 2s, sem mudar a largura, e é anunciado a leitores de tela |
| Lightbox | `<dialog>` nativo; opacidade e `scale(0.97 → 1)` em 220ms, saída em 150ms; legenda, setas quando há mais de uma imagem |
| Fechar lightbox | `Esc`, clique fora ou botão; o foco volta para a imagem de origem |
| Imagens | Hover só clareia a borda |
| Prints | Revezam no mesmo quadro a cada 4s, um projeto por vez e só na tela. A barra sob o nome é o relógio. Param com o mouse em cima, no botão Pausar ou ao escolher uma tela |
| Caminho do atendimento | As ligações se desenham uma vez, da Recepção ao Arquivo BPA-I, em cerca de 2s |
| Linha do BPA-I | Ao abrir, os campos entram na ordem em que o gerador escreve; mouse, toque ou setas mostram o que é cada um |
| Rolagem | Sem animação de entrada nas seções |

**Regra:** animação só entra se explicar algo do projeto. Nada de seção surgindo, cartão flutuando, texto se digitando, número contando, partícula ou gradiente em movimento.

- Hover só em aparelhos com mouse. `prefers-reduced-motion` remove todo movimento.
- **Sem JavaScript:** o conteúdo aparece inteiro, as imagens abrem como link, o e-mail vira `mailto:` e o formulário envia normalmente.
- Ícones em SVG no próprio HTML (traçado Lucide, 1,5px). GitHub e LinkedIn ficam só em texto.

## 7. O que se mantém

- URLs `/portfolio/` e `/portfolio/en/`, `canonical`, `hreflang` e Open Graph.
- Todos os links de projetos, os dois PDFs, a demo do CoTrip e o formulário do Formspree.
- Âncora `#chapa-delivery`; as seções que continuam mantêm o `id` atual.
- Textos em PT e EN sempre alterados juntos.

## 8. Arquivos do passo 2

| Arquivo | Mudança |
|---|---|
| `index.html`, `en/index.html` | Nova estrutura |
| `style.css` | Reescrito com os tokens |
| `script.js` | Mantém menu ativo e formulário; ganha copiar, lightbox e galeria do HMPCF; perde a revelação ao rolar e o botão de topo |
| `fontes/` | Novo: Geist, Geist Mono e licença |
| `og-banner-1200x630.png` e favicon | Refeitos, pois os atuais são verdes |
| `README.md` | Estrutura e decisões atualizadas |

## 9. Verificação antes de entregar

- Capturas em 360, 390, 768, 1366×768 e 1920px, nos dois idiomas, sem rolagem horizontal.
- Teste com e sem os prints do HMPCF.
- Teclado: menu, copiar, lightbox (abrir, `Esc`, retorno do foco) e formulário, sem enviar mensagem real.
- Todos os links, contraste AA e página sem JavaScript.
- Mesmo número de projetos, resultados e links em PT e EN.
