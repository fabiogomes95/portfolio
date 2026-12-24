/* =========================================================================
   PORTFÓLIO: Fábio Gomes
   Serve às duas páginas (PT e EN). O site funciona sem este arquivo: aqui só
   há melhorias por cima do HTML.

     1. Textos por idioma        5. Galeria do HMPCF
     2. Menu                     6. Formulário
     3. Copiar                   7. Vitrines (prints se revezando)
     4. Lightbox                 8. Caminho do atendimento e linha do BPA-I
   ========================================================================= */

"use strict";


/* ===== 1. Textos por idioma ===== */

/* As mensagens de retorno precisam sair no idioma da página. Em vez de duplicar
   o script, leio o <html lang="..."> e escolho o conjunto de textos.
   Qualquer coisa que não comece com "en" cai no português. */
const idioma = document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "pt";

const TEXTOS = {
    pt: {
        enviando: "Enviando...",
        sucesso: "Mensagem enviada. Respondo assim que puder.",
        recusado: "Não consegui enviar agora.",
        alternativa: " Se preferir, me chame em fabiogsilva@disroot.org.",
        semConexao: "Falha de conexão. Tente de novo ou me chame em fabiogsilva@disroot.org.",
        copiado: "Copiado!",
        pausar: "Pausar",
        continuar: "Continuar",
        posicao: "Posição "
    },
    en: {
        enviando: "Sending...",
        sucesso: "Message sent. I'll get back to you as soon as I can.",
        recusado: "I couldn't send it right now.",
        alternativa: " You can also reach me at fabiogsilva@disroot.org.",
        semConexao: "Connection failed. Please try again or email me at fabiogsilva@disroot.org.",
        copiado: "Copied!",
        pausar: "Pause",
        continuar: "Resume",
        posicao: "Position "
    }
};

const t = TEXTOS[idioma];


/* ===== 2. Menu ===== */

const menu = document.querySelector(".menu-navegacao");
const linksDoMenu = document.querySelectorAll(".menu-link");
const rodape = document.querySelector(".rodape");

// O href "#projetos" já é um seletor válido: a seção de cada link sai dele.
const secoes = Array.from(linksDoMenu)
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

const naTela = new Set();

function acenderLink() {
    // No fim da página a última seção pode ser curta demais pra chegar à
    // faixa de leitura; por isso o rodapé visível também a acende.
    const atual = naTela.has(rodape)
        ? secoes[secoes.length - 1]
        : secoes.find(function (secao) { return naTela.has(secao); });

    linksDoMenu.forEach(function (link) {
        const ativo = Boolean(atual) && link.getAttribute("href") === "#" + atual.id;
        link.classList.toggle("ativo", ativo);
    });
}

function registrar(entradas) {
    entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
            naTela.add(entrada.target);
        } else {
            naTela.delete(entrada.target);
        }
    });
    acenderLink();
}

// Margens negativas deixam só uma faixa logo abaixo do menu: a seção que
// passa por ela é a que está sendo lida.
const observadorSecoes = new IntersectionObserver(registrar, { rootMargin: "-20% 0px -70% 0px" });
secoes.forEach(function (secao) { observadorSecoes.observe(secao); });
new IntersectionObserver(registrar, { threshold: 0.9 }).observe(rodape);

// O menu tem uma ou duas linhas conforme a tela. Medir evita que o título da
// seção pare escondido atrás dele.
function ajustarEspacoDaRolagem() {
    document.documentElement.style.scrollPaddingTop = (menu.offsetHeight + 24) + "px";
}

ajustarEspacoDaRolagem();
window.addEventListener("resize", ajustarEspacoDaRolagem);


/* ===== 3. Copiar (e-mail e conta de demonstração) ===== */

const avisoCopia = document.getElementById("aviso-copia");

document.querySelectorAll("[data-copiar]").forEach(function (elemento) {
    let relogio;

    // Sem JavaScript o e-mail é um link mailto. Com ele, vira botão: o papel e
    // a barra de espaço precisam acompanhar.
    if (elemento.tagName === "A") {
        elemento.setAttribute("role", "button");
        elemento.addEventListener("keydown", function (evento) {
            if (evento.key === " ") {
                evento.preventDefault();
                elemento.click();
            }
        });
    }

    elemento.addEventListener("click", async function (evento) {
        evento.preventDefault();

        try {
            await navigator.clipboard.writeText(elemento.dataset.copiar);
        } catch (erro) {
            // Navegador bloqueou: abre o e-mail, ou seleciona o texto pra
            // pessoa copiar na mão.
            if (elemento.href) {
                window.location.href = elemento.href;
            } else {
                window.getSelection().selectAllChildren(elemento.querySelector("code"));
            }
            return;
        }

        elemento.classList.add("copiado");
        avisoCopia.textContent = t.copiado;

        clearTimeout(relogio);
        relogio = setTimeout(function () {
            elemento.classList.remove("copiado");
            avisoCopia.textContent = "";
        }, 2000);
    });
});


