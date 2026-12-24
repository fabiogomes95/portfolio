/* =========================================================================
   PORTFÓLIO: Fábio Gomes
   Serve às duas páginas (PT e EN). O site funciona sem este arquivo: aqui só
   há melhorias por cima do HTML.

     1. Textos por idioma        4. Lightbox
     2. Menu                     5. Galeria do HMPCF
     3. Copiar                   6. Formulário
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
        copiado: "Copiado!"
    },
    en: {
        enviando: "Sending...",
        sucesso: "Message sent. I'll get back to you as soon as I can.",
        recusado: "I couldn't send it right now.",
        alternativa: " You can also reach me at fabiogsilva@disroot.org.",
        semConexao: "Connection failed. Please try again or email me at fabiogsilva@disroot.org.",
        copiado: "Copied!"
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
        // Ctrl, Cmd ou Shift + clique: a pessoa quer abrir em outra aba.
        if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
            return;
        }
        evento.preventDefault();

        grupo = Array.from(document.querySelectorAll('[data-grupo="' + link.dataset.grupo + '"]:not([hidden])'));
        botoesDePasso.forEach(function (botao) { botao.hidden = grupo.length < 2; });
        mostrarImagem(grupo.indexOf(link));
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
                headers: { "Accept": "application/json" }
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
            // DNS falhou, etc. O fetch só dá erro nesses casos — resposta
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
