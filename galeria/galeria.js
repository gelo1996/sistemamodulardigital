// =============================================================
// PRAGMATIPO — GALERIA DE WORKSHOPS NO SITE
//
// No Cargo, na Code View da página, onde a galeria deve aparecer:
//
//   <div data-pragmatipo="workshops"></div>
//   <script src="https://gelo1996.github.io/sistemamodulardigital/galeria/galeria.js"></script>
//
// Mostra um card por workshop, do mais recente para o mais antigo. Ao clicar
// num card aparecem as fotografias desse workshop. A legenda aparece ao passar o
// rato por cima da fotografia, e ao clicar ela abre à largura da página, com a
// legenda por baixo e o menu do site à vista. Um vídeo aparece entre as
// fotografias e passa sozinho, sem som e em repetição, enquanto está à vista.
//
// O que se lê e o que se vê vem do workshops.json, que é feito a partir das
// pastas de workshops/ (ver README.md). Aqui só está a forma de o mostrar.
//
// Não precisa de CSS no Cargo. Tal como nas animações da produção, os estilos
// vivem dentro de uma shadow root: o CSS do site não entra lá e o nosso não
// sai. Da página, a galeria herda o tipo e o tamanho de letra (no Cargo, a
// Marist); todas as medidas daqui são em «em», ou seja, em função dessa letra.
// =============================================================

