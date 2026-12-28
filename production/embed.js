// =============================================================
// PRAGMATIPO — ANIMAÇÕES DA PRODUÇÃO NO SITE
//
// No Cargo, na Code View da página, onde a animação deve aparecer:
//
//   <div data-pragmatipo="proofing-press"></div>
//   <script src="https://gelo1996.github.io/sistemamodulardigital/production/embed.js"></script>
//
// Um <div> por animação; o <script> basta uma vez por página.
//
// Cada <div data-pragmatipo="..."> recebe a animação (um iframe com a página
// alojada aqui, no GitHub) e, por baixo, a barra de passos e o texto do passo
// em curso. A barra e o texto são desenhados NESTA página, e não dentro do
// iframe: por isso herdam o tipo de letra do texto à volta (no Cargo, a
// Marist). Vistos fora do Cargo, ficam com a letra que a página tiver.
//
// A cena, a barra e o texto ficam no mesmo retângulo branco (o fundo das
// cenas), para se lerem como um só vídeo em páginas que não sejam brancas.
//
// Não precisa de CSS no Cargo. Os estilos vivem dentro de uma shadow root,
// criada por JS: o CSS do site não entra lá e o nosso não sai. O Cargo
// esvazia os blocos <style> do embed, mas aqui o embed não leva nenhum.
// Da página de fora, a barra só herda a família e o peso da letra.
// =============================================================

