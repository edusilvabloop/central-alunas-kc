/* Comportamento das páginas de oferta (Acelerador e Kit).
   Não precisa mexer aqui: o tempo de espera do botão fica no topo de cada página. */
(function () {
  var cfg = window.OFERTA || {};
  var delay = Number(cfg.DELAY_SEGUNDOS) || 0;
  var params = new URLSearchParams(location.search);

  function mostrar() {
    document.querySelectorAll('.esconder').forEach(function (el) { el.classList.remove('esconder'); });
  }

  // 1) Tempo de espera do botão, contado pelo vídeo da VTurb
  if (delay <= 0 || params.has('ver')) {
    mostrar();
  } else {
    var tentativas = 0;
    var busca = setInterval(function () {
      var player = document.querySelector('vturb-smartplayer');
      tentativas++;
      if (player) {
        clearInterval(busca);
        player.addEventListener('player:ready', function () {
          player.displayHiddenElements(delay, ['.esconder'], { persist: true });
        });
      } else if (tentativas > 40) {
        // Sem VSL na página (ainda não colada): mostra tudo para ninguém ficar sem botão
        clearInterval(busca);
        mostrar();
      }
    }, 250);
  }

  // 2) "Não, obrigada" leva para a próxima página levando junto os dados da Kiwify (token)
  document.querySelectorAll('[data-proxima]').forEach(function (a) {
    a.href = a.getAttribute('data-proxima') + location.search;
  });

  // 3) Contador de 15 minutos (continua de onde parou se a pessoa recarregar)
  var el = document.getElementById('contador');
  if (el) {
    var chave = 'kc_cont_' + location.pathname;
    var fim = Number(sessionStorage.getItem(chave));
    if (!fim) { fim = Date.now() + 15 * 60 * 1000; sessionStorage.setItem(chave, fim); }
    (function tick() {
      var s = Math.max(0, Math.round((fim - Date.now()) / 1000));
      el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      if (s > 0) setTimeout(tick, 1000);
    })();
  }

  // 4) Botões "ir para a oferta" rolam até o bloco do botão
  document.querySelectorAll('[data-rolar]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var alvo = document.getElementById(b.getAttribute('data-rolar'));
      if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
})();
