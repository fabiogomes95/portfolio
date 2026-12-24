"""Gera os currículos em PDF: visual (2 colunas) e ATS (1 coluna), em PT e EN.

Editar os textos aqui embaixo e rodar, de qualquer pasta:
    pip install playwright pypdf && playwright install chromium
    python curriculo/gerar.py
Para com erro se algum passar de uma página. PT e EN sempre mudam juntos.
"""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent

PT = dict(ats='curriculo-ats.pdf', lang='pt-BR',
    pdf='curriculo-fabio-gomes.pdf',
    titulo='Currículo de Fábio Gomes, Desenvolvedor Python & Automação',
    cargo='Desenvolvedor Python · Back-end &amp; Automação',
    local='Natal, RN, Brasil · Disponível para vagas remotas',
    port='fabiogomes95.github.io/portfolio/',
    h=['Resumo','Experiência','Projetos','Contato','Stack','Formação','Certificações','Idiomas'],
    resumo='Desenvolvedor Python para automação e sistemas internos. Mantenho em produção o sistema que um hospital municipal usa na recepção, na gestão e no faturamento do SUS. Venho do suporte de TI e entendo a operação antes de escrever código.',
    exp=[('Supervisor de Setor de Informática e Tecnologia','Prefeitura de Extremoz, RN · maio 2025 – atual',['Desenvolvo e mantenho o sistema do Hospital Pres. Café Filho.','Automatizei o faturamento ambulatorial do SUS, antes feito à mão.','Zerei um passivo de digitação de dezenas de milhares de registros.','Levei a recepção das planilhas para a web, com 311 mil entradas antigas.']),
('Técnico de Manutenção e Suporte em Informática','Prefeitura de Extremoz, RN · meio período · mar. 2021 – abr. 2025',['Manutenção e configuração de estações de trabalho e redes locais.','Atendimento aos usuários nas demandas técnicas do dia a dia.']),
('Agente de Atendimento ao Cliente','Teleperformance Brasil · nov. 2018 – jul. 2022',['Atendimento receptivo, com foco em resolver no primeiro contato.'])],
    proj=[('HMPCF Automation System','em produção','https://github.com/fabiogomes95/HMPCF-Automation-System','Gera o arquivo BPA-I validado byte a byte contra o layout do DATASUS. Audita toda escrita, faz backup noturno criptografado e testado, e roda os testes a cada push. FastAPI, PostgreSQL, React, Firebird, pytest.'),
('BarrioERP','código privado','','ERP multi-tenant para bares e restaurantes, com permissões por função (RBAC) e optimistic locking nas comandas. FastAPI, SQLAlchemy 2.1, PostgreSQL, React, TypeScript.'),
('Controle de Atendimentos do Cadastro Único','em produção','https://github.com/fabiogomes95/cadunico-extremoz','Aplicativo desktop offline, com histórico por pessoa e relatórios em Excel. Electron, SQLite.'),
('CoTrip','ao vivo','https://cotrip-chi.vercel.app','Quadros compartilhados para planejar viagens em grupo. Next.js, TypeScript, Prisma, PostgreSQL.'),
('Chapa Delivery','protótipo','https://github.com/fabiogomes95/chapa-delivery','Delivery de hamburgueria, com Pix e pedido em tempo real. FastAPI, React, PostgreSQL.')],
    stack=[('Back-end e dados','Python, FastAPI, Flask, SQLAlchemy, Alembic, PostgreSQL, Pandas'),('Front-end','TypeScript, React, Next.js, Tailwind CSS'),('Infraestrutura e qualidade','Linux, Docker, Git, GitHub Actions, pytest')],
    form=('Tecnólogo em Análise e Desenvolvimento de Sistemas','Centro Universitário Senac<br>ago. 2025 – ago. 2027 (em curso)'),
    emissor='Cisco NetAcad',
    cert=['Python Essentials 1','Introduction to Data Science','Linux Unhatched'],
    idi=['Português: nativo','Inglês: leitura técnica'])

