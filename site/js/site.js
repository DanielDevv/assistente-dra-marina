(function () {
  'use strict';

  /* Repassa os UTMs da URL da página para os links do site.
     - Links externos e para outras páginas recebem os UTMs.
     - Âncoras (#), telefone e e-mail não mudam.
     - Parâmetros que o destino já tem são preservados.
     - Sem UTMs na URL, nenhum link é alterado. */
  var UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];

  function repassarUtms() {
    var daPagina = new URLSearchParams(window.location.search);
    var presentes = UTMS.filter(function (nome) { return daPagina.get(nome); });
    if (!presentes.length) return;

    document.querySelectorAll('a[href]').forEach(function (link) {
      var href = link.getAttribute('href');
      if (href.charAt(0) === '#' || !/^https?:$/.test(link.protocol)) return;

      var doDestino = new URLSearchParams(link.search);
      var novos = presentes
        .filter(function (nome) { return !doDestino.has(nome); })
        .map(function (nome) { return nome + '=' + encodeURIComponent(daPagina.get(nome)); });
      if (!novos.length) return;

      /* Junta como texto para não recodificar a mensagem do WhatsApp */
      var partes = href.split('#');
      var base = partes.shift();
      var ligacao = base.indexOf('?') === -1 ? '?' : (/[?&]$/.test(base) ? '' : '&');
      link.setAttribute('href', base + ligacao + novos.join('&') + (partes.length ? '#' + partes.join('#') : ''));
    });
  }

  /* Menu do celular */
  function prepararMenu() {
    var botao = document.querySelector('.menu-botao');
    var menu = document.getElementById('menu');
    if (!botao || !menu) return;

    function alternar(aberto) {
      botao.setAttribute('aria-expanded', String(aberto));
      botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('aberto', aberto);
    }
    botao.addEventListener('click', function () {
      alternar(botao.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (evento) {
      if (evento.target.closest('a')) alternar(false);
    });
    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') {
        alternar(false);
        botao.focus();
      }
    });
  }

  repassarUtms();
  prepararMenu();
})();