/* ===== 4. Lightbox ===== */

const lightbox = document.getElementById("lightbox");
const lightboxImagem = lightbox.querySelector("img");
const lightboxLegenda = lightbox.querySelector(".lightbox-legenda");
const botoesDePasso = lightbox.querySelectorAll("[data-passo]");

let grupo = [];
let posicao = 0;

function mostrarImagem(nova) {
    // O "+ length" faz o -1 dar a volta e cair na última.
    posicao = (nova + grupo.length) % grupo.length;
    const link = grupo[posicao];
    const miniatura = link.querySelector("img");

    lightboxImagem.src = link.href;
    lightboxImagem.alt = miniatura ? miniatura.alt : link.dataset.legenda;
    lightboxLegenda.textContent = link.dataset.legenda;
}

document.querySelectorAll("[data-grupo]").forEach(function (link) {
    link.addEventListener("click", function (evento) {
        // Nome de tela dentro de uma vitrine troca o quadro (seção 7).
        if (evento.defaultPrevented) {
            return;
        }
        // Ctrl, Cmd ou Shift + clique: a pessoa quer abrir em outra aba.
        if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
            return;
        }
        evento.preventDefault();

        // O quadro da vitrine repete a imagem de um dos nomes embaixo dele:
        // fica fora do grupo e abre no print que está à mostra.
        grupo = Array.from(document.querySelectorAll('[data-grupo="' + link.dataset.grupo + '"]:not([hidden]):not([data-quadro])'));
        botoesDePasso.forEach(function (botao) { botao.hidden = grupo.length < 2; });
        const inicial = link.hasAttribute("data-quadro")
            ? grupo.findIndex(function (outro) { return outro.href === link.href; })
            : grupo.indexOf(link);
        mostrarImagem(inicial);
        lightbox.showModal();
    });
});

botoesDePasso.forEach(function (botao) {
    botao.addEventListener("click", function () {
        mostrarImagem(posicao + Number(botao.dataset.passo));
    });
});

lightbox.addEventListener("keydown", function (evento) {
    if (grupo.length < 2) {
        return;
    }
    if (evento.key === "ArrowLeft") { mostrarImagem(posicao - 1); }
    if (evento.key === "ArrowRight") { mostrarImagem(posicao + 1); }
});

// O <dialog> já cuida do Esc e de devolver o foco. Falta o clique fora: tudo
// que não for a imagem nem a barra da legenda fecha.
lightbox.addEventListener("click", function (evento) {
    const dentro = evento.target.closest("img, figcaption");
    if (!dentro || evento.target.closest("[data-fechar]")) {
        lightbox.close();
    }
});


/* ===== 5. Galeria do HMPCF =====
   Procura os três prints na pasta imagens/. Os que existirem aparecem; se não
   houver nenhum, a arquitetura continua ocupando a coluna da direita.
   Enquanto faltarem, o console mostra 404 pra cada um: é esperado. */

const ancora = document.getElementById("hmpcf");
const galeria = ancora.querySelector(".galeria");

galeria.querySelectorAll(".ampliar").forEach(function (link) {
    const imagem = new Image();
    imagem.alt = link.dataset.alt;

    imagem.addEventListener("load", function () {
        link.append(imagem);
        link.hidden = false;
        galeria.hidden = false;
        ancora.classList.add("com-prints");
    });
    imagem.src = link.href;
});


/* ===== 6. Formulário (Formspree) =====
   O form já envia sozinho pelo HTML. Aqui eu só intercepto pra mostrar o
   retorno na própria página. */

const formulario = document.getElementById("formulario-contato");
const retorno = document.getElementById("retorno-formulario");

