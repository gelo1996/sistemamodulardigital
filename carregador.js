// --- CARREGADOR DO PRAGMATIPO (só para o Cargo) ---
// No Cargo fica só esta linha, que nunca muda e não tem ?v=:
//   <script src="https://gelo1996.github.io/sistemamodulardigital/carregador.js"></script>
// Está em duas páginas: no /play, onde carrega a ferramenta, e na página que
// tem o link «Let's play» (a Software), onde só abre o ecrã de abertura no
// clique (ver «O clique no Let's play», mais abaixo).
// Este ficheiro vai buscar o p5, o JSZip e o script-online.js, por esta ordem.
// O endereço do script-online.js leva a hora a que a página abriu (?t=…).
// Assim nem o browser nem o GitHub servem uma cópia antiga: quem abre a página
// recebe o script-online.js que está no GitHub nesse momento. Para publicar,
// basta pôr o script-online.js no GitHub. Não é preciso mexer no Cargo.
// Enquanto a ferramenta carrega, mostra o ecrã de abertura (ver mais abaixo).
// Se este ficheiro mudar, um browser pode levar até 10 minutos a ver a versão
// nova, porque o GitHub manda guardá-lo esse tempo.
// O Index.html local não o usa: carrega o script.js directamente.
(function () {
    var GITHUB = 'https://gelo1996.github.io/sistemamodulardigital/';
    var PAGINA_DA_FERRAMENTA = /\/play\/?$/;
    var MINIMO_MS = 3500;           // o ecrã de abertura fica pelo menos isto, desde que aparece

    // Fora do /play, este ficheiro só fica à escuta do clique no link.
    if (!PAGINA_DA_FERRAMENTA.test(location.pathname)) { escutarOLink(); return; }

    // O Cargo corre os scripts da página duas vezes. Só a primeira conta.
    if (window.__pragmatipoCarregador) return;
    window.__pragmatipoCarregador = true;

    // Se o ecrã de abertura já apareceu no clique do «Let's play», é esse que fica.
    var abertura = window.__pragmatipoAbertura;
    if (!abertura || !abertura.aberta()) abertura = mostrarAbertura();
    abertura.ficou = true;

    var ficheiros = [];
    if (typeof window.p5 === 'undefined') ficheiros.push('https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js');
    if (typeof window.JSZip === 'undefined') ficheiros.push('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    ficheiros.push(GITHUB + 'script-online.js?t=' + Date.now());

    // Com async = false, os ficheiros descarregam ao mesmo tempo mas correm pela ordem da lista.
    var ultimo = null;
    ficheiros.forEach(function (src) {
        var s = document.createElement('script');
        s.src = src;
        s.async = false;
        s.onerror = abertura.falhou;
        document.head.appendChild(s);
        ultimo = s;
    });

    // O p5 só arranca sozinho se o setup() já existir quando a página acaba de
    // carregar. Se o script-online.js chegar depois disso, quem arranca o p5 é
    // este carregador. As duas condições impedem que arranque duas vezes.
    function arrancar() {
        if (window.p5 && !window.p5.instance && typeof window._setupDone === 'undefined') new p5();
    }
    ultimo.onload = function () {
        if (document.readyState === 'complete') arrancar();
        else window.addEventListener('load', arrancar);
        abertura.fecharQuandoDesenhar();
    };

    // --- O CLIQUE NO «LET'S PLAY» ---
    // O Cargo muda de página sem a recarregar. No clique esvazia logo a página,
    // e só uns 0,6 s depois corre este ficheiro no /play: entretanto via-se só o
    // fundo da página inicial. Por isso este ficheiro também está na página do
    // link, e o ecrã de abertura aparece no próprio clique. Fica no body, que o
    // Cargo não esvazia ao mudar de página, e o carregador do /play continua com
    // ele em vez de abrir outro.
    function escutarOLink() {
        if (window.__pragmatipoLink) return;     // a segunda corrida do Cargo
        window.__pragmatipoLink = true;
        document.addEventListener('click', function (e) {
            // Com uma tecla carregada, o link abre noutro separador ou janela.
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!a || (a.target && a.target !== '_self') || a.origin !== location.origin) return;
            if (!PAGINA_DA_FERRAMENTA.test(a.pathname)) return;
            // A ferramenta já foi carregada nesta janela, ou o ecrã já está aberto.
            if (window.__pragmatipoCarregador) return;
            if (window.__pragmatipoAbertura && window.__pragmatipoAbertura.aberta()) return;
            var abertura = mostrarAbertura();
            window.__pragmatipoAbertura = abertura;
            // Se o /play não chegar a correr o carregador (a mudança de página
            // falhou), o ecrã não fica a tapar o site.
            setTimeout(function () { if (!abertura.ficou) abertura.fechar(); }, 15000);
        }, true);
    }

    // --- ECRÃ DE ABERTURA ---
    // O fundo cinzento da ferramenta e, ao meio, uma caixa igual à do código de
    // acesso (a que aparece a seguir, abrirCaixaDoPortao no script.js): a mesma
    // largura, a mesma altura, o mesmo fundo e contorno, e o nome escrito como
    // lá, no mesmo sítio ao píxel. Assim, quando um ecrã dá lugar ao outro, a
    // caixa e o nome não saltam. Por baixo do nome, quem fez a ferramenta. No
    // canto de baixo, a frase; à direita, módulos do Pragmatipo encaixados ao
    // acaso, como no fundo da página inicial, do topo das maiúsculas do nome à
    // linha de base da frase. Sai quando a ferramenta já desenhou e o ecrã está
    // aberto há MINIMO_MS.
    // Desde 27/Dez/2026 a caixa do código tem a estética das janelas da
    // ferramenta (fundo 249, contorno 238, 10 por dentro, nome a 14 px), e este
    // ecrã acompanha-a: até aí era branca, com 32 por dentro e o nome a 26 px.
    // O p5 mostra «Loading...» no canto enquanto carrega os SVG, a não ser que
    // a página já tenha um elemento com o id p5_loading. Este fica escondido e o
    // p5 apaga-o quando acaba.
    function mostrarAbertura() {
        var LETRA = "'Marist Variable', Helvetica, Arial, sans-serif";
        // A altura da caixa do código muda com o browser, a letra e o CSS do
        // site: 175 no Cargo (medido a 27/Dez). Por isso é medida aqui
        // (medirACaixaDoCodigo); 175 é só o ponto de partida.
        var LARGURA = 520, ALTURA = 175, MARGEM = 10, FORA = 10;
        var CONTORNO = '0.75px solid #eee';
        // As medidas de cima e de baixo contam-se de dentro do contorno. Lá, o
        // topo das maiúsculas do nome fica a 20 px (10 da margem, 7 da linha do
        // título e 3,4 da letra). Os módulos começam aí e acabam a 20 px do
        // fundo, ou pouco mais, na linha de base da frase: a altura deles tem de
        // se dividir em células pares (132: 12 e 22) para chegarem às duas pontas.
        var TOPO_DO_DESENHO = 20, FUNDO_MINIMO = 20, FUNDO_DO_DESENHO = 21;
        var COLUNA_DO_TEXTO = 114;      // a largura de «Designed and developed» na Marist a 11 px
        var ESPACO = 20;                // do texto aos módulos
        // O text-box corta a caixa da linha no topo das maiúsculas e na linha de
        // base. Num browser que não o conheça, estes acertos (medidos na Marist)
        // fazem o mesmo.
        var CORTA = CSS.supports && CSS.supports('text-box', 'trim-both cap alphabetic');

        if (!document.getElementById('p5_loading')) {
            var esconderLoading = document.createElement('div');
            esconderLoading.id = 'p5_loading';
            estilo(esconderLoading, { 'display': 'none' });
            document.body.appendChild(esconderLoading);
        }
        var desde = Date.now();

        var fundo = document.createElement('div');
        fundo.id = 'pragmatipo-abertura';
        estilo(fundo, {
            'position': 'fixed', 'left': '0', 'top': '0', 'width': '100%', 'height': '100%',
            'z-index': '2147483001', 'background': '#eeeeee', 'display': 'flex',
            'align-items': 'center', 'justify-content': 'center',
            'padding': FORA + 'px', 'box-sizing': 'border-box', 'margin': '0', 'opacity': '1'
        });

        // A caixa e o nome com os estilos da caixa do código (estiloDaCaixa e
        // titulo, no script.js).
        var caixa = document.createElement('div');
        estilo(caixa, {
            'position': 'relative', 'width': '100%', 'max-width': LARGURA + 'px', 'height': ALTURA + 'px',
            'background': '#f9f9f9', 'border': CONTORNO, 'border-radius': '16px', 'padding': MARGEM + 'px', 'box-sizing': 'border-box',
            'font': '400 11px ' + LETRA, 'line-height': '16px', 'color': '#111', 'text-align': 'left', 'overflow': 'hidden'
        });

        var nome = document.createElement('div');
        nome.textContent = 'Pragmatipo';
        estilo(nome, { 'font': '700 14px ' + LETRA, 'line-height': '16px', 'margin': '0', 'padding': '7px 0 0', 'white-space': 'nowrap', 'color': '#111' });
        caixa.appendChild(nome);

        var autoria = document.createElement('div');
        autoria.appendChild(document.createTextNode('Designed and developed'));
        autoria.appendChild(document.createElement('br'));
        autoria.appendChild(document.createTextNode('by Ângelo Gonçalves'));
        estilo(autoria, { 'font': '400 11px ' + LETRA, 'line-height': '16px', 'color': '#6e6e6e', 'margin': '2px 0 0', 'white-space': 'nowrap' });
        caixa.appendChild(autoria);

        var frase = document.createElement('div');
        frase.textContent = 'Loading, please wait.';
        estilo(frase, {
            'position': 'absolute', 'left': MARGEM + 'px', 'bottom': (CORTA ? FUNDO_DO_DESENHO : FUNDO_DO_DESENHO - 2) + 'px',
            'font': '400 11px ' + LETRA, 'line-height': '1', 'white-space': 'nowrap', 'color': '#6e6e6e', 'margin': '0'
        });
        if (CORTA) frase.style.setProperty('text-box', 'trim-both cap alphabetic', 'important');
        caixa.appendChild(frase);

        var desenho = document.createElement('div');
        estilo(desenho, {
            'position': 'absolute', 'top': TOPO_DO_DESENHO + 'px', 'right': MARGEM + 'px', 'bottom': FUNDO_DO_DESENHO + 'px',
            'left': (MARGEM + COLUNA_DO_TEXTO + ESPACO) + 'px'
        });
        caixa.appendChild(desenho);

        fundo.appendChild(caixa);
        document.body.appendChild(fundo);
        // A caixa está centrada no ecrã e cai muitas vezes a meio de um píxel
        // (uma janela de altura ímpar). Os módulos ficam no píxel inteiro mais próximo: a
        // meio píxel, entre duas peças encostadas via-se uma linha clara.
        function alinharAoPixel() {
            estilo(desenho, { 'transform': 'none' });
            var r = desenho.getBoundingClientRect();
            estilo(desenho, { 'transform': 'translate(' + (Math.round(r.left) - r.left) + 'px,' + (Math.round(r.top) - r.top) + 'px)' });
        }
        alinharAoPixel();
        window.addEventListener('resize', alinharAoPixel);

        // A caixa toma a altura da do código, medida com a letra já carregada.
        // No Cargo a Marist já está lá e mede-se logo, antes de o ecrã aparecer.
        // Senão, a caixa fica escondida (o fundo cinzento já tapa a página) até a
        // letra chegar, no máximo 1,5 s: nunca se vê com a medida errada. Os
        // módulos só se encaixam depois, já com a altura certa.
        var LETRAS = ['700 14px ' + LETRA, '400 11px ' + LETRA];
        var pronta = !document.fonts || LETRAS.every(function (l) { return document.fonts.check(l); });
        if (pronta) { ajustarAltura(medirACaixaDoCodigo()); encaixarModulos(desenho); }
        else {
            estilo(caixa, { 'visibility': 'hidden' });
            Promise.race([
                Promise.all(LETRAS.map(function (l) { return document.fonts.load(l); })),
                new Promise(function (ok) { setTimeout(ok, 1500); })
            ]).catch(function () {}).then(function () {
                ajustarAltura(medirACaixaDoCodigo());
                estilo(caixa, { 'visibility': 'visible' });
                encaixarModulos(desenho);
            });
        }

        // Uma cópia invisível da caixa do código, com o mesmo conteúdo e os mesmos
        // estilos (estiloDaCaixa, titulo, passoCodigo, campoBase e botao, no
        // script.js), na largura desta. Se a caixa do código mudar, mudar também
        // aqui; ao sair, este ecrã acerta de qualquer modo pela verdadeira (ver
        // fechar).
        function medirACaixaDoCodigo() {
            function juntar(pai, tag, texto, props) {
                var e = document.createElement(tag);
                if (texto) e.textContent = texto;
                estilo(e, props);
                pai.appendChild(e);
                return e;
            }
            var copia = juntar(fundo, 'div', '', {
                'position': 'absolute', 'left': '0', 'top': '0', 'visibility': 'hidden',
                'width': caixa.getBoundingClientRect().width + 'px', 'box-sizing': 'border-box',
                'display': 'grid', 'grid-template-columns': 'minmax(0, 1fr)', 'align-content': 'start', 'gap': MARGEM + 'px',
                'padding': MARGEM + 'px', 'border': CONTORNO, 'font': '400 11px ' + LETRA, 'line-height': '16px', 'color': '#111'
            });
            var titulo = juntar(copia, 'div', '', { 'display': 'flex', 'flex-wrap': 'wrap', 'align-items': 'baseline', 'column-gap': '14px', 'padding': '7px 0' });
            juntar(titulo, 'span', 'Pragmatipo', { 'font': '700 14px ' + LETRA, 'line-height': '16px' });
            juntar(titulo, 'span', 'Enter the code shared with you', {});
            var linha = { 'appearance': 'none', '-webkit-appearance': 'none', 'width': '100%', 'height': '30px', 'box-sizing': 'border-box',
                          'font': '400 11px ' + LETRA, 'line-height': '16px', 'border': CONTORNO, 'padding': '0 10px', 'margin': '0' };
            juntar(copia, 'input', '', linha);
            juntar(copia, 'button', 'Continue', linha);
            var notas = juntar(copia, 'div', '', {});
            juntar(notas, 'div', 'No code? Get in touch: adg@esmad.ipp.pt', {});
            juntar(notas, 'div', 'Continuing on another computer? Import your project file', {});
            var h = copia.getBoundingClientRect().height;
            copia.remove();
            return h;
        }

        // A caixa com a altura h, e os módulos e a frase a acabar à mesma
        // distância do fundo, a primeira (de 20 px para cima) em que a altura dos
        // módulos se divide em células pares. O que está dentro da caixa conta-se
        // de dentro do contorno, que o browser acerta a píxeis inteiros do ecrã.
        function ajustarAltura(h) {
            if (!(h > 100)) return;
            estilo(caixa, { 'height': h + 'px' });
            var dentro = h - 2 * (parseFloat(getComputedStyle(caixa).borderTopWidth) || 0);
            var a = Math.floor(dentro - TOPO_DO_DESENHO - FUNDO_MINIMO);
            while (a > 60 && !temCelulasPares(a)) a--;
            FUNDO_DO_DESENHO = dentro - TOPO_DO_DESENHO - a;
            estilo(desenho, { 'bottom': FUNDO_DO_DESENHO + 'px' });
            estilo(frase, { 'bottom': (CORTA ? FUNDO_DO_DESENHO : FUNDO_DO_DESENHO - 2) + 'px' });
            alinharAoPixel();
        }
        function temCelulasPares(a) {
            var n = 0;
            for (var c = 8; c <= 40; c += 2) if (a % c === 0) n++;
            return n >= 2;
        }

        var abertura = {
            ficou: false,                // o carregador do /play já ficou com este ecrã
            aberta: function () { return fundo.isConnected; },
            // Um dos ficheiros não veio (sem rede, ou o GitHub em baixo): a frase
            // passa a aviso e ocupa a largura toda.
            falhou: function () {
                estilo(desenho, { 'display': 'none' });
                frase.textContent = 'The software could not load. Check your connection and reload the page.';
                estilo(frase, { 'color': '#c00', 'white-space': 'normal', 'right': MARGEM + 'px', 'line-height': '1.3' });
            },
            fechar: function () {
                // Se o que vem a seguir é a caixa do código, este ecrã toma a
                // altura exacta dela antes de desaparecer.
                var portao = document.getElementById('pragmatipo-portao');
                var outra = portao && portao.firstElementChild;
                if (outra) {
                    var h = outra.getBoundingClientRect().height;
                    if (Math.abs(h - caixa.getBoundingClientRect().height) >= 0.25) ajustarAltura(h);
                }
                estilo(fundo, { 'transition': 'opacity 250ms ease', 'opacity': '0' });
                setTimeout(function () { fundo.remove(); window.removeEventListener('resize', alinharAoPixel); }, 300);
            },
            fecharQuandoDesenhar: function () {
                var espera = setInterval(function () {
                    if (!(window.frameCount >= 1) || Date.now() - desde < MINIMO_MS) return;
                    clearInterval(espera);
                    abertura.fechar();
                }, 50);
            }
        };
        return abertura;
    }

    // Tudo com !important e por JS, porque o Cargo esvazia os blocos <style>.
    function estilo(el, props) { for (var k in props) el.style.setProperty(k, props[k], 'important'); }

    // --- MÓDULOS ENCAIXADOS AO ACASO, COMO NO LETTERPRESS ---
    // O gesto do fundo da página inicial (fundo-interativo-v2.js): os 44 módulos
    // (os 22 cheios e os 22 com pontos) baralhados, cada um rodado ao acaso e com
    // a cor mais afastada das que já saíram. A primeira peça encosta ao canto de
    // baixo à direita; cada uma das outras tem de encostar pela aresta a uma que
    // já lá está.
    // O encaixe é o do Letterpress da ferramenta: cada módulo ocupa só as meias
    // quadrículas que o mapa dele (MAPAS, copiado do MODULE_COLORS do script.js)
    // não marca com T. Uma peça pode, por isso, entrar no vão de um arco. As
    // regras E da ferramenta não estão aqui: duas bordas curvas (B ou G) nunca
    // ficam na mesma meia quadrícula, o que é mais cauteloso do que a ferramenta,
    // mas nunca deixa duas peças sobrepostas.
    // O conjunto ocupa sempre a altura toda: as peças sobem encostadas à margem
    // da direita até uma tocar na de cima, e um sorteio que não chegue lá é
    // deitado fora e repetido.
    // As peças vêm da pasta data/ do GitHub: são as mesmas que a ferramenta vai
    // pedir a seguir, por isso ficam já na cache do browser.
    function encaixarModulos(area) {
        var OCUPACAO = 0.45;           // a parte da área que as peças cobrem, mais ou menos
        var DISPERSAO = 3;             // em células: 0 = sempre o mais junto possível da margem da direita
        var MAX_PECAS = 12, TENTATIVAS = 40;

        // Os mapas do Letterpress, uma linha por fila de meias quadrículas:
        // T vazio, Y cheio, B e G borda curva. Estão na orientação dos SVG, menos
        // as barras cheias 01 a 05, que nos SVG estão de pé (roda-se ao ler).
        var MAPAS = [
            /* 00 */ 'YY/YY',
            /* 01 */ 'YYYY/YYYY',
            /* 02 */ 'YYYYYY/YYYYYY',
            /* 03 */ 'YYYYYYYY/YYYYYYYY',
            /* 04 */ 'YYYYYYYYYY/YYYYYYYYYY',
            /* 05 */ 'YYYYYYYYYYYY/YYYYYYYYYYYY',
            /* 06 */ 'BG/GY',
            /* 07 */ 'TBBG/BYYY/BYBB/GYBT',
            /* 08 */ 'TTBBBG/TBBYYY/BBYYBB/BYYBTT/BYBTTT/GYBTTT',
            /* 09 */ 'TTTTBBGG/TTBBYYYY/TBBYYBBB/TBYYBTTT/BYYBTTTT/BYBTTTTT/GYBTTTTT/GYBTTTTT',
            /* 10 */ 'TTTTTBBBGG/TTTTBBYYYY/TTBBYYBBBB/TTBYYBTTTT/TBYYBTTTTT/BBYBTTTTTT/BYBTTTTTTT/BYBTTTTTTT/GYBTTTTTTT/GYBTTTTTTT',
            /* 11 */ 'TTTTTTTBBBYY/TTTTTBBYYYYY/TTTTBYYYBBBB/TTTBYYBBTTTT/TTBYYBTTTTTT/TBYYBTTTTTTT/TBYBTTTTTTTT/BYYBTTTTTTTT/BYBTTTTTTTTT/BYBTTTTTTTTT/YYBTTTTTTTTT/YYBTTTTTTTTT',
            /* 12 */ 'TTBBGGBBTT/TBYYYYYYBT/BYYBBBBYYB/GYBTTTTBYG/GYBTTTTBYG',
            /* 13 */ 'BBGGBB/BYYYYB/GYBBYG',
            /* 14 */ 'GG',
            /* 15 */ 'GG/GG',
            /* 16 */ 'TB/BY',
            /* 17 */ 'BYB/YYB',
            /* 18 */ 'BYB/BYY',
            /* 19 */ 'BYG/GYB',
            /* 20 */ 'YYB/BYY',
            /* 21 */ 'YY'
        ];
        // No 10, o mapa dá como vazias duas meias quadrículas onde o desenho tem
        // um fio do arco de dentro (cerca de 0,5 % de cada). Aqui contam como
        // ocupadas. Linha e coluna, a contar de 0.
        var OCUPADAS_A_MAIS = { 10: [[3, 6], [6, 3]] };

        var largura = area.clientWidth || 288, altura = area.clientHeight || 200;
        // A célula é um número par de píxeis (com meio píxel aparecia uma linha
        // clara entre duas peças) que divide a altura certa: assim a coluna de
        // células vai de uma margem à outra.
        var CELULAS = [];
        for (var c = 8; c <= 40; c += 2) if (altura % c === 0) CELULAS.push(c);
        if (!CELULAS.length) CELULAS = [10];

        var todos = [];
        for (var i = 0; i <= 21; i++) {
            var n = (i < 10 ? '0' : '') + i;
            todos.push(n + '.svg', 'dot-' + n + '.svg');
        }

        Promise.all(todos.map(prepararSVG)).then(function (lista) {
            var modulos = lista.filter(Boolean);
            if (!modulos.length) return;
            var melhor = null;
            for (var t = 0; t < TENTATIVAS; t++) {
                var r = sortear(modulos);
                if (!melhor || r.topo < melhor.topo) melhor = r;
                if (r.topo === 0 && r.pecas.length >= 4) { melhor = r; break; }
            }
            desenhar(melhor, modulos);
        });

        // Um sorteio: as peças por ordem, cada uma no lugar livre mais perto da
        // margem da direita que encoste a outra, até o conjunto chegar ao topo
        // com a ocupação pedida.
        function sortear(modulos) {
            var ordem = baralhar(modulos.slice()).map(fazerPeca);
            // A célula que daria a ocupação pedida com as primeiras sete peças,
            // arredondada à célula possível mais próxima.
            var amostra = ordem.slice(0, 7).reduce(function (s, o) { return s + o.l * o.a; }, 0);
            var ideal = Math.sqrt(largura * altura * OCUPACAO / amostra);
            var celula = CELULAS.reduce(function (x, y) { return Math.abs(y - ideal) < Math.abs(x - ideal) ? y : x; });
            var colunas = Math.max(1, Math.floor(largura / celula)), linhas = Math.round(altura / celula);
            var alvo = OCUPACAO * colunas * linhas;
            var grelha = new Uint8Array(colunas * linhas);   // 1: a meia quadrícula já tem peça
            var postas = [], cobertas = 0, topo = linhas;

            // 0: não cabe; 1: cabe, mas não encosta a nenhuma; 2: cabe e encosta.
            function cabe(o, x, y) {
                if (x < 0 || y < 0 || x + o.l > colunas || y + o.a > linhas) return 0;
                var encosta = false;
                for (var k = 0; k < o.cheias.length; k++) {
                    var cx = x + o.cheias[k][0], cy = y + o.cheias[k][1], i = cy * colunas + cx;
                    if (grelha[i]) return 0;
                    if (!encosta && ((cx > 0 && grelha[i - 1]) || (cx < colunas - 1 && grelha[i + 1]) ||
                                     (cy > 0 && grelha[i - colunas]) || (cy < linhas - 1 && grelha[i + colunas]))) encosta = true;
                }
                return encosta ? 2 : 1;
            }

            for (var k = 0; k < ordem.length && postas.length < MAX_PECAS; k++) {
                var o = ordem[k], lugar = null;
                if (!postas.length) {
                    if (cabe(o, colunas - o.l, linhas - o.a)) lugar = { x: colunas - o.l, y: linhas - o.a };
                } else {
                    // A altura não conta na escolha: é isso que faz o conjunto subir
                    // até ao topo antes de alastrar para a esquerda.
                    var nota = Infinity;
                    for (var y = 0; y + o.a <= linhas; y++)
                        for (var x = 0; x + o.l <= colunas; x++) {
                            if (cabe(o, x, y) !== 2) continue;
                            var n = (colunas - x - o.l) + Math.random() * DISPERSAO * 2;
                            if (n < nota) { nota = n; lugar = { x: x, y: y }; }
                        }
                }
                if (!lugar) continue;          // sem lugar: esta peça não entra
                o.cheias.forEach(function (ch) { grelha[(lugar.y + ch[1]) * colunas + lugar.x + ch[0]] = 1; });
                o.x = lugar.x; o.y = lugar.y;
                postas.push(o);
                cobertas += o.cheias.length;
                topo = Math.min(topo, lugar.y);
                if (topo === 0 && cobertas >= alvo) break;
            }
            return { pecas: postas, celula: celula, colunas: colunas, linhas: linhas, topo: topo };
        }

        // Um módulo rodado ao acaso, com as meias quadrículas que ocupa.
        function fazerPeca(m) {
            var rot = Math.floor(Math.random() * 4), mapa = m.mapa;
            for (var k = 0; k < rot; k++) mapa = rodarMapa(mapa);
            var cheias = [];
            mapa.forEach(function (linha, y) { linha.forEach(function (cheia, x) { if (cheia) cheias.push([x, y]); }); });
            return { m: m, rot: rot, l: mapa[0].length, a: mapa.length, cheias: cheias };
        }

        // Roda um mapa 90° no sentido dos ponteiros, como o rotate do CSS.
        function rodarMapa(m) {
            return m[0].map(function (_, x) { return m.map(function (linha) { return linha[x]; }).reverse(); });
        }

        // --- A COMPOSIÇÃO NO ECRÃ E AS TROCAS ---
        // Enquanto a ferramenta carrega, a cada PASSO_MS uma peça apaga-se e outra
        // acende-se noutro sítio, só pela opacidade. A que entra nunca usa as meias
        // quadrículas de uma que ainda se está a apagar: essas só ficam livres
        // quando ela desaparece. E cada troca mantém o que a composição tem desde o
        // início: as peças todas ligadas umas às outras, da margem de baixo à de
        // cima e encostadas à da direita. Quem pediu ao sistema menos movimento
        // vê só a composição parada.
        var PASSO_MS = 900, APAGAR_MS = 600;
        var ARRANQUE_MS = 1000;        // a primeira troca, contada desde que o modal aparece
        var abertoDesde = Date.now();
        var grade = null, noEcra = [], todosOsModulos = [], ciclo = null;

        function desenhar(r, modulos) {
            if (!r || !r.pecas.length) return;
            grade = { celula: r.celula, colunas: r.colunas, linhas: r.linhas, dono: new Array(r.colunas * r.linhas) };
            todosOsModulos = modulos;
            r.pecas.forEach(function (o) { acender(o, true); });
            var poucoMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            // Nunca antes de as peças acabarem de entrar (0,45 s).
            var espera = Math.max(450, ARRANQUE_MS - (Date.now() - abertoDesde));
            if (!poucoMovimento) setTimeout(function () { trocar(); ciclo = setInterval(trocar, PASSO_MS); }, espera);
        }

        // Põe a peça no ecrã e nas meias quadrículas dela. Na primeira composição
        // entra como no fundo da página inicial; nas trocas, só pela opacidade.
        function acender(o, primeira) {
            // O fundo da caixa conta como cor já usada: nenhuma peça sai quase
            // branca. E cada cor nova fica longe das que estão à vista.
            var usadas = [hexParaLab('#f9f9f9')].concat(noEcra.map(function (p) { return p.lab; }));
            var cor = corContrastante(usadas);
            o.lab = hexParaLab(cor);
            var svg = pintar(o.m, cor), c = grade.celula;
            // Contado a partir do canto de baixo à direita da área, que é onde
            // as peças encostam às margens.
            var cx = largura - (grade.colunas - o.x - o.l) * c - o.l * c / 2;
            var cy = altura - (grade.linhas - o.y - o.a) * c - o.a * c / 2;
            var giro = 'translate(-50%,-50%) rotate(' + (o.rot * 90) + 'deg)';
            estilo(svg, {
                'position': 'absolute', 'display': 'block', 'left': cx + 'px', 'top': cy + 'px',
                'width': (o.m.celulasL * c) + 'px', 'height': (o.m.celulasA * c) + 'px',
                'transition': 'none', 'transform': giro + (primeira ? ' scale(0.82)' : ''), 'opacity': '0'
            });
            area.appendChild(svg);
            o.cheias.forEach(function (ch) { grade.dono[(o.y + ch[1]) * grade.colunas + o.x + ch[0]] = o; });
            o.prontaEm = Date.now() + (primeira ? 450 : APAGAR_MS);   // quando acaba de entrar
            noEcra.push(o);
            // Medir a peça obriga o browser a assentar o ponto de partida, e a
            // transição arranca logo. Sem esperar pela moldura seguinte: um pedido
            // atrasado podia voltar a mostrar uma peça que entretanto já tinha saído.
            svg.getBoundingClientRect();
            estilo(svg, {
                'transition': primeira ? 'opacity .45s ease, transform .45s cubic-bezier(.2,.9,.3,1)' : 'opacity ' + APAGAR_MS + 'ms ease',
                'transform': giro + (primeira ? ' scale(1)' : ''), 'opacity': '1'
            });
        }

        // Apaga a peça. As meias quadrículas dela continuam ocupadas até ela
        // desaparecer de todo.
        function apagar(o) {
            o.aSair = true;
            estilo(o.m.svg, { 'transition': 'opacity ' + APAGAR_MS + 'ms ease', 'opacity': '0' });
            setTimeout(function () {
                if (o.m.svg.parentNode === area) area.removeChild(o.m.svg);
                o.cheias.forEach(function (ch) {
                    var i = (o.y + ch[1]) * grade.colunas + o.x + ch[0];
                    if (grade.dono[i] === o) grade.dono[i] = null;
                });
                noEcra.splice(noEcra.indexOf(o), 1);
            }, APAGAR_MS + 50);
        }

        // Uma troca: escolhe a peça que sai e a que entra, e só troca se as duas
        // juntas deixarem a composição como deve ser.
        function trocar() {
            // O ecrã de abertura já saiu, ou mostra o aviso de erro: acabou.
            if (!area.isConnected || area.style.display === 'none') { clearInterval(ciclo); return; }
            var ficam = noEcra.filter(function (p) { return !p.aSair; });
            if (ficam.length < 2) return;
            // Só sai uma peça que já acabou de entrar.
            var agora = Date.now();
            var aSair = baralhar(ficam.filter(function (p) { return agora >= p.prontaEm; })).slice(0, 5);
            for (var k = 0; k < aSair.length; k++) {
                var sai = aSair[k];
                var resto = ficam.filter(function (p) { return p !== sai; });
                var entra = procurarQuemEntra(resto);
                if (!entra) continue;
                apagar(sai);
                acender(entra, false);
                return;
            }
        }

        // Um módulo que não esteja à vista, num lugar livre que encoste ao resto
        // e que deixe tudo ligado, da margem de baixo à de cima e encostado à da
        // direita. Os lugares mais perto da margem da direita primeiro, com acaso.
        function procurarQuemEntra(resto) {
            var livres = baralhar(todosOsModulos.filter(function (m) { return !noEcra.some(function (p) { return p.m === m; }); })).slice(0, 10);
            var C = grade.colunas, L = grade.linhas;
            for (var k = 0; k < livres.length; k++) {
                var o = fazerPeca(livres[k]), lugares = [];
                for (var y = 0; y + o.a <= L; y++)
                    for (var x = 0; x + o.l <= C; x++) {
                        var vizinhas = encosta(o, x, y, resto);
                        if (vizinhas) lugares.push({ x: x, y: y, vizinhas: vizinhas, nota: (C - x - o.l) + Math.random() * 12 });
                    }
                lugares.sort(function (a, b) { return a.nota - b.nota; });
                for (var j = 0; j < lugares.length && j < 40; j++) {
                    o.x = lugares[j].x; o.y = lugares[j].y;
                    if (composicaoCerta(resto, o, lugares[j].vizinhas)) return o;
                }
            }
            return null;
        }

        // As peças do resto em que a peça encosta, se ela couber ali sem pisar
        // nenhuma meia quadrícula ocupada (nem as de uma peça a apagar-se).
        function encosta(o, x, y, resto) {
            var C = grade.colunas, L = grade.linhas, vizinhas = [];
            for (var k = 0; k < o.cheias.length; k++) {
                var cx = x + o.cheias[k][0], cy = y + o.cheias[k][1], i = cy * C + cx;
                if (grade.dono[i]) return null;
                [cx > 0 ? i - 1 : -1, cx < C - 1 ? i + 1 : -1, cy > 0 ? i - C : -1, cy < L - 1 ? i + C : -1].forEach(function (v) {
                    var p = v >= 0 ? grade.dono[v] : null;
                    if (p && resto.indexOf(p) >= 0 && vizinhas.indexOf(p) < 0) vizinhas.push(p);
                });
            }
            return vizinhas.length ? vizinhas : null;
        }

        // O resto mais a peça nova: ligados (cada peça encosta a outra, por um
        // caminho), e a tocar no topo, no fundo e na margem da direita.
        function composicaoCerta(resto, nova, vizinhasDaNova) {
            var todas = resto.concat([nova]);
            if (!todas.some(function (p) { return p.y === 0; })) return false;
            if (!todas.some(function (p) { return p.y + p.a === grade.linhas; })) return false;
            if (!todas.some(function (p) { return p.x + p.l === grade.colunas; })) return false;
            var vistas = [nova], fila = [nova];
            while (fila.length) {
                var p = fila.shift();
                var junto = p === nova ? vizinhasDaNova : vizinhasDe(p, resto).concat(vizinhasDaNova.indexOf(p) >= 0 ? [nova] : []);
                junto.forEach(function (q) { if (vistas.indexOf(q) < 0) { vistas.push(q); fila.push(q); } });
            }
            return vistas.length === todas.length;
        }

        // As peças do resto que encostam a esta, pela grade.
        function vizinhasDe(o, resto) {
            var C = grade.colunas, L = grade.linhas, vizinhas = [];
            o.cheias.forEach(function (ch) {
                var cx = o.x + ch[0], cy = o.y + ch[1], i = cy * C + cx;
                [cx > 0 ? i - 1 : -1, cx < C - 1 ? i + 1 : -1, cy > 0 ? i - C : -1, cy < L - 1 ? i + C : -1].forEach(function (v) {
                    var q = v >= 0 ? grade.dono[v] : null;
                    if (q && q !== o && resto.indexOf(q) >= 0 && vizinhas.indexOf(q) < 0) vizinhas.push(q);
                });
            });
            return vizinhas;
        }

        function prepararSVG(ficheiro) {
            var numero = parseInt(ficheiro.replace('dot-', ''), 10);
            return fetch(GITHUB + 'data/' + ficheiro).then(function (r) { return r.text(); }).then(function (texto) {
                var svg = new DOMParser().parseFromString(texto, 'image/svg+xml').querySelector('svg');
                if (!svg) return null;
                // Um <style> do Illustrator dentro do SVG valeria para a página inteira.
                svg.querySelectorAll('style').forEach(function (s) { s.remove(); });
                svg.removeAttribute('id');
                var vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/);
                var w = parseFloat(svg.getAttribute('width')) || parseFloat(vb[2]) || 100;
                var h = parseFloat(svg.getAttribute('height')) || parseFloat(vb[3]) || 100;
                // 50 unidades do SVG = 1 célula: meias quadrículas, como no fundo e nos mapas.
                var L = Math.max(1, Math.round(w / 50)), A = Math.max(1, Math.round(h / 50));
                var formas = svg.querySelectorAll('path, rect, circle, polygon, ellipse, polyline, line');
                var luzes = [], maisClara = 0;
                formas.forEach(function (forma, i) {
                    luzes[i] = luzDoHex(forma.getAttribute('fill'));
                    if (luzes[i] > maisClara) maisClara = luzes[i];
                });
                return { svg: svg, formas: formas, luzes: luzes, maisClara: maisClara,
                         celulasL: L, celulasA: A, mapa: mapaDe(numero, L, A) };
            }).catch(function () { return null; });
        }

        // O mapa do módulo, com as medidas do SVG: true onde a peça ocupa. Se não
        // houver mapa com estas medidas, a peça ocupa o rectângulo inteiro.
        function mapaDe(numero, L, A) {
            var texto = MAPAS[numero];
            var mapa = texto ? texto.split('/').map(function (linha) { return linha.split('').map(function (l) { return l !== 'T'; }); }) : null;
            if (mapa && OCUPADAS_A_MAIS[numero]) OCUPADAS_A_MAIS[numero].forEach(function (p) { mapa[p[0]][p[1]] = true; });
            if (mapa && !(mapa.length === A && mapa[0].length === L)) mapa = rodarMapa(mapa);
            if (mapa && mapa.length === A && mapa[0].length === L) return mapa;
            var cheio = [];
            for (var y = 0; y < A; y++) { cheio.push([]); for (var x = 0; x < L; x++) cheio[y].push(true); }
            return cheio;
        }

        // Os módulos com pontos têm duas cores (forma clara, pontos escuros): cada
        // forma leva a cor sorteada, escurecida na proporção em que era mais
        // escura do que a mais clara.
        function pintar(m, cor) {
            m.formas.forEach(function (forma, i) {
                if (forma.getAttribute('fill') === 'none') return;
                forma.setAttribute('fill', (m.luzes[i] >= 0 && m.maisClara > 0) ? escurecerHex(cor, m.luzes[i] / m.maisClara) : cor);
            });
            return m.svg;
        }

        function baralhar(arr) {
            for (var i = arr.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
            }
            return arr;
        }

        // Cores de gama total, mas o mais afastadas possível umas das outras:
        // de 30 candidatas fica a que está mais longe de todas as já usadas.
        function corContrastante(usadas) {
            var melhor = null, melhorDist = -1;
            for (var k = 0; k < 30; k++) {
                var cor = '#';
                for (var c = 0; c < 6; c++) cor += '0123456789abcdef'[Math.floor(Math.random() * 16)];
                var lab = hexParaLab(cor), maisPerto = Infinity;
                usadas.forEach(function (u) { maisPerto = Math.min(maisPerto, distLab(lab, u)); });
                if (maisPerto > melhorDist) { melhorDist = maisPerto; melhor = cor; }
            }
            usadas.push(hexParaLab(melhor));
            return melhor;
        }

        // Lab: o espaço onde a distância entre duas cores é a que o olho vê.
        function hexParaLab(hex) {
            var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
            if (!m) return [0, 0, 0];
            var c = [1, 2, 3].map(function (i) {
                var v = parseInt(m[i], 16) / 255;
                return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92;
            });
            var X = (c[0] * 0.4124 + c[1] * 0.3576 + c[2] * 0.1805) / 0.95047;
            var Y = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
            var Z = (c[0] * 0.0193 + c[1] * 0.1192 + c[2] * 0.9505) / 1.08883;
            function f(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
            return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
        }
        function distLab(a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)); }

        // A média dos três canais de um fill «#rrggbb»; -1 se não for desse tipo
        // (os módulos cheios não escrevem fill nenhum).
        function luzDoHex(hex) {
            var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
            return m ? (parseInt(m[1], 16) + parseInt(m[2], 16) + parseInt(m[3], 16)) / 3 : -1;
        }
        function escurecerHex(hex, f) {
            var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
            if (!m) return hex;
            return '#' + [1, 2, 3].map(function (i) {
                var v = Math.round(parseInt(m[i], 16) * f);
                return (v < 16 ? '0' : '') + v.toString(16);
            }).join('');
        }
    }
})();
