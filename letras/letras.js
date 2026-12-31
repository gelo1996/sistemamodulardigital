// =============================================================
// PRAGMATIPO — GALERIA DE LETRAS NO SITE
//
// No Cargo, na Code View da página, onde a galeria deve aparecer:
//
//   <div data-pragmatipo="letters"></div>
//   <script src="https://gelo1996.github.io/sistemamodulardigital/letras/letras.js"></script>
//
// Mostra as letras e os números desenhados no Pragmatipo, cada um na sua
// frame (F1, F2 ou F3), todos à mesma escala: um módulo tem sempre o mesmo
// tamanho. Em cima filtra-se por frame. Uma letra desenhada em camadas passa,
// em ciclo, do preto às cores todas e daí às combinações de camadas que se
// podem escolher. Um clique na letra para o ciclo, e outro fá-lo continuar.
//
// As letras vêm do letras.json e são desenhadas aqui, sem imagens nem vídeos.
// Cada uma leva o nome (letra), a frame (folha), as tintas das camadas, pela
// ordem delas, e os módulos nos sítios em que estão no Pragmatipo: [tipo, x, y,
// rotação, camada]. Sem tintas, a letra fica a preto. Na página, cada letra
// fica ao centro da sua frame.
//
// Não precisa de CSS no Cargo. Tal como na galeria dos workshops, os estilos
// vivem dentro de uma shadow root: o CSS do site não entra lá e o nosso não
// sai. Da página, a galeria herda o tipo e o tamanho de letra.
// =============================================================