EN = dict(ats='cv-ats.pdf', lang='en',
    pdf='cv-fabio-gomes.pdf',
    titulo='CV of Fábio Gomes, Python & Automation Developer',
    cargo='Python Developer · Back-end &amp; Automation',
    local='Natal, RN, Brazil · Available for remote roles',
    port='fabiogomes95.github.io/portfolio/en/',
    h=['Summary','Experience','Projects','Contact','Stack','Education','Certifications','Languages'],
    resumo="Python developer for automation and internal systems. I run the system a public hospital in Brazil uses for reception, management and public health billing. I come from IT support, which helps me understand the operation before writing code.",
    exp=[('IT Supervisor','Extremoz City Government, RN, Brazil · May 2025 – present',['Build and maintain the system behind Hospital Pres. Café Filho.',"Automated outpatient billing with SUS (public health), formerly manual.",'Cleared a data-entry backlog of tens of thousands of records.',"Moved reception from spreadsheets to the web, with 311k past entries."]),
('IT Maintenance and Support Technician','Extremoz City Government, RN, Brazil · part-time · Mar 2021 – Apr 2025',['Maintained and set up workstations and local networks.','Supported users with day-to-day technical issues.']),
('Customer Service Agent','Teleperformance Brasil · Nov 2018 – Jul 2022',['Inbound customer service, focused on first-contact resolution.'])],
    proj=[('HMPCF Automation System','in production','https://github.com/fabiogomes95/HMPCF-Automation-System','Generates the BPA-I billing file, validated byte by byte against the DATASUS layout. Audits every write, with tested, encrypted nightly backups and tests on every push. FastAPI, PostgreSQL, React, Firebird, pytest.'),
('BarrioERP','private code','','Multi-tenant ERP for bars and restaurants, with permissions per role (RBAC) and optimistic locking on open tabs. FastAPI, SQLAlchemy 2.1, PostgreSQL, React, TypeScript.'),
('Cadastro Único Service Log','in production','https://github.com/fabiogomes95/cadunico-extremoz','Offline desktop app for a social registry office, with per-person history and Excel reports. Electron, SQLite.'),
('CoTrip','live','https://cotrip-chi.vercel.app','Shared boards for planning group trips. Next.js, TypeScript, Prisma, PostgreSQL.'),
('Chapa Delivery','prototype','https://github.com/fabiogomes95/chapa-delivery',"Burger shop delivery with Pix payments and live tracking. FastAPI, React, PostgreSQL.")],
    stack=[('Back-end and data','Python, FastAPI, Flask, SQLAlchemy, Alembic, PostgreSQL, Pandas'),('Front-end','TypeScript, React, Next.js, Tailwind CSS'),('Infrastructure and quality','Linux, Docker, Git, GitHub Actions, pytest')],
    form=('Technology degree in Systems Analysis and Development','Centro Universitário Senac<br>Aug 2025 – Aug 2027 (in progress)'),
    emissor='Cisco NetAcad',
    cert=['Python Essentials 1','Introduction to Data Science','Linux Unhatched'],
    idi=['Portuguese: native','English: technical reading'])


def item(tag, texto, classe=""):
    return f'<{tag}{f" class={classe}" if classe else ""}>{texto}</{tag}>'


def link(url, texto):
    return f'<a href="{url}">{texto}</a>' if url else texto


def curto(url):
    return re.sub(r"^https?://|/$", "", url)


def contatos(d):
    return [
        ("mailto:fabiogsilva@disroot.org", "fabiogsilva@disroot.org"),
        ("https://linkedin.com/in/fabiogsilva95", "linkedin.com/in/fabiogsilva95"),
        ("https://github.com/fabiogomes95", "github.com/fabiogomes95"),
        (f"https://{d['port']}", "fabiogomes95.github.io/portfolio"),
    ]


