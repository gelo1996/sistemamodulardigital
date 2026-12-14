// --- CARREGADOR DO PRAGMATIPO (só para o Cargo) ---
// No Cargo fica só esta linha, que nunca muda e não tem ?v=:
//   <script src="https://gelo1996.github.io/sistemamodulardigital/carregador.js"></script>
// Este ficheiro vai buscar o p5, o JSZip e o script-online.js, por esta ordem.
// O endereço do script-online.js leva a hora a que a página abriu (?t=…).
// Assim nem o browser nem o GitHub servem uma cópia antiga: quem abre a página
// recebe o script-online.js que está no GitHub nesse momento. Para publicar,
// basta pôr o script-online.js no GitHub. Não é preciso mexer no Cargo.
// Este ficheiro não precisa de mudar. Se mudar, um browser pode levar até 10
// minutos a ver a versão nova, porque o GitHub manda guardá-lo esse tempo.
// O Index.html local não o usa: carrega o script.js directamente.
(function () {
    // O Cargo corre os scripts da página duas vezes. Só a primeira conta.
    if (window.__pragmatipoCarregador) return;
    window.__pragmatipoCarregador = true;

    var ficheiros = [];
    if (typeof window.p5 === 'undefined') ficheiros.push('https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js');
    if (typeof window.JSZip === 'undefined') ficheiros.push('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    ficheiros.push('https://gelo1996.github.io/sistemamodulardigital/script-online.js?t=' + Date.now());

    // Com async = false, os ficheiros descarregam ao mesmo tempo mas correm pela ordem da lista.
    var ultimo = null;
    ficheiros.forEach(function (src) {
        var s = document.createElement('script');
        s.src = src;
        s.async = false;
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
    };
})();