(function () {
    'use strict';

    // --- O QUE PODES AFINAR ------------------------------------------
    var COLUNAS = 4;            // frames F3 por linha, no computador (das F2 e das F1 cabem mais, à mesma escala)
    var LARGURA = 135;          // px: largura mínima de uma frame F3; se não couberem quatro assim, passam a três ou a duas
    var FOLGA = 1;              // em: espaço entre as frames

    var TEMPO = 700;            // ms: quanto dura cada combinação de camadas
    var TEMPOS_A_PRETO = 3;     // quantas vezes esse tempo fica a letra a preto
    var TEMPOS_A_CORES = 3;     // e com as cores todas
    // Em que tempo do ciclo começa cada letra, para não andarem todas a par. Com cinco camadas, o ciclo tem 31 tempos: do 0 ao 2 a
    // letra está a preto, do 3 ao 5 com as cores todas, do 6 ao 15 com duas camadas, do 16 ao 25 com três e do 26 ao 30 com quatro.
    // A 1.ª letra começa com as cores todas, a 2.ª com duas camadas, a 3.ª a preto e a 4.ª com três; da 5.ª em diante repete-se a
    // ordem, cinco tempos mais à frente. As casas decimais fazem com que não mudem todas no mesmo instante.
    var COMECOS = [3, 13.5, 0.25, 22.75];

    var TINTA = 'rgba(0, 0, 0, 0.85)';      // as cores do site
    var VERDE = 'rgb(0, 200, 0)';
    var FUNDO = '#eeeeee';                  // a frame
    var PRETO = '#000000';                  // a letra a preto

    // Os poucos textos.
    var TODAS = 'All';
    var FALHOU = 'The gallery could not be loaded.';

    // --- O QUE VEM DO PRAGMATIPO -------------------------------------
    // As frames, em células da quadrícula (dimensoesDaFolha), e as tintas das camadas (PALETA_DAS_CAMADAS).
    var FRAMES = { F1: [23, 33], F2: [33, 46], F3: [46, 66] };
    var TINTAS = {
        'Black': '#28282a', 'Grey': '#72726f', 'Brown': '#5c3a2e', 'Ochre': '#895d25', 'Dark red': '#8e0f1c', 'Vermilion': '#dc4220',
        'Orange': '#e37c10', 'Yellow': '#f8ca11', 'Lime': '#acfa85', 'Light green': '#69ab33', 'Dark green': '#0a6537', 'Turquoise': '#32a8a1',
        'Sky blue': '#4d92dd', 'Blue': '#0763c5', 'Dark blue': '#1a4a93', 'Purple': '#341f66', 'Pink': '#f31864', 'Baby pink': '#f3a4cf'
    };

    // O contorno de cada módulo, pelo número interno (o do nome do ficheiro em data/), em células e a partir do canto dele:
    // [x, y] é uma reta até esse ponto, e [x, y, raio, sentido] um quarto de círculo (1 = no sentido dos ponteiros do relógio).
    function contorno(tipo) {
        if (tipo <= 5) return [[0, 0], [2 * tipo + 2, 0], [2 * tipo + 2, 2], [0, 2]];
        if (tipo <= 11) {
            var r = 2 * (tipo - 5);
            return [[0, r], [r, 0, r, 1], [r, 2]].concat(r > 2 ? [[2, r, r - 2, 0]] : []);
        }
        return {
            12: [[0, 5], [5, 0, 5, 1], [10, 5, 5, 1], [8, 5], [5, 2, 3, 0], [2, 5, 3, 0]],
            13: [[0, 3], [3, 0, 3, 1], [6, 3, 3, 1], [4, 3], [3, 2, 1, 0], [2, 3, 1, 0]],
            14: [[0, 1], [1, 0, 1, 1], [2, 1, 1, 1]],
            15: [[0, 1], [1, 0, 1, 1], [2, 1, 1, 1], [1, 2, 1, 1], [0, 1, 1, 1]],
            16: [[2, 0], [2, 2], [0, 2]],
            17: [[0.5, 0], [2.5, 0], [2, 2], [0, 2]],
            18: [[0.5, 0], [2.5, 0], [3, 2], [1, 2]],
            19: [[1, 0], [3, 0], [2, 2], [0, 2]],
            20: [[0, 0], [2, 0], [3, 2], [1, 2]],
            21: [[0, 0], [2, 0], [2, 1], [0, 1]]
        }[tipo] || [];
    }

    // Um módulo [tipo, x, y, rotação, camada] no sítio dele na frame: roda à volta do centro da sua primeira célula. O contorno
    // vem em lados inteiros e em bocados de meia célula, cada um com o nome dele (ida) e o do mesmo percorrido ao contrário (volta).
    function noSitio(m) {
        var c = [1, 0, -1, 0][m[3]], s = [0, 1, 0, -1][m[3]], pontos = contorno(m[0]), lados = [], bocados = [], xs = [], ys = [];
        function ponto(u, v) { return [(u - 0.5) * c - (v - 0.5) * s + m[1] + 0.5, (u - 0.5) * s + (v - 0.5) * c + m[2] + 0.5]; }
        function traco(a, b, raio, sentido) {
            return { de: a.join(' '), ate: b.join(' '), rumo: raio ? '' : [b[0] - a[0], b[1] - a[1]].join(' '),
                     arco: raio ? 'A' + raio + ' ' + raio + ' 0 0 ' + sentido + ' ' : '',
                     ida: [a, b, raio, sentido].join(), volta: [b, a, raio, raio ? 1 - sentido : 0].join() };
        }
        pontos.forEach(function (q, i) {
            var p = pontos[(i || pontos.length) - 1], x = q[0] - p[0], y = q[1] - p[1], a = ponto(p[0], p[1]), b = ponto(q[0], q[1]);
            xs.push(b[0]); ys.push(b[1]);
            if (!x && !y) return;
            lados.push(traco(a, b, q[2] || 0, q[3] || 0));
            if (q[2]) { bocados.push(lados[lados.length - 1]); return; }
            var n = 2 * Math.max(Math.abs(x), Math.abs(y));
            for (var k = 0; k < n; k++) {
                bocados.push(traco(ponto(p[0] + x * k / n, p[1] + y * k / n), ponto(p[0] + x * (k + 1) / n, p[1] + y * (k + 1) / n), 0, 0));
            }
        });
        return { lados: lados, bocados: bocados, caixa: [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)] };
    }

    // Vários módulos num só contorno. Onde dois se encostam, o mesmo bocado aparece nos dois sentidos, e os dois anulam-se: fica
    // só o que está à volta. Sem isto, o browser deixava riscos finos entre os módulos.
    function umSo(modulos) {
        var ficam = {}, saem = {}, d = [];
        modulos.forEach(function (m) {
            m.bocados.forEach(function (b) {
                if ((ficam[b.volta] || []).length) ficam[b.volta].pop(); else (ficam[b.ida] = ficam[b.ida] || []).push(b);
            });
        });
        Object.keys(ficam).forEach(function (ida) {
            ficam[ida].forEach(function (b) { (saem[b.de] = saem[b.de] || []).push(b); });
        });
        Object.keys(saem).forEach(function (inicio) {
            while (saem[inicio].length) {               // de bocado em bocado, até voltar ao princípio
                var aqui = inicio, rumo = '', b;
                d.push('M' + inicio);
                while ((b = (saem[aqui] || []).pop())) {
                    if (b.rumo && b.rumo === rumo) d.pop();         // a mesma reta continua
                    d.push((b.arco || 'L') + b.ate);
                    rumo = b.rumo;
                    aqui = b.ate;
                }
                d.push('Z');
            }
        });
        return d.join('');
    }

    // Os módulos de uma camada em manchas: os que se encostam vão na mesma, e os que se sobrepõem vão em manchas diferentes, para
    // se ver a sobreimpressão. Juntam-se primeiro os que continuam um traço (encostam o lado inteiro) e só depois os outros.
    function manchas(modulos) {
        var grupos = modulos.map(function (m) { return [noSitio(m)]; });
        ['lados', 'bocados'].forEach(function (partes) {
            for (var i = 0; i < grupos.length; i++) {
                for (var j = i + 1; j < grupos.length; j++) {
                    if (!algum(grupos[i], grupos[j], encostam) || algum(grupos[i], grupos[j], sobrepoem)) continue;
                    grupos[i] = grupos[i].concat(grupos.splice(j, 1)[0]);
                    j = i;
                }
            }
            function encostam(a, b) {
                return a[partes].some(function (x) { return b[partes].some(function (y) { return x.ida === y.volta; }); });
            }
        });
        return grupos.map(umSo);
    }
    function algum(umas, outras, par) { return umas.some(function (a) { return outras.some(function (b) { return par(a, b); }); }); }
    function sobrepoem(a, b) {
        return a.caixa[0] < b.caixa[2] && b.caixa[0] < a.caixa[2] && a.caixa[1] < b.caixa[3] && b.caixa[1] < a.caixa[3];
    }

    // Quanto é preciso mover uma letra para ficar ao centro da frame, na largura e na altura.
    function aoCentro(modulos, medidas) {
        return [0, 1].map(function (lado) {
            var de = Math.min.apply(0, modulos.map(function (m) { return m.caixa[lado]; }));
            var ate = Math.max.apply(0, modulos.map(function (m) { return m.caixa[lado + 2]; }));
            return (medidas[lado] - de - ate) / 2;
        }).join(' ');
    }

    // As combinações de camadas que se podem escolher: primeiro as de duas, depois as de três, até faltar só uma.
    function combinacoes(quantas) {
        var todas = [];
        function juntar(de, tamanho, escolhidas) {
            if (escolhidas.length === tamanho) { todas.push(escolhidas); return; }
            for (var n = de; n <= quantas; n++) juntar(n + 1, tamanho, escolhidas.concat(n));
        }
        for (var k = Math.min(2, quantas - 1); k > 0 && k < quantas; k++) juntar(1, k, []);
        return todas;
    }

    function repetir(passo, vezes) {
        var lista = [];
        while (lista.length < vezes) lista.push(passo);
        return lista;
    }

    // --- ONDE ESTÃO OS FICHEIROS -------------------------------------
    // A pasta deste script. Se o Cargo o correr de forma que não se saiba de
    // onde veio, vale o endereço por omissão.
    var BASE_POR_OMISSAO = 'https://gelo1996.github.io/sistemamodulardigital/letras/';
    var eu = document.currentScript;
    var BASE = (eu && eu.src && /letras\.js(\?|#|$)/.test(eu.src))
        ? eu.src.replace(/letras\.js.*$/, '')
        : BASE_POR_OMISSAO;

    // --- UMA SÓ CÓPIA ------------------------------------------------
    // O Cargo é uma SPA: ao voltar à página, o script corre outra vez. Fica a
    // trabalhar a primeira cópia; as seguintes só lhe pedem para procurar.
    if (window.__pragmatipoLetras) {
        window.__pragmatipoLetras.procurar();
        return;
    }

    // --- ESTILOS -----------------------------------------------------
    // A escala: --u é o lado de uma célula, e a largura de cada frame são as células que ela tem.
    var ESTILOS = [
        ':host { display: block; }',
        '.galeria { container: letras / inline-size; color: ' + TINTA + '; font-weight: 400; font-style: normal; line-height: 1.25;',
        '           letter-spacing: normal; text-transform: none; text-indent: 0; text-align: left; white-space: normal; }',
        'ul, li, p { margin: 0; padding: 0; list-style: none; font: inherit; }',
        'button { margin: 0; padding: 0; border: 0; border-radius: 0; background: none; font: inherit; color: inherit; text-align: inherit;',
        '         cursor: pointer; -webkit-appearance: none; appearance: none; -webkit-tap-highlight-color: transparent; }',
        'button:focus-visible { outline: 2px solid ' + TINTA + '; outline-offset: 3px; }',

        // O filtro
        '.filtro { display: flex; flex-wrap: wrap; gap: 0 0.4em; margin: 0 -0.4em; padding: 0.6em 0; }',
        '.filtro button { padding: 0.4em; }',
        '.filtro button[aria-pressed="true"] { text-decoration: underline; text-decoration-color: ' + VERDE + '; }',
        '.filtro button:disabled { opacity: 0.35; cursor: default; }',
        '@media (hover: hover) { .filtro button:hover:enabled { text-decoration: underline; text-decoration-color: ' + VERDE + '; } }',

        // As letras
        '.letras { --n: ' + COLUNAS + '; --u: calc((100cqi - (var(--n) - 1) * ' + FOLGA + 'em - 0.1px) / var(--n) / ' + FRAMES.F3[0] + ');',
        '          display: flex; flex-wrap: wrap; align-items: flex-end; gap: ' + FOLGA + 'em; }',
        'li { width: calc(var(--u) * var(--w)); }',
        'li[hidden] { display: none; }',
        '.frame { position: relative; display: block; width: 100%; background: ' + FUNDO + '; }',
        '.frame svg { display: block; width: 100%; height: auto; }',
        // O nome da frame, em cima à esquerda.
        '.nome { position: absolute; top: 0; left: 0; padding: max(calc(var(--u) * 1.4), 0.4em); font-size: 0.8em; line-height: 1; }',
        'button.frame[aria-pressed="true"] { outline: 1px solid ' + VERDE + '; }',
        '@media (hover: hover) { button.frame:hover { outline: 1px solid ' + VERDE + '; } }',
        'button.frame:focus-visible { outline: 2px solid ' + TINTA + '; }',
        '.cores { isolation: isolate; }',                   // à parte do cinzento da frame, para as tintas não escurecerem
        '.cores path { mix-blend-mode: multiply; }'
    ];
    for (var n = COLUNAS; n > 2; n--) {                     // onde não cabem n frames F3 por linha, passam a n - 1
        ESTILOS.push('@container letras (max-width: ' + (n * LARGURA + (n - 1) * 16 - 1) + 'px) { .letras { --n: ' + (n - 1) + '; } }');
    }
    ESTILOS = ESTILOS.join('\n');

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
    function svg(tag, atributos, pai) {
        var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.keys(atributos).forEach(function (a) { e.setAttribute(a, atributos[a]); });
        if (pai) pai.appendChild(e);
        return e;
    }

    // --- UMA GALERIA NA PÁGINA ---------------------------------------
    var SEM_MOVIMENTO = window.matchMedia('(prefers-reduced-motion: reduce)');     // quem pediu isto ao computador ou ao telemóvel

    function montar(el) {
        el.__pragmatipoLetras = true;
        el.classList.add('mcforms-wrapper');            // com esta classe, o Cargo não usa as teclas daqui para os atalhos dele
        var raiz = el.shadowRoot || el.attachShadow({ mode: 'open' });
        raiz.textContent = '';
        porEstilos(raiz);
        var corpo = novo('div', 'galeria', raiz);
        corpo.lang = 'en';
        var g = { el: el, letras: [], inicio: 0, relogio: 0 };
        // Uma letra só anda enquanto se vê.
        g.olho = new IntersectionObserver(function (todas) {
            todas.forEach(function (x) { x.target.__letra.aVista = x.isIntersecting; });
            bater(g);
        });
        vivas.push(g);

        carregar().then(function (letras) {
            fazerFiltro(g, letras, corpo);
            var lista = novo('ul', 'letras', corpo);
            lista.setAttribute('role', 'list');
            g.letras = letras.map(function (l) { return fazerLetra(g, l, lista); });
            escolher(g, null);
        }, function () {
            novo('p', '', corpo, FALHOU);
        });
    }

    var pedido = null;
    function carregar() {
        if (!pedido) {
            // no-cache: pergunta sempre se há uma versão nova; se não houver, usa a que já tem
            pedido = fetch(BASE + 'letras.json', { cache: 'no-cache' }).then(function (r) {
                if (!r.ok) throw new Error(r.status);
                return r.json();
            }).then(function (d) { return d.letras; });
            pedido.catch(function () { pedido = null; });       // da próxima vez, tenta de novo
        }
        return pedido;
    }

    // --- O FILTRO ----------------------------------------------------
    function fazerFiltro(g, letras, pai) {
        var filtro = novo('div', 'filtro', pai);
        filtro.setAttribute('role', 'group');
        filtro.setAttribute('aria-label', 'Show letters by frame');
        g.botoes = [null].concat(Object.keys(FRAMES)).map(function (folha) {
            var b = novo('button', '', filtro, folha || TODAS);
            b.type = 'button';
            // Uma frame ainda sem letras fica apagada.
            b.disabled = !!folha && !letras.some(function (l) { return l.folha === folha; });
            b.addEventListener('click', function () { escolher(g, folha); });
            return { el: b, folha: folha };
        });
    }

    function escolher(g, folha) {
        g.botoes.forEach(function (b) { b.el.setAttribute('aria-pressed', b.folha === folha); });
        var ordem = 0;
        g.inicio = performance.now();
        g.letras.forEach(function (l) {
            l.el.hidden = !!folha && l.folha !== folha;
            if (l.el.hidden || !l.passos) return;
            var n = ordem++;                            // recomeçam, cada uma no seu ponto do ciclo
            l.atraso = -TEMPO * (COMECOS[n % COMECOS.length] + 5 * Math.floor(n / COMECOS.length));
            if (!l.parada) acertar(g, l, g.inicio);
        });
        bater(g);
    }

    // --- UMA LETRA ---------------------------------------------------
    function fazerLetra(g, dados, lista) {
        var medidas = FRAMES[dados.folha], tintas = dados.tintas || [];
        var li = novo('li', '', lista);
        li.style.setProperty('--w', medidas[0]);
        var l = { el: li, folha: dados.folha, passos: null, passo: -1, atraso: 0, parada: false, aVista: false };

        var frame = novo(tintas.length ? 'button' : 'div', 'frame', li);
        var desenho = svg('svg', { viewBox: '0 0 ' + medidas.join(' '), 'aria-hidden': 'true' }, frame);
        var modulos = dados.modulos.map(noSitio);
        var letra = svg('g', { transform: 'translate(' + aoCentro(modulos, medidas) + ')' }, desenho);
        novo('span', 'nome', frame, dados.folha);

        l.preto = svg('path', { d: umSo(modulos), fill: PRETO }, letra);
        var nome = dados.letra + ', drawn in ' + dados.folha;
        if (!tintas.length) {
            frame.setAttribute('role', 'img');
            frame.setAttribute('aria-label', nome);
            return l;
        }

        l.cores = svg('g', { class: 'cores' }, letra);
        l.camadas = tintas.map(function (tinta, i) {
            var grupo = svg('g', { fill: TINTAS[tinta] || tinta }, l.cores);
            manchas(dados.modulos.filter(function (m) { return (m[4] || 1) === i + 1; })).forEach(function (d) { svg('path', { d: d }, grupo); });
            return grupo;
        });

        // O ciclo: um passo por tempo. 0 = a preto; uma lista = as camadas à vista.
        var todas = tintas.map(function (_, i) { return i + 1; });
        l.passos = repetir(0, TEMPOS_A_PRETO).concat(repetir(todas, TEMPOS_A_CORES), combinacoes(tintas.length));

        frame.type = 'button';
        function parar(sim) {
            l.parada = sim;
            frame.setAttribute('aria-pressed', sim);
            frame.setAttribute('aria-label', nome + ' with ' + tintas.length + ' layers. Pause');
        }
        parar(false);
        frame.addEventListener('click', function () {
            var agora = performance.now();
            // Ao continuar, segue de onde estava.
            if (l.parada) l.atraso = agora - g.inicio - l.passo * TEMPO;
            parar(!l.parada);
            bater(g);
        });
        if (SEM_MOVIMENTO.matches) {                    // fica parada, com as cores todas; um clique põe-na a andar
            l.passo = TEMPOS_A_PRETO;
            parar(true);
        }
        por(l, l.passos[Math.max(0, l.passo)]);
        li.__letra = l;
        g.olho.observe(li);
        return l;
    }

    // Mostra um passo do ciclo.
    function por(l, camadas) {
        l.preto.style.display = camadas ? 'none' : '';
        l.cores.style.display = camadas ? '' : 'none';
        l.camadas.forEach(function (grupo, i) {
            grupo.style.display = camadas && camadas.indexOf(i + 1) !== -1 ? '' : 'none';
        });
    }

    // Põe a letra no passo em que deve estar a esta hora e diz quanto falta para o seguinte.
    function acertar(g, l, agora) {
        var tempo = agora - g.inicio - l.atraso, passo = Math.floor(tempo / TEMPO) % l.passos.length;
        if (passo !== l.passo) por(l, l.passos[l.passo = passo]);
        return TEMPO - tempo % TEMPO;
    }

    // O relógio: acerta as letras que estão à vista e marca a hora da próxima mudança.
    function bater(g) {
        clearTimeout(g.relogio);
        if (document.hidden || !g.el.isConnected) return;
        var agora = performance.now(), falta = Infinity;
        g.letras.forEach(function (l) {
            if (!l.passos || l.parada || !l.aVista || l.el.hidden) return;
            falta = Math.min(falta, acertar(g, l, agora));
        });
        if (falta < Infinity) g.relogio = setTimeout(function () { bater(g); }, falta + 1);
    }
    document.addEventListener('visibilitychange', function () { vivas.forEach(bater); });

    // --- MONTAR ------------------------------------------------------
    var vivas = [];

    // Todos os <div data-pragmatipo="letters">, também dentro de shadow roots
    // abertas (os elementos do Cargo podem guardar lá o conteúdo da página).
    function lugares(raiz, achados) {
        var lista = raiz.querySelectorAll('[data-pragmatipo="letters"]');
        for (var i = 0; i < lista.length; i++) achados.push(lista[i]);
        var todos = raiz.querySelectorAll('*');
        for (var j = 0; j < todos.length; j++) {
            if (todos[j].shadowRoot && !todos[j].__pragmatipoLetras) lugares(todos[j].shadowRoot, achados);
        }
        return achados;
    }

    function procurar() {
        // as que saíram da página (o Cargo trocou de página): largam-se
        vivas = vivas.filter(function (g) {
            if (g.el.isConnected) return true;
            clearTimeout(g.relogio);
            g.olho.disconnect();
            g.el.__pragmatipoLetras = false;            // se voltar à página, monta-se de novo
            return false;
        });
        lugares(document, []).forEach(function (el) {
            if (!el.__pragmatipoLetras) montar(el);
        });
    }

    var marcada = 0;
    function procurarDaquiAPouco() {
        if (marcada) return;
        marcada = setTimeout(function () { marcada = 0; procurar(); }, 250);
    }

    window.__pragmatipoLetras = { procurar: procurar, base: BASE };

    // O Cargo injeta os scripts com a página já carregada, e o conteúdo pode
    // chegar um pouco depois: procura-se já, mais umas vezes a seguir, e
    // sempre que a página muda.
    procurar();
    [150, 600, 1500, 3000].forEach(function (ms) { setTimeout(procurar, ms); });
    if (window.MutationObserver) {
        new MutationObserver(procurarDaquiAPouco).observe(document.documentElement, { childList: true, subtree: true });
    }
})();