(function () {
    'use strict';

    // --- O QUE PODES AFINAR ------------------------------------------
    // Nome da pasta de cada animação e a sua barra:
    //   titulo   o que os leitores de ecrã dizem do iframe
    //   lista    o que dizem da barra (sem isto, «Production steps»)
    //   passos   os títulos da barra, com os termos do glossário; os da página da
    //            animação só entram se ela trouxer outro número de passos
    //   empilha  largura (px) abaixo da qual os passos saem da linha única e empilham
    //   duas     largura (px) acima da qual os passos empilhados ficam em duas colunas
    //            (primeiro a da esquerda, de cima para baixo); abaixo dela, numa só
    //   letra    tamanho dos títulos, em linha: mínimo (px), % da largura, máximo (px)
    //   folga    espaço entre passos, em linha (px)
    //
    // Nenhum título parte em duas linhas, seja qual for a letra do site: a
    // barra mede os títulos com a letra que está mesmo a ser usada. Em linha,
    // a letra desce o que for preciso para o maior título caber na sua coluna,
    // até LETRA_MINIMA; se nem assim couber, os passos empilham.
    var ANIMACOES = {
        'module': {
            titulo: 'Module production',
            passos: ['Contour', 'Pockets', 'Tabs', 'Magnets', 'Module'],
            empilha: 640, duas: 480, letra: [13, 1.35, 18], folga: 20
        },
        'stencil': {
            titulo: 'Stencil production',
            passos: ['Outlines', 'Infill', 'Layers', 'Stencil'],
            empilha: 640, duas: 480, letra: [13, 1.35, 18], folga: 20
        },
        'board': {
            titulo: 'Board production',
            passos: ['Surfacing', 'Pockets', 'Contour', 'Tabs', 'Magnets', 'Board'],
            empilha: 640, duas: 480, letra: [13, 1.35, 18], folga: 20
        },
        // Não é uma produção: os módulos a serem colocados no tabuleiro. Fica no fim da página Movable modules, ainda sem textos.
        'modules-on-board': {
            titulo: 'Placing the modules on the board',
            lista: 'Animation steps',
            passos: ['Module', 'Magnetic dot grid', 'Magnetic snap'],
            empilha: 640, duas: 480, letra: [13, 1.35, 18], folga: 20
        },
        'proofing-press': {
            titulo: 'Proofing press production',
            // «Border», e não «Frame»: no glossário, frame é o espaço de cada caráter no Pragmatipo digital
            passos: ['Milling', 'Tabs', 'Dowels', 'Border', 'Plate', 'Roller', 'Sides', 'Carriage', 'Proofing press'],
            empilha: 900, duas: 520, letra: [12, 1.05, 16], folga: 14
        }
    };

    // O texto de cada passo, que aparece por baixo da barra enquanto esse passo corre. Um por passo, pela ordem
    // da barra; entre asteriscos, itálico. Vêm do documento «Processos de produção \ textos» (Site \ passo a
    // passo, inglês), com os termos do glossário. Uma animação sem textos aqui fica só com a barra.
    var TEXTOS = {
        'module': [
            'The contour of the modules is cut from a 3 mm acrylic sheet with a 4 mm cutter. During this process, some tabs are deliberately left, that is, material the cutter does not remove, so that the acrylic does not vibrate.',
            'In this step, the same cutter opens the pockets, 4.1 mm in diameter and 2.1 mm deep.',
            'The modules are removed from the sheet, bringing about half of each tab with them. These halves are then trimmed with a sanding disc.',
            'At this stage, a 4 × 2 mm magnet is placed in each pocket.',
            'Once all the previous processes are complete, the modules are finished, with the magnets on one of the faces, which is used to fix them to the board, while the other face is left with a smooth surface, which is used for printing.'
        ],
        'stencil': [
            'The stencil is 3D printed in transparent PLA and in black PLA. In each layer, printing begins with the outlines in transparent PLA, which trace the edge of the stencil, the markings, and the cut-outs, followed by the outlines in black PLA, which trace the text and the numbers.',
            'In this step, the inside of the outlines is filled with lines at 45°, first with the transparent PLA and then with the black PLA.',
            'This sequence is then repeated layer by layer, with the lines on opposite diagonals, until the stencil reaches a height of 0.7 mm.',
            'Once printing is complete, the stencil is finished, with the print lines on the top face and the texture of the print bed on the underside.'
        ],
        'board': [
            'The sheet of moisture-resistant MDF is surfaced with a 6 mm cutter, in a spiral, from the centre outwards, until it is 20.57 mm thick. With the 3 mm modules on top, the boards thus reach type height, 23.57 mm.',
            'In this step, a 4 mm cutter opens the pockets, 4.1 mm in diameter and 2 mm deep, so that the magnets fit in completely.',
            'The contour of the boards is then cut, again with the 6 mm cutter. During this process, some tabs are deliberately left, to avoid vibration during the passes of the cutter.',
            'The boards are removed from the sheet, which stays fixed to the production table, bringing half of each tab with them. These halves are then trimmed with sandpaper.',
            'At this stage, a magnet is placed in each pocket.',
            'Once all the previous processes are complete, the boards are finished, with the magnets on the surfaced face, which is used to fix the modules, while the other face keeps the smooth surface of the sheet.'
        ],
        'proofing-press': [
            'The parts of the proofing press are cut out of an 18 mm birch plywood sheet with a 6 mm cutter. During this process, the dowel holes are opened and the bearing pockets milled, leaving some tabs and dogbones in the inside corners.',
            'In this step, the parts are removed from the sheet and the tabs are sanded until they disappear.',
            'At this stage, some parts are joined using the dowels to make the ends and the sides of the base. The inner grid, in turn, results from slotting short and long bars together.',
            'The ends and the sides are then joined into a rectangular border around the inner grid, held together at the corners by dowels.',
            'At this stage, the galvanised steel plate is placed on the inner grid, which completes the base.',
            'The roller starts from a 20 mm threaded rod, onto which wooden donuts are screwed. A stainless steel tube, 6 cm in diameter and 2 mm thick, is then placed over them.',
            'In this step, the roller sides take the axle bearing and, in the lower holes, screws with bearings, held by nuts recessed flush with the face. These are the bearings that allow the carriage to slide along the base.',
            'The sides are then brought up against the ends of the roller, with the rod in the axle bearings, and joined across the top by the crosspieces, using dowels, which completes the carriage.',
            'Once all the previous processes are complete, the carriage can enter from either end of the base and slide along it, and the proofing press is finished.'
        ]
    };

    // O texto do passo, por baixo da barra:
    var LETRA_TEXTO = [14, 1.5, 20];    // tamanho da letra: mínimo (px), % da largura da animação, máximo (px); fica sempre um pouco acima da dos títulos da barra
    var PESO_TEXTO = 350;               // o peso do texto corrido do site (sem isto herdava o negrito em que a página está embrulhada)
    var LINHA_TEXTO = 36;               // em: as linhas não ficam mais compridas do que isto
    var LINGUA_TEXTO = 'en-GB';         // os textos estão em inglês britânico (centre, galvanised)

    var LETRA_MINIMA = 11;      // px: em linha, a letra não desce abaixo disto
    var LETRA_EMPILHADA = 14;   // px: letra dos passos empilhados
    var NUMERO = 1.4;           // em: largura reservada ao número do passo
    var TRACO_MINIMO = 60;      // px: em duas colunas, o traço não fica mais curto do que isto

    // Cores da barra: as das animações.
    var TINTA = '#000000';      // passo em curso e traço cheio
    var APAGADO = '#767676';    // os outros passos
    var CINZA = '#cfcfcf';      // traço por encher

    // Fundo do conjunto (cena e barra): o branco das cenas. Numa página que não
    // seja branca, a barra fica dentro do mesmo retângulo da cena e as duas
    // leem-se como um só vídeo. Por isso a barra leva folga para dentro.
    var FUNDO = '#ffffff';
    var FOLGA_BARRA = [12, 20, 18];             // px, em linha: por cima, aos lados, por baixo
    var FOLGA_BARRA_EMPILHADA = [8, 14, 12];    // px, com os passos empilhados

    // Só toca a animação que está à vista: com menos do que esta parte dela
    // no ecrã, pára; ao voltar, segue (a não ser que a pessoa a tenha parado).
    var PARTE_A_VISTA = 0.2;

    // A cena fica escondida até dizer que está pronta. Se esse aviso não chegar, mostra-se na mesma, este tempo
    // (ms) depois de a página dela acabar de carregar: nunca fica uma animação por aparecer.
    var ESPERA_PELO_AVISO = 1500;

    // --- ONDE ESTÃO AS PÁGINAS ---------------------------------------
    // A pasta deste script. Se o Cargo o correr de forma que não se saiba de
    // onde veio, vale o endereço por omissão.
    var BASE_POR_OMISSAO = 'https://gelo1996.github.io/sistemamodulardigital/production/';
    var eu = document.currentScript;
    var BASE = (eu && eu.src && /embed\.js(\?|#|$)/.test(eu.src))
        ? eu.src.replace(/embed\.js.*$/, '')
        : BASE_POR_OMISSAO;
    var ORIGEM = new URL(BASE, window.location.href).origin;

    // --- UMA SÓ CÓPIA ------------------------------------------------
    // O Cargo é uma SPA: ao voltar à página, o script corre outra vez. Fica a
    // trabalhar a primeira cópia; as seguintes só lhe pedem para procurar os
    // <div> novos.
    if (window.__pragmatipoAnimacoes) {
        window.__pragmatipoAnimacoes.procurar();
        return;
    }

    var vivas = [];             // as animações montadas nesta página
    var MOVIMENTO_REDUZIDO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // --- ESTILOS -----------------------------------------------------
    function estilos(cfg, n) {
        return [
            ':host { display: block; }',
            // Cena e barra no mesmo retângulo branco; o iframe também, para não se ver a página por trás enquanto a cena carrega.
            '.palco { background: ' + FUNDO + '; }',
            // A cena só se mostra quando diz que está pronta (ver mostrar()). Até lá fica o branco do palco.
            'iframe { display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; background: ' + FUNDO + '; opacity: 0; }',
            'iframe.pronta { opacity: 1; }',
            // A família e o peso da letra vêm do site; o resto do texto fica neutro, para a barra não herdar recuos nem maiúsculas.
            '.barra { position: relative; display: flex; align-items: flex-end; gap: 20px; padding: ' + FOLGA_BARRA[0] + 'px ' + FOLGA_BARRA[1] + 'px ' + FOLGA_BARRA[2] + 'px;',
            '         font-style: normal; letter-spacing: normal; text-transform: none; text-indent: 0; text-align: left; white-space: nowrap; word-spacing: normal; }',
            '.pista { flex: 1; min-width: 0; }',
            'ol { display: grid; grid-template-columns: repeat(' + n + ', minmax(0, 1fr)); gap: ' + cfg.folga + 'px; align-items: end; margin: 0; padding: 0; list-style: none; }',
            'li { margin: 0; padding: 0; }',
            // font: inherit — é isto que traz a letra do site para dentro dos botões
            'button { font: inherit; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; cursor: pointer; -webkit-appearance: none; appearance: none; }',
            '.passo { display: flex; flex-direction: column; gap: 10px; width: 100%; text-align: left; color: ' + APAGADO + ';',
            '         font-size: var(--letra, 14px); line-height: 1.25; }',
            '.passo[aria-current="step"] { color: ' + TINTA + '; }',
            '.rotulo { display: flex; }',
            '.num { flex: none; min-width: ' + NUMERO + 'em; font-variant-numeric: tabular-nums; }',
            'b { font-weight: 700; }',
            '.traco { position: relative; display: block; height: 3px; background: ' + CINZA + '; }',
            '.enche { position: absolute; top: 0; bottom: 0; left: 0; width: 0; background: ' + TINTA + '; }',
            '.passo:focus-visible, .play:focus-visible { outline: 2px solid ' + TINTA + '; outline-offset: 4px; }',
            '.play { flex: none; display: grid; place-items: center; width: 40px; height: 40px; color: ' + TINTA + '; }',
            '.play svg { width: 22px; height: 22px; fill: currentColor; }',
            '.play .tocar { display: none; }',
            '.play[data-estado="parada"] .tocar { display: block; }',
            '.play[data-estado="parada"] .parar { display: none; }',
            // O texto do passo em curso. Os textos de todos os passos ocupam a mesma casa da grelha e só um se vê: o bloco fica com a altura do mais comprido.
            '.texto { display: grid; padding: 0 ' + FOLGA_BARRA[1] + 'px ' + (FOLGA_BARRA[2] + 4) + 'px; color: ' + TINTA + ';',
            '         font-size: var(--letra-texto, 15px); font-weight: ' + PESO_TEXTO + '; line-height: 1.4;',
            '         font-style: normal; letter-spacing: normal; text-transform: none; text-indent: 0; text-align: left; white-space: normal; word-spacing: normal; }',
            '.texto p { grid-area: 1 / 1; max-width: ' + LINHA_TEXTO + 'em; margin: 0; padding: 0; visibility: hidden; opacity: 0; }',
            '.texto p.atual { visibility: visible; opacity: 1; transition: opacity 0.25s; }',
            '@media (prefers-reduced-motion: reduce) { .texto p.atual { transition: none; } }',
            // Pouca largura (medir() põe a marca): os passos empilham, um por linha, com o título à esquerda e o traço à direita.
            '.empilhada .barra { gap: 10px; padding: ' + FOLGA_BARRA_EMPILHADA[0] + 'px ' + FOLGA_BARRA_EMPILHADA[1] + 'px ' + FOLGA_BARRA_EMPILHADA[2] + 'px; }',
            '.empilhada .texto { padding: 0 ' + FOLGA_BARRA_EMPILHADA[1] + 'px ' + (FOLGA_BARRA_EMPILHADA[2] + 4) + 'px; }',
            '.empilhada ol { grid-template-columns: minmax(0, 1fr); gap: 0; }',
            '.empilhada .passo { flex-direction: row; align-items: center; gap: 12px; min-height: 30px; }',
            '.empilhada .rotulo { flex: 0 0 var(--rotulo, 10.5em); }',
            '.empilhada .traco { flex: 1; }',
            '.empilhada .play { width: 30px; height: 30px; }',
            // Largura intermédia (tablet): duas colunas, a da esquerda primeiro. No prelo dá a base de um lado e o rolo do outro.
            '.duas ol { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(' + Math.ceil(n / 2) + ', auto); grid-auto-flow: column; column-gap: 24px; }',
            // Os títulos outra vez, invisíveis e a 100 px: é por eles que se sabe a largura de cada um com a letra do site (ver medir()).
            '.mede { position: absolute; left: 0; top: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; font-size: 100px; line-height: 1; font-weight: 700; }',
            '.mede span { display: inline-block; }'
        ].join('\n');
    }

    function porEstilos(a, texto) {
        if (a.folha) { a.folha.replaceSync(texto); return; }
        if (a.estilo) { a.estilo.textContent = texto; return; }
        try {
            if ('adoptedStyleSheets' in a.raiz && typeof CSSStyleSheet === 'function' && CSSStyleSheet.prototype.replaceSync) {
                a.folha = new CSSStyleSheet();
                a.folha.replaceSync(texto);
                a.raiz.adoptedStyleSheets = [a.folha];
                return;
            }
        } catch (e) { a.folha = null; /* browser mais antigo: segue pelo <style> */ }
        a.estilo = document.createElement('style');
        a.estilo.textContent = texto;
        a.raiz.insertBefore(a.estilo, a.raiz.firstChild);
    }

    // O título mais largo (px), com a letra do site a um dado tamanho. Mede-se ao tamanho que vai ser usado, e não
    // por regra de três: há letras e sistemas em que a largura não cresce a direito com o tamanho.
    function tituloMaisLargo(a, letra) {
        a.mede.style.fontSize = letra + 'px';
        var maior = 0;
        for (var i = 0; i < a.medidas.length; i++) maior = Math.max(maior, a.medidas[i].getBoundingClientRect().width);
        return maior;
    }

    // Decide se os passos ficam em linha, em duas colunas ou numa só, e o tamanho da letra, de modo que nenhum
    // título parta em duas linhas. Conta a largura da animação na página e a largura dos títulos com a letra que
    // o site está a usar (quando a letra do site acaba de carregar, os títulos mudam de largura e mede-se outra vez).
    function medir(a) {
        var w = a.palco.clientWidth;
        if (!w || !a.mede) return;
        var c = a.cfg, l = c.letra, n = a.passos.length;
        var modo = '', letra = Math.min(l[2], Math.max(l[0], l[1] * w / 100)), precisa;

        // Em linha: colunas iguais. A letra é a do desenho, ou menor, a que deixa o maior título caber na coluna.
        if (w > c.empilha) {
            var coluna = (w - 2 * FOLGA_BARRA[1] - 40 - 20 - (n - 1) * c.folga) / n;     // sem as folgas dos lados, o botão e o espaço até ele
            var minima = LETRA_MINIMA - (a.modo === 'linha' ? 0.3 : 0);     // quem já está em linha não sai por uma unha
            for (var k = 0; k < 4 && letra >= minima; k++) {
                precisa = NUMERO * letra + tituloMaisLargo(a, letra) + 1;
                if (precisa <= coluna) { modo = 'linha'; break; }
                letra = Math.floor(letra * coluna / precisa * 100) / 100 - 0.05;    // desce para o que deve caber; confirma-se na volta seguinte
            }
        }

        // Empilhados: todos os títulos com a largura do maior, para os traços começarem alinhados.
        if (!modo) {
            letra = LETRA_EMPILHADA;
            var largura = Math.ceil(NUMERO * letra + tituloMaisLargo(a, letra)) + 1;
            var meia = (w - 2 * FOLGA_BARRA_EMPILHADA[1] - 30 - 10 - 24) / 2;
            modo = (w > c.duas && largura + 12 + TRACO_MINIMO <= meia) ? 'duas' : 'uma';
            a.palco.style.setProperty('--rotulo', largura + 'px');
        }
        a.mede.style.fontSize = '';         // de volta ao tamanho de referência: assim só muda de largura quando a letra muda
        a.modo = modo;
        a.palco.className = 'palco' + (modo === 'linha' ? '' : ' empilhada') + (modo === 'duas' ? ' duas' : '');
        a.palco.style.setProperty('--letra', letra.toFixed(2) + 'px');
        var t = LETRA_TEXTO;
        a.palco.style.setProperty('--letra-texto', Math.min(t[2], Math.max(t[0], t[1] * w / 100)).toFixed(2) + 'px');
    }

    // Mede-se outra vez quando a largura da animação muda e quando os títulos mudam de largura (a letra do site chegou).
    function vigiar(a) {
        if (!a.regua) return;
        a.regua.disconnect();
        a.regua.observe(a.palco);
        for (var i = 0; i < a.medidas.length; i++) a.regua.observe(a.medidas[i]);
    }

    function novo(tag, classe, pai) {
        var e = document.createElement(tag);
        if (classe) e.className = classe;
        if (pai) pai.appendChild(e);
        return e;
    }

    // --- A BARRA -----------------------------------------------------
    function fazerBarra(a, titulos) {
        a.titulos = titulos.slice();
        porEstilos(a, estilos(a.cfg, titulos.length));
        a.barra.textContent = '';
        a.passos = [];
        a.enche = [];

        var pista = novo('div', 'pista', a.barra);
        var ol = novo('ol', '', pista);
        ol.setAttribute('aria-label', a.cfg.lista || 'Production steps');
        titulos.forEach(function (titulo, i) {
            var li = novo('li', '', ol);
            var b = novo('button', 'passo', li);
            b.type = 'button';
            b.setAttribute('aria-current', i === a.passo ? 'step' : 'false');
            var rotulo = novo('span', 'rotulo', b);
            novo('span', 'num', rotulo).textContent = String(i + 1);
            novo('b', '', rotulo).textContent = titulo;
            var traco = novo('span', 'traco', b);
            a.enche.push(novo('span', 'enche', traco));
            b.addEventListener('click', function () {
                a.parouAPessoa = false;
                mandar(a, { cmd: 'seek', step: i });
            });
            a.passos.push(b);
        });

        a.play = novo('button', 'play', a.barra);
        a.play.type = 'button';
        a.play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<g class="parar"><rect x="5" y="4" width="5" height="16"/><rect x="14" y="4" width="5" height="16"/></g>' +
            '<path class="tocar" d="M7 4l13 8-13 8z"/></svg>';
        a.play.addEventListener('click', function () {
            a.parouAPessoa = a.aTocar;
            mandar(a, { cmd: a.aTocar ? 'pause' : 'play' });
        });

        a.mede = novo('div', 'mede', a.barra);
        a.mede.setAttribute('aria-hidden', 'true');
        a.medidas = titulos.map(function (titulo) {
            var s = novo('span', '', a.mede);
            s.textContent = titulo;
            return s;
        });
        fazerTexto(a);
        vigiar(a);
        medir(a);
        pintar(a);
    }

    // --- O TEXTO DO PASSO --------------------------------------------
    // Por baixo da barra fica o texto do passo em curso. Os textos de todos os passos estão lá, uns por cima dos
    // outros, e só o do passo em curso se vê: assim o bloco tem sempre a altura do mais comprido e a página não
    // sobe nem desce enquanto a animação anda.
    function escrever(p, texto) {
        // o número não se separa da unidade no fim da linha
        texto.replace(/(\d) (mm|cm)(?![a-z])/g, '$1\u00a0$2').split('*').forEach(function (bocado, i) {
            if (!bocado) return;
            if (i % 2) novo('i', '', p).textContent = bocado;
            else p.appendChild(document.createTextNode(bocado));
        });
    }

    function fazerTexto(a) {
        if (a.texto) { a.palco.removeChild(a.texto); a.texto = null; }
        a.paragrafos = [];
        var textos = TEXTOS[a.nome];
        if (!textos || textos.length !== a.passos.length) return;      // sem textos, ou a cena traz outros passos: fica só a barra
        a.texto = novo('div', 'texto', a.palco);
        a.texto.lang = LINGUA_TEXTO;
        textos.forEach(function (texto, i) {
            var p = novo('p', '', a.texto);
            p.id = 'pragmatipo-' + a.nome + '-' + (i + 1);
            escrever(p, texto);
            a.passos[i].setAttribute('aria-describedby', p.id);     // quem ouve a página ouve o texto com o passo
            a.paragrafos.push(p);
        });
    }

    function pintar(a) {
        for (var i = 0; i < a.passos.length; i++) {
            var p = i < a.passo ? 1 : (i === a.passo ? a.parte : 0);
            a.enche[i].style.width = (p * 100).toFixed(1) + '%';
            a.passos[i].setAttribute('aria-current', i === a.passo ? 'step' : 'false');
        }
        for (var j = 0; j < a.paragrafos.length; j++) {
            var classe = j === a.passo ? 'atual' : '';
            if (a.paragrafos[j].className !== classe) a.paragrafos[j].className = classe;
        }
        // parada por estar fora do ecrã não conta: o botão mostra o que a pessoa escolheu
        var parada = a.pronta && !a.aTocar && (a.parouAPessoa || a.aVista);
        a.play.setAttribute('data-estado', parada ? 'parada' : 'a-tocar');
        a.play.setAttribute('aria-label', parada ? 'Play animation' : 'Pause animation');
    }

    // --- CONVERSA COM A PÁGINA DA ANIMAÇÃO ---------------------------
    function mandar(a, m) {
        if (!a.pronta) { a.pendente = m; return; }      // ainda a carregar: vai quando ela disser que está pronta
        m.pragmatipo = 1;
        try { a.iframe.contentWindow.postMessage(m, ORIGEM); } catch (e) { /* o iframe já saiu da página */ }
    }

    function acertarAndamento(a) {
        if (!a.pronta) return;
        mandar(a, { cmd: (a.aVista && !a.parouAPessoa) ? 'play' : 'pause' });
    }

    // Mostra a cena. A página dela traz a sua própria barra de passos e só a esconde quando o script, que é quase
    // o ficheiro todo, acaba de chegar: na primeira visita via-se essa barra dentro da cena, por cima da nossa,
    // um ou dois segundos (no telemóvel ocupava a cena inteira). Por isso o iframe nasce transparente e só
    // aparece aqui, quando a cena avisa que está pronta.
    function mostrar(a) {
        a.iframe.className = 'pronta';
    }

    function receber(a, m) {
        if (m.type === 'ready') {
            a.pronta = true;
            mostrar(a);
            // Os títulos da barra são os da tabela de cima. Os da cena só entram se ela trouxer outro número de passos.
            if (m.steps && m.steps.length && m.steps.length !== a.titulos.length) fazerBarra(a, m.steps);
            if (a.pendente) { var p = a.pendente; a.pendente = null; mandar(a, p); }
            else acertarAndamento(a);
            pintar(a);
        } else if (m.type === 'state') {
            a.passo = m.step;
            a.parte = m.p;
            a.aTocar = !!m.playing;
            pintar(a);
        }
    }

    window.addEventListener('message', function (e) {
        var m = e.data;
        if (!m || m.pragmatipo !== 1 || e.origin !== ORIGEM) return;
        for (var i = 0; i < vivas.length; i++) {
            if (vivas[i].iframe.contentWindow === e.source) { receber(vivas[i], m); return; }
        }
    });

    // --- MONTAR ------------------------------------------------------
    function montar(el) {
        var nome = el.getAttribute('data-pragmatipo');
        var cfg = ANIMACOES[nome];
        el.__pragmatipo = true;     // visto, mesmo que o nome não exista: não se volta a tentar
        if (!cfg) return;

        var raiz = el.shadowRoot || (el.attachShadow ? el.attachShadow({ mode: 'open' }) : el);
        raiz.textContent = '';
        var palco = novo('div', 'palco', raiz);
        // O endereço vai antes de o iframe entrar na página: assim o único «load» que ele dá é o da cena.
        var iframe = novo('iframe');
        iframe.title = cfg.titulo;
        iframe.setAttribute('loading', 'lazy');
        iframe.src = BASE + nome + '/?embed=1';
        palco.appendChild(iframe);

        var a = {
            el: el, nome: nome, cfg: cfg, raiz: raiz, palco: palco, iframe: iframe,
            barra: novo('div', 'barra', palco), texto: null, paragrafos: [],
            passo: 0, parte: 0, aTocar: !MOVIMENTO_REDUZIDO,
            // quem pediu menos movimento ao sistema recebe a animação parada: só anda se carregar no botão
            pronta: false, aVista: false, parouAPessoa: MOVIMENTO_REDUZIDO, pendente: null,
            passos: [], enche: [], medidas: [], mede: null, modo: ''
        };
        if (window.ResizeObserver) a.regua = new ResizeObserver(function () { medir(a); });
        else window.addEventListener('resize', function () { medir(a); });
        fazerBarra(a, cfg.passos);

        // Rede de segurança: se o aviso de «pronta» não chegar, a cena mostra-se pouco depois de carregar.
        iframe.addEventListener('load', function () {
            setTimeout(function () { mostrar(a); }, ESPERA_PELO_AVISO);
        });

        if (window.IntersectionObserver) {
            a.olho = new IntersectionObserver(function (entradas) {
                a.aVista = entradas[entradas.length - 1].isIntersecting;
                acertarAndamento(a);
            }, { threshold: PARTE_A_VISTA });
            a.olho.observe(el);
        } else {
            a.aVista = true;
        }
        vivas.push(a);
    }

    // Todos os <div data-pragmatipo>, também dentro de shadow roots abertas
    // (os elementos do Cargo podem guardar lá o conteúdo da página).
    function achar(raiz, achados) {
        var lista = raiz.querySelectorAll('[data-pragmatipo]');
        for (var i = 0; i < lista.length; i++) achados.push(lista[i]);
        var todos = raiz.querySelectorAll('*');
        for (var j = 0; j < todos.length; j++) {
            if (todos[j].shadowRoot && !todos[j].hasAttribute('data-pragmatipo')) achar(todos[j].shadowRoot, achados);
        }
        return achados;
    }

    function procurar() {
        // as que saíram da página (o Cargo trocou de página): largam-se
        vivas = vivas.filter(function (a) {
            if (a.el.isConnected) return true;
            if (a.olho) a.olho.disconnect();
            if (a.regua) a.regua.disconnect();
            return false;
        });
        achar(document, []).forEach(function (el) {
            if (!el.__pragmatipo) montar(el);
        });
    }

    var marcada = 0;
    function procurarDaquiAPouco() {
        if (marcada) return;
        marcada = setTimeout(function () { marcada = 0; procurar(); }, 250);
    }

    // A letra do site pode chegar depois da barra: quando acaba de carregar, mede-se tudo outra vez.
    function medirTodas() { vivas.forEach(medir); }
    if (document.fonts) {
        if (document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(medirTodas);
        if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', medirTodas);
    }

    window.__pragmatipoAnimacoes = { procurar: procurar, base: BASE };

    // O Cargo injeta os scripts com a página já carregada, e o conteúdo pode
    // chegar um pouco depois: procura-se já, mais umas vezes a seguir, e
    // sempre que a página muda.
    procurar();
    [150, 600, 1500, 3000].forEach(function (ms) { setTimeout(procurar, ms); });
    if (window.MutationObserver) {
        new MutationObserver(procurarDaquiAPouco).observe(document.documentElement, { childList: true, subtree: true });
    }
})();