// Só ligo o comportamento se os dois existirem — assim este arquivo continua
// funcionando em qualquer página que não tenha o formulário.
if (formulario && retorno) {

    formulario.addEventListener("submit", async function (evento) {
        // Segura o envio padrão do navegador (que sairia da página).
        // Sem esta linha, todo o resto aqui embaixo não adianta nada.
        evento.preventDefault();

        const botao = formulario.querySelector(".botao-enviar");

        // Desabilito o botão pra não mandar a mensagem duas vezes por
        // clique repetido enquanto o envio está em andamento.
        botao.disabled = true;
        retorno.className = "retorno-formulario";
        retorno.textContent = t.enviando;

        try {
            const resposta = await fetch(formulario.action, {
                method: "POST",

                // FormData recolhe sozinho todos os campos que têm "name".
                // Se eu adicionar um campo novo no HTML, ele já vem junto —
                // não preciso mexer aqui.
                body: new FormData(formulario),

                // ESSE HEADER É O PULO DO GATO. Sem ele o Formspree responde
                // com um redirecionamento pra página de obrigado deles.
                // Com ele, responde em JSON e eu controlo o que aparece.
                headers: { "Accept": "application/json" },

                // Internet ruim: sem limite, ficaria em "Enviando..." pra sempre.
                signal: AbortSignal.timeout(20000)
            });

            if (resposta.ok) {
                formulario.reset(); // limpa os campos
                retorno.className = "retorno-formulario sucesso";
                retorno.textContent = t.sucesso;
            } else {
                // Chegou no Formspree mas ele recusou (cota do mês estourada,
                // campo inválido, etc). A resposta traz o motivo em JSON.
                const dados = await resposta.json().catch(function () {
                    return null;
                });

                const motivo = dados && dados.errors
                    ? dados.errors.map(function (e) { return e.message; }).join(", ")
                    : t.recusado;

                retorno.className = "retorno-formulario erro";
                retorno.textContent = motivo + t.alternativa;
            }

        } catch (erro) {
            // Cai aqui quando nem chegou a sair da máquina: internet fora,
            // DNS falhou, passou do tempo, etc. O fetch só dá erro nesses casos — resposta
            // HTTP 4xx/5xx NÃO cai no catch, por isso o if/else acima existe.
            retorno.className = "retorno-formulario erro";
            retorno.textContent = t.semConexao;

        } finally {
            // finally roda sempre, dando certo ou errado. É o lugar certo pra
            // reabilitar o botão — se eu deixasse só no try, um erro travaria
            // o botão desabilitado pra sempre.
            botao.disabled = false;
        }
    });
}


/* ===== 7. Vitrines =====
   Os prints de um projeto se revezam no mesmo quadro. Quem marca o tempo é a
   barra embaixo do nome (animação "relogio" no CSS): pausar a barra pausa tudo.
   Só um projeto anda por vez, e só se estiver na tela. */

const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const vitrines = [];
let naVez = null;

function passarAVez() {
    const prontas = vitrines.filter(function (v) { return v.naTela && !v.parada; });
    const seguinte = vitrines.indexOf(naVez) + 1;
    const proxima = prontas.find(function (v) { return vitrines.indexOf(v) >= seguinte; }) || prontas[0] || null;

    vitrines.forEach(function (v) { v.raiz.classList.remove("na-vez"); });
    naVez = proxima;
    if (proxima) {
        void proxima.raiz.offsetWidth; // força a barra a recomeçar do zero
        proxima.raiz.classList.add("na-vez");
    }
}