(function () {
    'use strict';

    // --- O QUE PODES AFINAR ------------------------------------------
    var COLUNAS = 4;            // cards por linha, no computador
    var CARD = 210;             // px: largura mínima de um card; se não couberem quatro assim, passam a três, a dois ou a um
    var FOLGA = 1;              // em: espaço entre os cards
    var FOTOS = 1;              // tamanho das fotografias na página do workshop (1.3 = maiores, menos por linha)
    var FOLGA_FOTOS = 0.5;      // em: espaço entre as fotografias, para os lados e para baixo
    var ESTREITO = 480;         // px: abaixo desta largura (telemóvel), uma fotografia por linha

    var TINTA = 'rgba(0, 0, 0, 0.85)';      // as cores do site
    var VERDE = 'rgb(0, 200, 0)';
    var PAPEL = '#ffffff';                  // o branco das animações, para o card
    var FUNDO_LEGENDA = 'rgba(255, 255, 255, 0.6)';     // por cima da fotografia: 0 = transparente, 1 = todo branco
    var DESFOQUE = 6;           // px: quanto se desfoca a fotografia por trás da legenda

    // Os poucos textos que não vêm das pastas.
    var TODOS = 'All workshops';
    var AINDA_NAO = '[Soon]';               // enquanto nenhum workshop tiver fotografias
    var FALHOU = 'The gallery could not be loaded.';

    // --- ONDE ESTÃO OS FICHEIROS -------------------------------------
    // A pasta deste script. Se o Cargo o correr de forma que não se saiba de
    // onde veio, vale o endereço por omissão.
    var BASE_POR_OMISSAO = 'https://gelo1996.github.io/sistemamodulardigital/galeria/';
    var eu = document.currentScript;
    var BASE = (eu && eu.src && /galeria\.js(\?|#|$)/.test(eu.src))
        ? eu.src.replace(/galeria\.js.*$/, '')
        : BASE_POR_OMISSAO;

    // --- UMA SÓ CÓPIA ------------------------------------------------
    // O Cargo é uma SPA: ao voltar à página, o script corre outra vez. Fica a
    // trabalhar a primeira cópia; as seguintes só lhe pedem para procurar.
    if (window.__pragmatipoGaleria) {
        window.__pragmatipoGaleria.procurar();
        return;
    }

    // --- ESTILOS -----------------------------------------------------
    var ESTILOS = [
        ':host { display: block; }',
        '.galeria { container: galeria / inline-size; color: ' + TINTA + '; font-weight: 400; font-style: normal; line-height: 1.25;',
        '           letter-spacing: normal; text-transform: none; text-indent: 0; text-align: left; white-space: normal; }',
        'ul, ol, dl, dd, p, h2, figure { margin: 0; padding: 0; list-style: none; font: inherit; }',
        'a, button { font: inherit; color: inherit; text-align: inherit; }',
        'a { text-decoration: none; }',
        'button { margin: 0; padding: 0; border: 0; border-radius: 0; background: none; cursor: pointer; -webkit-appearance: none; appearance: none; }',
        'img { display: block; -webkit-user-drag: none; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }',
        'a:focus-visible, button:focus-visible { outline: 2px solid ' + TINTA + '; outline-offset: 3px; }',
        'h2:focus, .dentro:focus, figure:focus { outline: none; }',
        '.verde { color: ' + VERDE + '; }',

        // Os cards
        '.cards { display: grid; gap: ' + FOLGA + 'em; padding-top: 1em;',
        '         grid-template-columns: repeat(auto-fill, minmax(min(100%, max(' + CARD + 'px, (100% - ' + FOLGA * (COLUNAS - 1) + 'em) / ' + COLUNAS + ' - 0.1px)), 1fr)); }',
        '.cards li { container-type: inline-size; }',
        '.card { display: flex; flex-direction: column; height: 100%; background: ' + PAPEL + '; }',
        '@media (hover: hover) {',
        '  .card:hover { outline: 1px solid ' + VERDE + '; outline-offset: 0; }',
        '  .card:hover .nome { text-decoration: underline; text-decoration-color: ' + VERDE + '; }',
        '}',
        '.capa { display: block; aspect-ratio: 4 / 3; overflow: hidden; background: #eeeeee; }',
        '.capa img { width: 100%; height: 100%; object-fit: cover; }',
        '.dados { display: block; padding: 0.7em 0.8em 0.9em; }',
        '.nome, .quando { display: block; }',
        // Num card estreito encolhe um pouco, para o dia e o local caberem numa linha: 1.6em são as margens dos lados do card,
        // e 16.8 o comprimento, em letras deste tamanho, de «15 & 17 December 2025 · Vila do Conde», com uma pequena folga.
        '.card .quando { font-size: min(1em, calc((100cqi - 1.6em) / 16.8)); }',
        '.quando span { display: inline-block; }',              // se mesmo assim não couberem, parte a seguir ao ponto
        '.nome { font-size: clamp(1.15em, 9.2cqi, 1.5em); line-height: 1.15; text-wrap: balance; overflow-wrap: break-word; margin-bottom: 0.25em; }',
        '.volta:hover { text-decoration: underline; text-decoration-color: #00c800; }',

        // Um workshop, com a escala das outras páginas do site (no Cargo, os estilos Titulos e Textos): o título da página tem 2em,
        // os textos 1.5em (1.35em no telemóvel e no tablet) e a letra pequena 1em. O nome tem o tamanho dos textos e o peso do título.
        '.volta { display: inline-flex; align-items: center; gap: 0.35em; padding: 1em 0; }',
        '.volta svg { width: 1.1em; height: 1.1em; }',
        // Entre o título da página e o nome, os dois enters que as outras páginas têm antes do primeiro texto.
        'h2 { font-size: 1.5em; font-weight: 500; overflow-wrap: break-word; margin-top: 2.5em; scroll-margin-top: 0.5em; }',
        'h2 + .quando { padding-top: 0.25em; }',
        '.campos { display: flex; flex-wrap: wrap; gap: 0.6em 2.5em; padding-top: 0.8em; }',
        // O texto à esquerda, em metade da largura, com um enter antes de cada parágrafo.
        '.texto { font-size: 1.5em; font-weight: 350; box-sizing: border-box; width: calc(50% - 0.33em); padding-top: 1.25em; }',
        '.texto p + p { margin-top: 1.25em; }',
        '.texto a, .campos a, .barra a { text-decoration: underline; text-decoration-color: #00c800; }',
        '.fotos { padding-top: 2em; }',
        '.linha { display: flex; align-items: flex-start; gap: ' + FOLGA_FOTOS + 'em; margin-bottom: ' + FOLGA_FOTOS + 'em; }',
        'figure { position: relative; min-width: 0; }',
        'figure button { display: block; width: 100%; background: #eeeeee; cursor: zoom-in; }',
        'figure img { width: 100%; height: auto; }',
        'figure video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }',
        // A legenda só aparece com o rato em cima. Sem rato (telemóvel, tablet), lê-se ao abrir a fotografia.
        'figcaption { position: absolute; left: 0; right: 0; bottom: 0; padding: 0.55em 0.7em 0.65em; background: ' + FUNDO_LEGENDA + ';',
        '             -webkit-backdrop-filter: blur(' + DESFOQUE + 'px); backdrop-filter: blur(' + DESFOQUE + 'px);',
        '             overflow-wrap: break-word; pointer-events: none; opacity: 0; transition: opacity 0.15s; }',
        '@media (hover: hover) { figure:hover figcaption { opacity: 1; } }',
        'button:focus-visible + figcaption { opacity: 1; }',
        '@container galeria (max-width: ' + ESTREITO + 'px) { .nome { font-size: 1.6em; } }',
        '.movel h2, .movel .texto { font-size: 1.35em; }',
        '.movel .texto { width: auto; }',

        // Uma fotografia em grande: por cima da coluna da galeria, com a cor da página. A posição é dada no colocar().
        '.grande { position: fixed; inset: 0 auto auto 0; height: 100%; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0;',
        '          color: ' + TINTA + '; font-weight: 400; line-height: 1.25; overflow: hidden; touch-action: manipulation; }',
        '.grande::backdrop { background: none; }',
        '.dentro { container-type: inline-size; box-sizing: border-box; display: flex; flex-direction: column; width: 100%; height: 100%; }',
        '.palco { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }',
        '.palco img, .palco video { flex: none; background-size: 100% 100%; object-fit: cover; cursor: pointer; }',
        '.barra { display: flex; align-items: flex-start; gap: 0 1em; padding: 0.8em 0; padding-bottom: max(1em, env(safe-area-inset-bottom)); }',
        '.barra p { flex: 1; min-width: 0; min-height: 2.5em; max-height: 6.25em; overflow-y: auto; overflow-wrap: break-word; }',
        '.botoes { flex: none; display: flex; align-items: center; margin: -0.55em -0.6em 0 0; }',
        '.botoes span { min-width: 4em; text-align: center; font-variant-numeric: tabular-nums; }',
        '.botoes button { display: grid; place-items: center; width: 2.4em; height: 2.4em; min-width: 40px; min-height: 40px; }',
        '.botoes svg { width: 1.3em; height: 1.3em; }',
        '@container (max-width: ' + ESTREITO + 'px) {',
        '  .barra { flex-wrap: wrap; justify-content: flex-end; }',
        '  .barra p { flex-basis: 100%; }',
        '  .botoes { margin-top: 0; }',
        '}',
        'svg { fill: none; stroke: currentColor; stroke-width: 2; }'
    ].join('\n');

    var SETA_ESQUERDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7"/></svg>';
    var SETA_DIREITA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
    var CRUZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';

    function porEstilos(raiz) {
        try {
            var folha = new CSSStyleSheet();
            folha.replaceSync(ESTILOS);
            raiz.adoptedStyleSheets = [folha];
        } catch (e) {                                   // browser mais antigo
            novo('style', '', raiz).textContent = ESTILOS;
        }
    }

    function novo(tag, classe, pai, texto) {
        var e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texto) e.textContent = texto;
        if (pai) pai.appendChild(e);
        return e;
    }

    // Um texto das pastas, com os endereços (https://…) clicáveis. No site leem-se sem o https:// nem a barra do fim.
    var ENDERECO = /(https?:\/\/[^\s<>"»)]+[^\s<>"»).,;:!?])/;
    function curto(endereco) { return endereco.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); }
    function semLinks(texto) {                          // o mesmo texto, onde não se pode clicar num endereço
        return (texto || '').split(ENDERECO).map(function (parte, i) { return i % 2 ? curto(parte) : parte; }).join('');
    }
    function escrever(texto, pai) {
        texto.split(ENDERECO).forEach(function (parte, i) {
            if (i % 2 === 0) { pai.appendChild(document.createTextNode(parte)); return; }
            var a = novo('a', '', pai, curto(parte));
            a.href = parte;
            a.target = '_blank';
            a.rel = 'noopener';
        });
        return pai;
    }

    // --- IMAGENS -----------------------------------------------------
    // tamanhos: [[endereço, largura, altura], …], do mais pequeno para o maior
    function razao(foto) { return foto.tamanhos[0][1] / foto.tamanhos[0][2]; }

    function porImagem(img, foto, sizes) {
        var t = foto.tamanhos, maior = t[t.length - 1];
        img.alt = semLinks(foto.legenda);
        img.draggable = false;
        img.width = maior[1];
        img.height = maior[2];
        if (sizes) img.sizes = sizes;                   // antes do srcset: o browser escolhe logo o tamanho certo
        if (t.length > 1) img.srcset = t.map(function (x) { return BASE + x[0] + ' ' + x[1] + 'w'; }).join(', ');
        img.src = BASE + t[Math.min(1, t.length - 1)][0];
    }

    // Num vídeo, tamanhos é a primeira imagem dele, e video as cópias em MP4, da mais leve para a melhor. Passa por cima dessa
    // imagem, sem som e em repetição, como um GIF. Enquanto não chega, ou se o browser não o deixar passar, fica a imagem.
    var SEM_MOVIMENTO = window.matchMedia('(prefers-reduced-motion: reduce)');     // quem pediu isto ao computador ou ao telemóvel

    function porVideo(pai, copia) {
        var v = novo('video', '', pai);
        v.defaultMuted = v.muted = v.loop = v.playsInline = v.disablePictureInPicture = v.disableRemotePlayback = true;
        v.preload = 'none';
        v.src = BASE + copia[0];
        return v;
    }
    // senao: o que fazer se o browser só o deixar passar quando a pessoa mandar (um iPhone em modo de poupança de energia, por exemplo).
    function passar(v, senao) {
        var comecou = v.play();
        if (comecou) comecou.catch(function (e) { if (senao && e.name === 'NotAllowedError') senao(); });
    }
    function largar(v) {                                // sem isto, continuava a descarregar depois de sair da página
        v.pause();
        v.removeAttribute('src');
        v.load();
    }

    // Parte as fotografias em linhas que enchem a largura toda, com a altura o mais perto possível da pedida.
    // Mantém a ordem, não corta nenhuma e evita deixar uma sozinha no fim. Devolve o tamanho de cada linha.
    function partirEmLinhas(razoes, largura, folga, altura) {
        var n = razoes.length, custo = [0], inicio = [0], linhas = [];
        for (var j = 1; j <= n; j++) {
            var soma = 0;
            custo[j] = Infinity;
            for (var i = j; i > 0; i--) {
                soma += razoes[i - 1];
                var h = (largura - (j - i) * folga) / soma;
                var c = custo[i - 1] + Math.pow(Math.log(Math.max(h, 1) / altura), 2);
                if (c < custo[j]) { custo[j] = c; inicio[j] = i - 1; }
                if (h < altura / 3) break;
            }
        }
        for (var k = n; k > 0; k = inicio[k]) linhas.unshift(k - inicio[k]);
        return linhas;
    }

    // --- UMA GALERIA NA PÁGINA ---------------------------------------
    function montar(el) {
        el.__pragmatipoGaleria = true;
        el.classList.add('mcforms-wrapper');            // com esta classe, o Cargo não usa as teclas daqui para os atalhos dele
        var raiz = el.shadowRoot || el.attachShadow({ mode: 'open' });
        raiz.textContent = '';
        porEstilos(raiz);
        // Em cima de uma fotografia não abre o menu do botão direito, que é onde está o «Guardar imagem». Isto e não as
        // deixar arrastar dificulta a cópia, mas não a impede: uma captura de ecrã, por exemplo, faz-se sempre.
        raiz.addEventListener('contextmenu', function (e) {
            if (e.target.closest('figure, .capa, .palco img, .palco video')) e.preventDefault();
        });
        var corpo = novo('div', 'galeria', raiz);
        corpo.lang = 'en';
        var g = { el: el, raiz: raiz, corpo: corpo, dados: [], aberto: null, rolamento: 0, grande: null, videos: null };
        g.regua = new ResizeObserver(function () {
            corpo.classList.toggle('movel', document.body.classList.contains('mobile'));       // o Cargo marca assim o telemóvel e o tablet
            if (g.arrumar) g.arrumar();
        });
        g.regua.observe(corpo);
        vivas.push(g);

        carregar().then(function (dados) {
            g.dados = dados;
            if (!dados.length) { novo('p', '', corpo, AINDA_NAO); return; }
            // Um endereço que diz o workshop (…/workshops#2026-11-19-…) abre-o logo. Sem isso, são os cards, mesmo
            // que no histórico tenha ficado um workshop aberto antes de se ir a outra página do site.
            var pedido = achar(g, location.hash.slice(1));
            if (!pedido && achar(g, noHistorico())) history.replaceState(null, '', location.href);
            mostrar(g, pedido, true);
        }, function () {
            novo('p', '', corpo, FALHOU);
        });
    }

    var pedidoDosDados = null;
    function carregar() {
        if (!pedidoDosDados) {
            // no-cache: pergunta sempre se há uma versão nova; se não houver, usa a que já tem
            pedidoDosDados = fetch(BASE + 'workshops.json', { cache: 'no-cache' }).then(function (r) {
                if (!r.ok) throw new Error(r.status);
                return r.json();
            }).then(function (d) { return d.workshops; });
            pedidoDosDados.catch(function () { pedidoDosDados = null; });       // da próxima vez, tenta de novo
        }
        return pedidoDosDados;
    }

    function achar(g, id) {
        return (id && g.dados.filter(function (w) { return w.id === id; })[0]) || null;
    }

    function mostrar(g, w, aChegar) {
        fecharGrande(g);
        if (g.videos) g.videos(false);
        g.videos = null;
        g.aberto = w;
        g.arrumar = null;
        g.corpo.textContent = '';
        if (w) fazerWorkshop(g, w); else fazerCards(g);
        if (aChegar) return;
        if (w) {
            // o nome do workshop à vista, se a página estava rolada para baixo
            var nome = g.raiz.querySelector('h2');
            if (nome.getBoundingClientRect().top < 0) nome.scrollIntoView({ block: 'start' });
            nome.focus({ preventScroll: true });
        } else {
            quemRola(g.el).scrollTop = g.rolamento;     // de volta aos cards, ao mesmo sítio
        }
    }

    // «5 November 2026 · Vila do Conde», no card e dentro do workshop. O card já é uma ligação: não pode ter outras.
    function quando(w, pai, dentro) {
        var el = novo(dentro ? 'p' : 'span', 'quando', pai);
        [w.data, w.local].filter(Boolean).forEach(function (texto, i, todos) {
            var parte = novo('span', '', el);
            if (dentro) escrever(texto, parte); else parte.textContent = texto;
            if (i < todos.length - 1) { parte.append(' ·'); el.append(' '); }
        });
    }

    // --- OS CARDS ----------------------------------------------------
    function fazerCards(g) {
        var ul = novo('ul', 'cards', g.corpo);
        ul.setAttribute('role', 'list');
        g.dados.forEach(function (w) {
            var a = novo('a', 'card', novo('li', '', ul));
            a.href = endereco(g, w);
            var img = novo('img', '', novo('span', 'capa', a));
            img.loading = 'lazy';
            // A largura a que a imagem se vê: a do card, ou mais se for mais comprida do que a capa, que a corta dos lados.
            var x = Math.max(1, razao(w.fotos[w.capa]) * 3 / 4);
            porImagem(img, w.fotos[w.capa], '(max-width: 600px) ' + Math.ceil(80 * x) + 'vw, ' + Math.ceil(80 * x / COLUNAS) + 'vw');
            img.alt = '';                               // o nome do workshop já diz para onde vai
            var dados = novo('span', 'dados', a);
            novo('span', 'nome', dados, w.nome);
            quando(w, dados, false);
            a.addEventListener('click', function (e) {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;      // noutro separador: segue o endereço
                e.preventDefault();
                g.rolamento = quemRola(g.el).scrollTop;
                history.pushState({ pragmatipoWorkshop: w.id }, '', comNome(g, w));
                mostrar(g, w);
            });
        });
    }

    // --- UM WORKSHOP -------------------------------------------------
    function fazerWorkshop(g, w) {
        novo('h2', '', g.corpo, w.nome).tabIndex = -1;
        quando(w, g.corpo, true);
        var outros = w.campos.filter(function (c) { return c[0] !== 'Date' && c[0] !== 'Location'; });
        if (outros.length) {
            var dl = novo('dl', 'campos', g.corpo);
            outros.forEach(function (c) {
                var par = novo('div', '', dl);
                novo('dt', 'verde', par, c[0]);
                escrever(c[1], novo('dd', '', par));
            });
        }
        if (w.texto.length) {
            var texto = novo('div', 'texto', g.corpo);
            w.texto.forEach(function (t) { escrever(t, novo('p', '', texto)); });
        }

        var fotos = novo('div', 'fotos', g.corpo), videos = [];
        var figuras = w.fotos.map(function (foto, i) {
            var figura = novo('figure');
            figura.tabIndex = -1;                       // para o foco poder ficar aqui: ver fechar()
            var botao = novo('button', '', figura);
            botao.type = 'button';
            botao.setAttribute('aria-label', (foto.video ? 'Open video ' : 'Open image ') + (i + 1) + ' of ' + w.fotos.length);
            var img = novo('img', '', botao);
            img.loading = 'lazy';
            img.decoding = 'async';
            if (foto.video) videos.push(porVideo(botao, foto.video[0]));
            if (foto.legenda) novo('figcaption', '', figura, semLinks(foto.legenda));
            botao.addEventListener('click', function (e) { abrirGrande(g, w, i, !e.detail); });
            return { el: figura, img: img, foto: foto, posta: false };
        });
        // Um vídeo só passa enquanto se vê: para ao sair da vista e quando há uma fotografia em grande por cima.
        var aVista = new IntersectionObserver(function (todos) {
            todos.forEach(function (x) { if (x.isIntersecting && !SEM_MOVIMENTO.matches) passar(x.target); else x.target.pause(); });
        });
        g.videos = function (passam) {
            videos.forEach(function (v) { if (passam) aVista.observe(v); else { aVista.unobserve(v); v.pause(); } });
        };
        g.videos(true);

        var razoes = w.fotos.map(razao), feito = '';
        g.arrumar = function () {
            var largura = fotos.clientWidth, letra = parseFloat(getComputedStyle(g.corpo).fontSize);
            if (!largura) return;
            var folga = FOLGA_FOTOS * letra, altura = (100 + largura / 5) * FOTOS, estreito = largura < ESTREITO;
            var linhas = estreito ? razoes.map(function () { return 1; }) : partirEmLinhas(razoes, largura, folga, altura);
            var forma = linhas.join() + '|' + Math.round(largura / 40);
            if (forma === feito) return;
            feito = forma;
            fotos.textContent = '';
            var i = 0;
            linhas.forEach(function (quantas) {
                var linha = novo('div', 'linha', fotos);
                var desta = figuras.slice(i, i + quantas);
                var soma = razoes.slice(i, i + quantas).reduce(function (a, b) { return a + b; }, 0);
                var h = (largura - (quantas - 1) * folga) / soma;
                // Uma linha que ficaria alta de mais (uma fotografia ao alto, sozinha) não enche a largura.
                var maximo = estreito ? Infinity : altura * 1.7;
                desta.forEach(function (f, k) {
                    var r = razoes[i + k];
                    f.el.style.flex = h > maximo ? '0 0 ' + Math.round(r * maximo) + 'px' : Math.round(r * 1000) + ' 1 0';
                    var sizes = Math.ceil(r * Math.min(h, maximo)) + 'px';
                    if (f.posta) f.img.sizes = sizes; else porImagem(f.img, f.foto, sizes);
                    f.posta = true;
                    linha.appendChild(f.el);
                });
                i += quantas;
            });
        };
        g.arrumar();

        // Para voltar aos cards, no fim da página. No cimo não é preciso: o «Workshops» do menu do site faz o mesmo.
        var volta = novo('a', 'volta', g.corpo);
        volta.href = endereco(g);
        volta.innerHTML = SETA_ESQUERDA;
        novo('span', '', volta, TODOS);
        volta.addEventListener('click', function (e) {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            voltar(g);
        });
    }

    // --- UMA FOTOGRAFIA EM GRANDE ------------------------------------
    // Ocupa a coluna da galeria, do cimo ao fundo da janela. O resto do site (no Cargo, o menu) fica à vista e a funcionar.
    // comTeclado: foi aberta com a tecla Enter ou com o espaço, e não com o rato nem com o dedo.
    function abrirGrande(g, w, i, comTeclado) {
        var varias = w.fotos.length > 1, conta = null, img = null, dedo = null, passou = -1000, aberta = true;     // img pode ser um vídeo
        // A página onde a galeria está: a primeira caixa com cor de fundo (no Cargo, a que fica à direita do menu).
        var folha = subir(g.el, function (e, estilo) { return !/^(transparent|rgba)|\//.test(estilo.backgroundColor); });
        // Um popover fica por cima da página sem prender o resto. Num browser que não o tenha, uma janela <dialog>.
        var solta = !!HTMLElement.prototype.showPopover;
        var d = novo(solta ? 'div' : 'dialog', 'grande', g.raiz);
        d.lang = 'en';
        d.setAttribute('role', 'dialog');
        d.setAttribute('aria-label', w.nome);
        d.style.background = folha ? getComputedStyle(folha).backgroundColor : PAPEL;
        var dentro = novo('div', 'dentro', d);
        dentro.tabIndex = -1;                           // para as setas do teclado funcionarem logo
        var palco = novo('div', 'palco', dentro);
        var barra = novo('div', 'barra', dentro);
        var legenda = novo('p', '', barra);
        legenda.setAttribute('aria-live', 'polite');
        var botoes = novo('div', 'botoes', barra);
        if (varias) {
            botao(SETA_ESQUERDA, 'Previous image', function () { ir(-1); });
            conta = novo('span', '', botoes);
            botao(SETA_DIREITA, 'Next image', function () { ir(1); });
        }
        botao(CRUZ, 'Close', function () { fechar(); });

        function botao(desenho, nome, acao) {
            var b = novo('button', '', botoes);
            b.type = 'button';
            b.innerHTML = desenho;
            b.setAttribute('aria-label', nome);
            b.addEventListener('click', acao);
        }
        // Por cima da coluna e das margens dela, sem sair da página, para a fotografia ficar com a largura da grelha.
        function colocar() {
            var c = g.corpo.getBoundingClientRect(), margem = parseFloat(getComputedStyle(g.corpo).fontSize);
            var f = folha || document.documentElement, p = f.getBoundingClientRect();
            var esquerda = Math.min(c.left, Math.max(c.left - margem, p.left + f.clientLeft));
            var direita = Math.max(c.right, Math.min(c.right + margem, p.right));
            d.style.left = esquerda + 'px';
            d.style.width = direita - esquerda + 'px';
            dentro.style.padding = [c.left - esquerda, direita - c.right, 0, c.left - esquerda].join('px ') + 'px';
        }
        // A largura a que uma fotografia cabe inteira na coluna. Uma fotografia pequena não se estica; um SVG sim.
        function largura(foto) {
            var copias = foto.video || foto.tamanhos, maior = copias[copias.length - 1];
            return Math.round(Math.min(palco.clientWidth, palco.clientHeight * razao(foto),
                /\.svg$/.test(maior[0]) ? Infinity : maior[1]));
        }
        function caber() {
            var foto = w.fotos[i], l = largura(foto);
            img.sizes = l + 'px';
            img.style.width = l + 'px';
            img.style.height = Math.round(l / razao(foto)) + 'px';
        }
        // A cópia mais leve que chega para os píxeis deste ecrã. Se o vídeo não puder passar sozinho, tem os botões do browser.
        function porVideoGrande(foto) {
            var precisa = 0.8 * largura(foto) * (window.devicePixelRatio || 1), copias = foto.video;
            var v = porVideo(palco, copias.filter(function (x) { return x[1] >= precisa; })[0] || copias[copias.length - 1]);
            v.setAttribute('aria-label', semLinks(foto.legenda));
            v.poster = BASE + foto.tamanhos[foto.tamanhos.length - 1][0];
            if (SEM_MOVIMENTO.matches) v.controls = true; else passar(v, function () { v.controls = true; });
            return v;
        }
        function por() {
            var foto = w.fotos[i];
            if (img && img.pause) largar(img);
            legenda.textContent = '';
            escrever(foto.legenda || '', legenda);
            legenda.scrollTop = 0;
            if (conta) conta.textContent = (i + 1) + ' / ' + w.fotos.length;
            palco.textContent = '';
            img = foto.video ? porVideoGrande(foto) : novo('img', '', palco);
            img.style.backgroundImage = 'url("' + BASE + foto.tamanhos[0][0] + '")';    // a pequena, enquanto a grande não chega
            if (!foto.video) porImagem(img, foto, largura(foto) + 'px');
            caber();
            if (!varias) return;
            img.addEventListener('click', function (e) { if (!e.target.controls && e.timeStamp - passou > 500) ir(1); });
            [1, -1].forEach(function (k) {                                              // as vizinhas ficam prontas
                var vizinha = w.fotos[(i + k + w.fotos.length) % w.fotos.length];
                porImagem(new Image(), vizinha, largura(vizinha) + 'px');
            });
        }
        function ir(k) {
            if (!varias) return;
            i = (i + k + w.fotos.length) % w.fotos.length;
            por();
        }
        // porFora: fechou-se por um clique no resto do site, que segue o seu caminho (por exemplo, para outra página).
        function fechar(porFora) {
            if (!aberta) return;
            aberta = false;
            window.removeEventListener('keydown', teclas, true);
            document.removeEventListener('click', clique, true);
            regua.disconnect();
            if (img.pause) largar(img);
            d.remove();
            g.corpo.inert = false;
            g.grande = null;
            if (g.videos) g.videos(true);
            if (history.state && history.state.pragmatipoFoto) {
                if (porFora) history.replaceState({ pragmatipoWorkshop: w.id }, '', location.href); else history.back();
            }
            // a grelha fica na fotografia que se estava a ver
            var b = g.aberto === w && g.raiz.querySelectorAll('figure button')[i];
            if (!b) return;
            // Quem anda pelo teclado volta ao botão da fotografia, com a linha preta que diz onde está. A quem a abriu com o
            // rato ou com o dedo, a linha não diz nada: o foco fica na moldura, que não a mostra, e a tecla Tab segue dali.
            if (!porFora) (comTeclado ? b : b.parentNode).focus({ preventScroll: true });
            b.scrollIntoView({ block: 'nearest' });
        }
        function clique(e) {
            var onde = e.composedPath();
            if (onde.indexOf(d) < 0 || onde[0] === d) fechar(true);
        }
        function ampliada() { return window.visualViewport && window.visualViewport.scale > 1.05; }

        // As teclas são apanhadas antes de chegarem ao Cargo, que usa ← e → para mudar de página e Esc para a fechar.
        function teclas(e) {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            e.stopPropagation();
            if (e.key === 'Escape') fechar();
            else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ir(e.key === 'ArrowRight' ? 1 : -1);
            else if (e.key === ' ' && /^(BUTTON|VIDEO)$/.test(e.composedPath()[0].tagName)) return;     // o espaço carrega no botão
            else if (!/^( |ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)) return;
            e.preventDefault();                         // a página por trás fica quieta
        }
        function parado(e) {                            // idem, com a roda e com o dedo (dois dedos ampliam)
            if (e.ctrlKey || ampliada() || (e.touches && e.touches.length > 1)) return;
            if (legenda.contains(e.target) && legenda.scrollHeight > legenda.clientHeight) return;
            e.preventDefault();
        }
        window.addEventListener('keydown', teclas, true);
        d.addEventListener('wheel', parado, { passive: false });
        d.addEventListener('touchmove', parado, { passive: false });
        palco.addEventListener('touchstart', function (e) {
            dedo = e.touches.length === 1 && !ampliada() ? [e.touches[0].clientX, e.touches[0].clientY] : null;
        }, { passive: true });
        palco.addEventListener('touchend', function (e) {
            if (!dedo) return;
            var dx = e.changedTouches[0].clientX - dedo[0], dy = e.changedTouches[0].clientY - dedo[1];
            dedo = null;
            if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
            passou = e.timeStamp;                       // alguns browsers ainda mandam um clique a seguir: não conta
            ir(dx < 0 ? 1 : -1);
        });
        dentro.addEventListener('click', function (e) {             // no branco à volta
            if ((e.target === palco || e.target === dentro) && e.timeStamp - passou > 500) fechar();
        });

        document.addEventListener('click', clique, true);

        var regua = new ResizeObserver(function () { colocar(); caber(); });
        g.grande = fechar;
        g.corpo.inert = true;                           // a grelha, que fica por trás, não apanha o teclado
        g.videos(false);
        if (solta) { d.popover = 'manual'; d.showPopover(); } else d.showModal();
        colocar();
        por();
        regua.observe(palco);
        regua.observe(g.corpo);
        dentro.focus();
        // Uma entrada no histórico, para o gesto de voltar do telemóvel fechar só a fotografia.
        history.pushState({ pragmatipoWorkshop: w.id, pragmatipoFoto: true }, '', location.href);
    }

    function fecharGrande(g, porFora) { if (g.grande) g.grande(porFora); }

    // --- O ENDEREÇO E O BOTÃO DE VOLTAR DO BROWSER -------------------
    // Cada workshop entra no histórico, para o botão (ou o gesto) de voltar trazer de novo os cards. Quando a
    // página foi aberta pelo endereço dela (…/workshops), o endereço passa a dizer também o workshop
    // (…/workshops#2026-11-19-…) e pode partilhar-se. Quando foi aberta pelo menu, o Cargo deixa o endereço do site
    // como estava, e a galeria também.
    function nomeDaPagina(g) {
        var pagina = g.el.closest('.page'), marca = pagina && pagina.querySelector('a[id]');
        return marca ? marca.id : '';
    }
    function endereco(g, w) {
        var nome = nomeDaPagina(g);
        return (nome ? '/' + nome : location.pathname + location.search) + (w ? '#' + w.id : '');
    }
    function comNome(g, w) {
        var nome = nomeDaPagina(g);
        var naPropria = !nome || location.pathname.replace(/\/+$/, '').split('/').pop() === nome;
        return naPropria ? semNome() + '#' + w.id : location.href;
    }
    function semNome() { return location.pathname + location.search; }
    function noHistorico() {
        return (history.state && history.state.pragmatipoWorkshop) || location.hash.slice(1);
    }
    function voltar(g) {
        history.pushState(null, '', semNome());
        mostrar(g, null);
    }
    window.addEventListener('popstate', function () {
        vivas.forEach(function (g) {
            var w = achar(g, noHistorico());
            if (!g.el.isConnected) return;
            if (!(history.state && history.state.pragmatipoFoto)) fecharGrande(g);
            if (w !== g.aberto) mostrar(g, w);
        });
    });

    // Com um workshop aberto, o «Workshops» do menu do site volta aos cards. Sem isto, o Cargo fechava a página.
    window.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.composedPath().filter(function (n) { return n.tagName === 'A'; })[0];
        vivas.forEach(function (g) {
            if (!a || !g.aberto || !g.el.isConnected || a.getRootNode() === g.raiz) return;
            if (a.href !== new URL(endereco(g), location.href).href) return;
            e.preventDefault();
            e.stopPropagation();
            fecharGrande(g, true);
            voltar(g);
        });
    }, true);

    // O primeiro elemento que serve, a contar deste para fora.
    function subir(el, serve) {
        for (var p = el; p; p = p.assignedSlot || p.parentElement || (p.getRootNode() || {}).host) {
            if (serve(p, getComputedStyle(p))) return p;
        }
        return null;
    }

    // O elemento que rola: no Cargo, a página é uma folha por cima do menu, com o seu próprio rolamento.
    function quemRola(el) {
        return subir(el, function (p, estilo) {
            return /(auto|scroll)/.test(estilo.overflowY) && p.scrollHeight > p.clientHeight + 1;
        }) || document.scrollingElement || document.documentElement;
    }

    // --- MONTAR ------------------------------------------------------
    var vivas = [];

    // Todos os <div data-pragmatipo="workshops">, também dentro de shadow roots
    // abertas (os elementos do Cargo podem guardar lá o conteúdo da página).
    function lugares(raiz, achados) {
        var lista = raiz.querySelectorAll('[data-pragmatipo="workshops"]');
        for (var i = 0; i < lista.length; i++) achados.push(lista[i]);
        var todos = raiz.querySelectorAll('*');
        for (var j = 0; j < todos.length; j++) {
            if (todos[j].shadowRoot && !todos[j].__pragmatipoGaleria) lugares(todos[j].shadowRoot, achados);
        }
        return achados;
    }

    function procurar() {
        // as que saíram da página (o Cargo trocou de página): largam-se
        vivas = vivas.filter(function (g) {
            if (g.el.isConnected) return true;
            fecharGrande(g, true);
            if (g.videos) g.videos(false);
            g.regua.disconnect();
            g.el.__pragmatipoGaleria = false;           // se voltar à página, monta-se de novo
            return false;
        });
        lugares(document, []).forEach(function (el) {
            if (!el.__pragmatipoGaleria) montar(el);
        });
    }

    var marcada = 0;
    function procurarDaquiAPouco() {
        if (marcada) return;
        marcada = setTimeout(function () { marcada = 0; procurar(); }, 250);
    }

    window.__pragmatipoGaleria = { procurar: procurar, base: BASE };

    // O Cargo injeta os scripts com a página já carregada, e o conteúdo pode
    // chegar um pouco depois: procura-se já, mais umas vezes a seguir, e
    // sempre que a página muda.
    procurar();
    [150, 600, 1500, 3000].forEach(function (ms) { setTimeout(procurar, ms); });
    if (window.MutationObserver) {
        new MutationObserver(procurarDaquiAPouco).observe(document.documentElement, { childList: true, subtree: true });
    }
})();
