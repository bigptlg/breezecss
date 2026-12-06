/* Breeze Verse — interações da galeria: tema, pesquisa instantânea, modal de código e efeitos globais. */
(function () {
  'use strict';

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var classesEl = document.getElementById('classes');
  var toastTimer;

  function toastMsg(ok, message) {
    if (!toast) return;
    var cls = classesEl ? (ok ? classesEl.dataset.toastOk : classesEl.dataset.toastErr) : '';
    toast.className = cls;
    toast.textContent = message;
    toast.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.style.opacity = '0';
    }, 2000);
  }

  /* ---------- Pesquisa instantânea sobre os cartões já renderizados ---------- */
  var q = document.getElementById('q');
  var cards = Array.prototype.slice.call(document.querySelectorAll('article[data-k]'));
  var vazio = document.getElementById('vazio');
  var contador = document.getElementById('contador');

  function filtrar() {
    if (!q || !cards.length) return;
    var termo = q.value.toLowerCase().trim();
    var visiveis = 0;
    var categoria = new URLSearchParams(location.search).get("categoria") || "";

    cards.forEach(function (card) {
      var mostra = (!categoria || card.dataset.category === categoria) && (!termo || card.getAttribute('data-k').toLowerCase().indexOf(termo) > -1);
      card.style.display = mostra ? '' : 'none';
      if (mostra) visiveis += 1;
    });

    if (vazio) vazio.classList.toggle('hidden', visiveis > 0);
    if (contador) contador.textContent = visiveis + ' resultado' + (visiveis === 1 ? '' : 's');
  }

  if (q) { q.value = new URLSearchParams(location.search).get('q') || ''; q.addEventListener('input', filtrar); q.form.addEventListener('submit', function(e){e.preventDefault();filtrar();}); }
  document.querySelectorAll('a[href*="categoria="], a[href="breezeverse.html"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var u=new URL(a.href);history.replaceState(null,'',u.pathname+u.search);document.querySelectorAll('[data-active]').forEach(function(x){x.removeAttribute('data-active')});a.dataset.active='true';filtrar();});});
  filtrar();

  /* ---------- Modal de código ---------- */
  var dataEl = document.getElementById('component-data');
  var byId = {};

  if (dataEl) {
    try {
      JSON.parse(dataEl.textContent).forEach(function (c) {
        byId[c.id] = c;
      });
    } catch (err) {
      console.error('Dados de código inválidos:', err);
    }
  }

  /* ---------- JavaScript dos previews publicados ---------- */
  document.querySelectorAll('[data-preview]').forEach(function (preview) {
    var component = byId[preview.dataset.preview];
    if (!component || !component.rawJs) return;

    // As consultas habituais ao document ficam limitadas ao cartão.
    // Isto evita colisões de IDs entre snippets, mas não é uma sandbox.
    var scopedDocument = new Proxy(document, {
      get: function (target, key) {
        if (key === 'querySelector' || key === 'querySelectorAll' ||
            key === 'getElementsByClassName' || key === 'getElementsByTagName') {
          return preview[key].bind(preview);
        }
        if (key === 'getElementById') {
          return function (id) {
            return Array.from(preview.querySelectorAll('[id]')).find(function (el) {
              return el.id === String(id);
            }) || null;
          };
        }
        var value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      }
    });

    try {
      // Cada snippet tem o seu próprio âmbito de variáveis.
      new Function('document', 'preview', component.rawJs).call(window, scopedDocument, preview);
    } catch (err) {
      console.error('Breeze Verse: erro no preview de ' + component.name, err);
    }
  });

  var dg = document.getElementById('dg');
  var dt = document.getElementById('dt');
  var dp = document.getElementById('dp');
  var dvh = document.getElementById('dvh');
  var dvj = document.getElementById('dvj');
  var dvc = document.getElementById('dvc');
  var dc = document.getElementById('dc');
  var dx = document.getElementById('dx');

  var current = null;
  var mode = 'html';
  var codes = {};
  var copyTimer;

  var TAB_BASE = dvj ? dvj.className : '';
  var TAB_ON = dvh ? dvh.className : '';
  var COPY_BASE = dc ? dc.className : '';

  function setTab(next) {
    mode = next;
    dp.textContent = codes[next] || '';
    dc.className = COPY_BASE;
    dc.textContent = 'Copiar';

    [dvh, dvj, dvc].forEach(function (btn) {
      if (btn) btn.className = TAB_BASE;
    });

    var active = next === 'html' ? dvh : next === 'js' ? dvj : dvc;
    if (active) active.className = TAB_ON;

    if (dvj) dvj.style.display = current && current.hasJs ? '' : 'none';
    if (dvc) dvc.style.display = current && current.hasCss ? '' : 'none';
  }

  function openModal(component) {
    if (!dg || !component) return;
    current = component;
    var info = document.getElementById('plugin-info');
    if (info) { info.textContent = component.plugins?.length ? 'Plugins necessários: ' + component.plugins.join(', ') : ''; info.hidden = !component.plugins?.length; }
    codes = { html: component.html, js: component.js, css: component.css };
    if (dt) dt.textContent = component.name + ' · ' + component.category;
    setTab('html');

    if (!dg.open) dg.showModal();
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-open]'), function (btn) {
    btn.addEventListener('click', function () {
      openModal(byId[btn.getAttribute('data-open')]);
    });
  });

  if (dvh) dvh.addEventListener('click', function () { setTab('html'); });
  if (dvj) dvj.addEventListener('click', function () { setTab('js'); });
  if (dvc) dvc.addEventListener('click', function () { setTab('css'); });

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copyCurrent() {
    var text = dp ? dp.textContent : '';
    var label = { html: 'HTML', js: 'JS', css: 'CSS' }[mode] || 'Código';

    function done(ok) {
      toastMsg(ok, ok ? label + ' copiado ✓' : 'Não foi possível copiar ✕');
      if (dc) {
        dc.className = ok
          ? (classesEl ? classesEl.dataset.copyOk : COPY_BASE)
          : (classesEl ? classesEl.dataset.copyErr : COPY_BASE);
        dc.textContent = ok ? 'Copiado ✓' : 'Erro ✕';
      }
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        if (dc) {
          dc.className = COPY_BASE;
          dc.textContent = 'Copiar';
        }
      }, 1500);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  if (dc) dc.addEventListener('click', copyCurrent);

  if (dx) {
    dx.addEventListener('click', function () {
      if (dg && dg.open) dg.close();
    });
  }

  if (dg) {
    dg.addEventListener('click', function (event) {
      if (event.target === dg) dg.close();
    });
    dg.addEventListener('close', function () {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    });
  }

  /* ---------- Interações globais dos componentes (spotlight / tilt) ---------- */
  document.addEventListener('mousemove', function (event) {
    var tilt = event.target.closest && event.target.closest('[data-tilt]');
    if (tilt) {
      var rect = tilt.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width;
      var py = (event.clientY - rect.top) / rect.height;
      tilt.style.setProperty('--rx', (py - 0.5) * -18 + 'deg');
      tilt.style.setProperty('--ry', (px - 0.5) * 18 + 'deg');
      tilt.style.setProperty('--x', px * 100 + '%');
      tilt.style.setProperty('--y', py * 100 + '%');
    }

    var spot = event.target.closest && event.target.closest('[data-spot]');
    if (spot) {
      var box = spot.getBoundingClientRect();
      spot.style.setProperty('--x', event.clientX - box.left + 'px');
      spot.style.setProperty('--y', event.clientY - box.top + 'px');
    }
  });

  document.addEventListener('mouseout', function (event) {
    var tilt = event.target.closest && event.target.closest('[data-tilt]');
    if (tilt && !tilt.contains(event.relatedTarget)) {
      tilt.style.setProperty('--rx', '0deg');
      tilt.style.setProperty('--ry', '0deg');
    }
  });
})();