def html(d, ats):
    h = d["h"]
    secao = lambda titulo, corpo: f"<section><h2>{titulo}</h2>{corpo}</section>"

    experiencia = "".join(
        "<article>" + item("h3", cargo) + item("p", meta, "meta")
        + "<ul>" + "".join(item("li", i) for i in itens) + "</ul></article>"
        for cargo, meta, itens in d["exp"])

    # No ATS o endereço aparece escrito: muito portal descarta o link.
    projetos = "".join(
        "<article><h3>" + link(url, nome) + f' <span class="meta situacao">· {situacao}'
        + (" · " + link(url, curto(url)) if ats and url else "") + "</span></h3>" + item("p", texto) + "</article>"
        for nome, situacao, url, texto in d["proj"])

    resumo = secao(h[0], item("p", d["resumo"]))
    experiencia = secao(h[1], experiencia)
    projetos = secao(h[2], projetos)
    formacao = d["form"][1]

    if ats:
        contato = '<p class="contato">' + " | ".join(link(u, t) for u, t in contatos(d)) + "</p>"
        stack = secao(h[4], "".join(item("p", f"<strong>{a}:</strong> {b}") for a, b in d["stack"]))
        corpo = resumo + stack + experiencia + projetos + secao(
            h[5], item("p", f"<strong>{d['form'][0]}</strong>, " + formacao.replace("<br>", ", "))
        ) + secao(h[6], item("p", ", ".join(d["cert"]) + f" ({d['emissor']})")
        ) + secao(h[7], item("p", ", ".join(i.replace(":", " (") + ")" for i in d["idi"]).replace("( ", "(")))
    else:
        contato = ""
        corpo = f"""<div class="colunas"><main>{resumo}{experiencia}{projetos}</main><aside>{
            secao(h[3], '<div class="contato">' + "".join(item("p", link(u, t)) for u, t in contatos(d)) + "</div>")}{
            secao(h[4], "".join(item("h3", a) + item("p", b, "meta") for a, b in d["stack"]))}{
            secao(h[5], item("h3", d["form"][0]) + item("p", formacao, "meta"))}{
            secao(h[6], item("h3", d["emissor"]) + item("p", "<br>".join(d["cert"]), "meta"))}{
            secao(h[7], item("p", "<br>".join(d["idi"]), "meta"))}</aside></div>"""

    return f"""<!DOCTYPE html><html lang="{d['lang']}"><head><meta charset="UTF-8">
<title>{d['titulo'].replace("&", "&amp;")}</title><link rel="stylesheet" href="estilo.css"></head>
<body class="{'ats' if ats else 'visual'}"><header><h1>Fábio Gomes</h1>
<p class="cargo">{d['cargo']}</p><p class="local">{d['local']}</p>{contato}</header>{corpo}</body></html>"""


def gerar(navegador, d, ats):
    # Arquivo de verdade, e não set_content: o CSS e as fontes são relativos.
    rascunho = AQUI / ".rascunho.html"
    destino = AQUI / d["ats"] if ats else RAIZ / d["pdf"]
    rascunho.write_text(html(d, ats), encoding="utf-8")
    try:
        pagina = navegador.new_page()
        pagina.goto(rascunho.as_uri())
        pagina.evaluate("document.fonts.ready")
        pagina.pdf(path=destino, prefer_css_page_size=True, print_background=True, tagged=True)
        pagina.close()
    finally:
        rascunho.unlink()

    escrita = PdfWriter(clone_from=PdfReader(destino))
    if len(escrita.pages) != 1:
        raise SystemExit(f"{destino.name}: {len(escrita.pages)} páginas. Corte texto, não a fonte.")
    escrita.add_metadata({"/Title": d["titulo"], "/Author": "Fábio Gomes"})
    escrita.write(destino)
    print("ok", destino.relative_to(RAIZ))


if __name__ == "__main__":
    with sync_playwright() as pw:
        # CHROME=/caminho usa o navegador já instalado, sem baixar outro.
        navegador = pw.chromium.launch(executable_path=os.environ.get("CHROME"))
        for dados in (PT, EN):
            for ats in (False, True):
                gerar(navegador, dados, ats)
        navegador.close()