document.querySelectorAll("[data-vitrine]").forEach(function (raiz) {
    const quadro = raiz.querySelector(".ampliar");
    const nomes = Array.from(raiz.querySelectorAll(".ampliar-texto"));
    const pausa = raiz.querySelector(".vitrine-pausa");
    const camadas = [];
    const vitrine = { raiz: raiz, naTela: false, parada: semMovimento };
    let atual = 0;
    let altura = 0;

    function camada(i) {
        if (!camadas[i]) {
            camadas[i] = new Image();
            camadas[i].className = "camada";
            camadas[i].alt = "";
            camadas[i].src = nomes[i].href;
            quadro.append(camadas[i]);
        }
        return camadas[i];
    }

    async function mostrar(i) {
        atual = i;
        const nova = camada(i);
        try {
            await nova.decode();
        } catch (erro) {
            // Imagem não veio: fica a anterior, e a próxima volta tenta de novo
            nova.remove();
            camadas[i] = undefined;
            return;
        }
        if (atual !== i) {
            return; // trocaram de novo enquanto esta carregava
        }

        camadas.forEach(function (outra) { if (outra && outra !== nova) { outra.style.zIndex = 0; } });
        nova.style.zIndex = 1;
        nova.classList.add("visivel");
        altura += 1;
        const vez = altura;
        setTimeout(function () {
            // Só some com as de baixo depois que a nova cobriu tudo.
            if (vez === altura) {
                camadas.forEach(function (outra) { if (outra && outra !== nova) { outra.classList.remove("visivel"); } });
            }
        }, 550);

        quadro.href = nomes[i].href;
        quadro.dataset.legenda = nomes[i].dataset.legenda;
        quadro.querySelector("img:not(.camada)").alt = nomes[i].dataset.legenda;
        nomes.forEach(function (nome, n) { nome.setAttribute("aria-pressed", n === i); });
    }

    function parar(sim) {
        vitrine.parada = sim;
        raiz.classList.toggle("parada", sim);
        pausa.textContent = sim ? t.continuar : t.pausar;
        if (sim ? naVez === vitrine : !naVez) {
            passarAVez();
        }
    }

    quadro.setAttribute("data-quadro", "");
    raiz.classList.add("vitrine");
    nomes.forEach(function (nome, i) {
        nome.setAttribute("role", "button");
        nome.setAttribute("aria-pressed", i === 0);
        // Captura: roda antes do clique do lightbox.
        nome.addEventListener("click", function (evento) {
            if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
                return;
            }
            evento.preventDefault();
            mostrar(i);
            if (!semMovimento) {
                parar(true); // a pessoa escolheu: não tiro da frente dela
            }
        }, true);
        nome.addEventListener("keydown", function (evento) {
            if (evento.key === " ") {
                evento.preventDefault();
                nome.click();
            }
        });
        nome.addEventListener("animationend", function () {
            if (lightbox.open || naVez !== vitrine) {
                return;
            }
            mostrar((i + 1) % nomes.length);
            passarAVez();
        });
    });

    if (!semMovimento) {
        pausa.hidden = false;
        pausa.removeAttribute("aria-pressed");
        pausa.addEventListener("click", function () { parar(!vitrine.parada); });
        vitrines.push(vitrine);

        new IntersectionObserver(function (entradas) {
            vitrine.naTela = entradas[entradas.length - 1].isIntersecting;
            if (vitrine.naTela ? !naVez : naVez === vitrine) {
                passarAVez();
            }
        }, { threshold: 0.6 }).observe(quadro);
    }
});

// Ampliar uma imagem segura a fila; ao fechar, ela anda de novo.
lightbox.addEventListener("close", function () { passarAVez(); });


/* ===== 8. Caminho do atendimento e linha do BPA-I ===== */

const fluxo = ancora.querySelector(".fluxo");

if (!semMovimento) {
    fluxo.classList.add("percorrer");
    const observadorFluxo = new IntersectionObserver(function (entradas) {
        if (entradas.some(function (entrada) { return entrada.isIntersecting; })) {
            fluxo.classList.add("correr");
            observadorFluxo.disconnect(); // uma vez só
        }
    }, { threshold: 0.25 }); // baixo de propósito: no celular deitado ele é mais alto que a tela
    observadorFluxo.observe(fluxo);
}

const linhaBpa = ancora.querySelector(".linha-bpa");
const textoBpa = linhaBpa.querySelector(".linha-bpa-texto");
const campoBpa = linhaBpa.querySelector(".linha-bpa-campo span");
const campos = Array.from(textoBpa.children);
let campoAceso = -1;

function acenderCampo(i) {
    if (i === campoAceso) {
        return;
    }
    if (campoAceso >= 0) {
        campos[campoAceso].classList.remove("aceso");
    }
    campoAceso = i;
    campos[i].classList.add("aceso");
    campoBpa.textContent = t.posicao + campos[i].dataset.posicao + ": " + campos[i].dataset.campo;
}

function campoDoEvento(evento) {
    const i = campos.indexOf(evento.target);
    if (i >= 0) {
        acenderCampo(i);
    }
}

textoBpa.addEventListener("pointerover", campoDoEvento);
textoBpa.addEventListener("click", campoDoEvento);

// Teclado: a linha recebe foco e as setas andam de campo em campo.
textoBpa.tabIndex = 0;
campoBpa.setAttribute("aria-live", "polite");
textoBpa.addEventListener("keydown", function (evento) {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (passo) {
        evento.preventDefault();
        acenderCampo((Math.max(campoAceso, passo > 0 ? -1 : 0) + passo + campos.length) % campos.length);
    }
});

// Quando o último campo entra, o procedimento acende como exemplo.
campos[campos.length - 1].addEventListener("animationend", function () {
    if (campoAceso < 0) {
        acenderCampo(8);
    }
});
