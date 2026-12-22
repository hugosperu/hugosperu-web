/* Titulares automáticos: lee las últimas entradas públicas de los blogs de WordPress.com
   y las muestra en "Últimas noticias" y en la barra "Última hora".
   Si algo falla, se quedan las tarjetas fijas que ya trae el HTML. */
(function () {
  document.getElementById('year').textContent = new Date().getFullYear();

  var SITES = [
    ['nemesis.art.blog', 'Geopolítica'],
    ['podersindical2030.wordpress.com', 'Política nacional'],
    ['hpeteknoia.wordpress.com', 'Tecnología e IA'],
    ['bitcoindinerovirtualdelfuturo.wordpress.com', 'Economía digital'],
    ['transhumanismo2030.wordpress.com', 'Futuro'],
    ['acasico.data.blog', 'Ciencia'],
    ['berepaiocol.wordpress.com', 'Historia'],
    ['talentoyautoestima.wordpress.com', 'Mente']
  ];
  var PER_SITE = 3, MAX_FEED = 8, MAX_TICKER = 8;
  // Entradas que no deben salir en "Últimas noticias" (título exacto, sin importar mayúsculas).
  var HIDE = ['dios o dioses del universo'];
  var API = 'https://public-api.wordpress.com/rest/v1.1/sites/';
  var FIELDS = 'title,URL,date,excerpt,featured_image,content';

  function text(html) {
    var d = document.createElement('div');
    d.innerHTML = html || '';
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function cut(s, n) { return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function firstImage(p) {
    if (p.featured_image) return p.featured_image;
    var m = /<img[^>]+src="(https:\/\/[^"]+)"/i.exec(p.content || '');
    return m ? m[1].replace(/&amp;/g, '&') : null;
  }
  function safeUrl(u) { return /^https:\/\//.test(u || '') ? u : null; }
  function photon(u) {
    u = safeUrl(u);
    if (!u) return null;
    return 'https://i0.wp.com/' + u.replace(/^https:\/\//, '').split('?')[0] + '?w=800&quality=80';
  }
  var fmt = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });

  function load(site) {
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    return fetch(API + site[0] + '/posts/?number=' + PER_SITE + '&fields=' + FIELDS, ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { clearTimeout(t); return r.ok ? r.json() : { posts: [] }; })
      .then(function (j) { return (j.posts || []).map(function (p) { p._tag = site[1]; return p; }); })
      .catch(function () { clearTimeout(t); return []; });
  }

  // Tarjeta POST GLOBAL: si <ol id="pg-list" data-blog="..."> existe, muestra las últimas entradas de ese blog.
  (function () {
    var pg = document.getElementById('pg-list');
    var blog = pg && pg.getAttribute('data-blog');
    if (!pg || !blog || !window.fetch) return;
    fetch(API + blog + '/posts/?number=6&fields=' + FIELDS)
      .then(function (r) { return r.ok ? r.json() : { posts: [] }; })
      .then(function (j) {
        var posts = (j.posts || []).filter(function (p) {
          return safeUrl(p.URL) && p.title && photon(firstImage(p)) && HIDE.indexOf(text(p.title).toLowerCase()) < 0;
        }).slice(0, 4);
        if (!posts.length) return;
        pg.innerHTML = '';
        posts.forEach(function (p, k) {
          var li = el('li'), a = el('a', 'pg-post');
          a.href = p.URL; a.target = '_blank'; a.rel = 'noopener';
          var i = el('img'); i.src = photon(firstImage(p)); i.alt = ''; if (k) i.loading = 'lazy';
          a.appendChild(i);
          var cap = el('span', 'pg-cap');
          var d = new Date(p.date);
          if (!isNaN(d)) cap.appendChild(el('time', null, fmt.format(d)));
          cap.appendChild(el('strong', null, text(p.title)));
          a.appendChild(cap);
          li.appendChild(a);
          var art = el('div', 'pg-art'), ex = text(p.excerpt || p.content || '');
          if (ex) art.appendChild(el('p', null, ex.length > 260 ? ex.slice(0, 257).replace(/\s+\S*$/, '') + '…' : ex));
          var more = el('a', 'pg-more', 'Leer el artículo completo →');
          more.href = p.URL; more.target = '_blank'; more.rel = 'noopener';
          art.appendChild(more);
          li.appendChild(art); pg.appendChild(li);
        });
        pg.dispatchEvent(new Event('pg:ready'));
      })
      .catch(function () {});
  })();

  if (!window.fetch) return;
  Promise.all(SITES.map(load)).then(function (lists) {
    var posts = [].concat.apply([], lists)
      .filter(function (p) { return safeUrl(p.URL) && p.title && HIDE.indexOf(text(p.title).toLowerCase()) < 0; })
      .sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
    if (!posts.length) return;

    var feed = document.getElementById('feed');
    // "Últimas noticias" ahora muestra videos fijos; los blogs solo alimentan la barra "Última hora".
    if (feed && feed.getAttribute('data-auto') === 'blogs') {
    var frag = document.createDocumentFragment();
    posts.slice(0, MAX_FEED).forEach(function (p) {
      var a = el('a', 'post');
      a.href = p.URL; a.target = '_blank'; a.rel = 'noopener';
      var img = photon(firstImage(p));
      if (img) {
        var i = el('img', 'post-img'); i.src = img; i.alt = ''; i.loading = 'lazy';
        i.onerror = function () { i.replaceWith(el('div', 'post-img')); };
        a.appendChild(i);
      } else {
        a.appendChild(el('div', 'post-img'));
      }
      var b = el('div', 'post-body');
      var m = el('span', 'post-meta', p._tag);
      var d = new Date(p.date);
      if (!isNaN(d)) { var tm = el('time', null, fmt.format(d)); tm.dateTime = p.date; m.appendChild(tm); }
      b.appendChild(m);
      b.appendChild(el('h3', null, text(p.title)));
      var ex = cut(text(p.excerpt), 160);
      if (ex) b.appendChild(el('p', null, ex));
      a.appendChild(b);
      frag.appendChild(a);
    });
    [].slice.call(feed.children).forEach(function (c) { if (!c.classList.contains('feed-pin')) feed.removeChild(c); });
    feed.appendChild(frag);
    }

    var tk = document.getElementById('ticker');
    tk.innerHTML = '';
    posts.slice(0, MAX_TICKER).forEach(function (p) {
      var a = el('a', null, p._tag + ': ' + text(p.title));
      a.href = p.URL; a.target = '_blank'; a.rel = 'noopener';
      tk.appendChild(a);
    });
  });
})();

/* Reproductor CITA GEOPOLÍTICA: pasa los videos de la lista uno tras otro. */
(function () {
  var video = document.getElementById('cita-video');
  var list = document.getElementById('cita-list');
  var sound = document.getElementById('cita-sound');
  if (!video || !list) return;
  var items = [].slice.call(list.querySelectorAll('li[data-src]'));
  if (!items.length) return;
  var i = 0;
  function play(n, user) {
    i = (n + items.length) % items.length;
    items.forEach(function (li, k) { li.classList.toggle('on', k === i); li.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    video.poster = items[i].getAttribute('data-poster') || '';
    video.src = items[i].getAttribute('data-src');
    video.loop = items.length === 1;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
    if (now) now.textContent = items[i].textContent.trim();
  }
  var now = document.getElementById('cita-now');
  var prev = document.getElementById('cita-prev'), next = document.getElementById('cita-next');
  if (prev) prev.addEventListener('click', function () { play(i - 1, true); });
  if (next) next.addEventListener('click', function () { play(i + 1, true); });
  video.addEventListener('ended', function () { play(i + 1); });
  sound.addEventListener('click', function () {
    video.muted = !video.muted;
    sound.textContent = video.muted ? '🔇' : '🔊';
    sound.setAttribute('aria-label', video.muted ? 'Activar sonido' : 'Silenciar');
    if (!video.muted) video.play();
  });
  play(0);
})();

(function () {
  var list = document.getElementById('pg-list'), dots = document.getElementById('pg-dots');
  if (!list || !dots) return;
  var items, i = 0, t, btns = [];
  function mark() { btns.forEach(function (b, k) { b.classList.toggle('on', k === i); }); }
  function go(k) { i = (k + items.length) % items.length; list.scrollTo({ left: items[i].offsetLeft - list.offsetLeft, behavior: 'smooth' }); mark(); }
  function restart() { clearInterval(t); t = setInterval(function () { go(i + 1); }, 9000); }
  function setup() {
  clearInterval(t); dots.innerHTML = ''; i = 0; list.scrollLeft = 0;
  items = [].slice.call(list.children);
  if (items.length < 2) return;
  btns = items.map(function (li, k) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Foto ' + (k + 1));
    b.addEventListener('click', function () { go(k); restart(); });
    dots.appendChild(b); return b;
  });
  mark(); restart();
  }
  list.addEventListener('scroll', function () { if (!items || items.length < 2) return; var k = Math.round(list.scrollLeft / list.clientWidth); if (k !== i) { i = k; mark(); } }, { passive: true });
  list.addEventListener('pg:ready', setup);
  setup();
})();

(function () {
  var box = document.getElementById('tg-screen'), list = document.getElementById('tg-list'), dots = document.getElementById('tg-dots');
  if (!box || !list) return;
  var items = [].slice.call(list.children), i = 0, t;
  if (items.length < 2) return;
  var btns = items.map(function (li, k) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Imagen ' + (k + 1));
    b.addEventListener('click', function () { show(k); });
    if (dots) dots.appendChild(b); return b;
  });
  function show(k) {
    i = (k + items.length) % items.length;
    items.forEach(function (li, n) { li.classList.toggle('on', n === i); });
    btns.forEach(function (b, n) { b.classList.toggle('on', n === i); });
  }
  box.addEventListener('mouseenter', function () { show(i + 1); clearInterval(t); t = setInterval(function () { show(i + 1); }, 1600); });
  box.addEventListener('mouseleave', function () { clearInterval(t); });
  box.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { e.preventDefault(); show(i + 1); } }, { passive: false });
  show(0);
})();

/* Tarjeta de blog WordPress (#ps-card, hoy Talento y Autoestima): imagen, título y enlace de la última entrada con imagen. */
(function () {
  var card = document.getElementById('ps-card');
  var blog = card && card.getAttribute('data-blog');
  if (!blog || !window.fetch) return;
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  fetch('https://public-api.wordpress.com/rest/v1.1/sites/' + blog + '/posts/?number=5&fields=URL,date,title,excerpt,featured_image,content')
    .then(function (r) { return r.ok ? r.json() : { posts: [] }; })
    .then(function (j) {
      var p = null, img = null;
      (j.posts || []).some(function (q) {
        var u = q.featured_image || ((/<img[^>]+src="(https:\/\/[^"]+)"/i.exec(q.content || '') || [])[1] || '');
        if (/^https:\/\//.test(q.URL || '') && /^https:\/\//.test(u)) { p = q; img = u.replace(/&amp;/g, '&').split('?')[0]; return true; }
        return false;
      });
      if (!p) return;
      var title = txt(p.title), ex = txt(p.excerpt);
      document.getElementById('ps-img').src = 'https://i0.wp.com/' + img.replace(/^https:\/\//, '') + '?w=900&quality=84';
      document.getElementById('ps-img').alt = (card.getAttribute('data-name') || 'Blog') + ': ' + title;
      document.getElementById('ps-link').href = p.URL;
      document.getElementById('ps-more').href = p.URL;
      var t = title.charAt(0) + title.slice(1).toLowerCase() + (ex ? '. ' + ex : '');
      document.getElementById('ps-text').textContent = t.length > 260 ? t.slice(0, 257).replace(/\s+\S*$/, '') + '…' : t;
    })
    .catch(function () {});
})();

/* Tarjeta POST PERÚ: última entrada con imagen de postperu2030.blogspot.com (feed JSONP de Blogger). */
(function () {
  var card = document.getElementById('pe-card');
  var blog = card && card.getAttribute('data-blogger');
  if (!blog) return;
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  window.__peFeed = function (j) {
    var entries = (j && j.feed && j.feed.entry) || [], e = null, img = null, link = null;
    entries.some(function (q) {
      var html = (q.content || q.summary || {}).$t || '';
      var m = /<img[^>]+src="(https:\/\/blogger\.googleusercontent\.com\/[^"]+)"/i.exec(html);
      var l = (q.link || []).filter(function (x) { return x.rel === 'alternate'; })[0];
      if (m && l && /^https:\/\//.test(l.href)) { e = q; img = m[1]; link = l.href; return true; }
      return false;
    });
    if (!e) return;
    var title = txt(e.title && e.title.$t);
    var body = txt((e.content || e.summary).$t).replace(/^PER[ÚU]\s*\|\s*[^0-9]*\d+\s+\S+\s+\d{4}\s*/i, '');
    var t = title.charAt(0) + title.slice(1).toLowerCase() + '. ' + body;
    var i = document.getElementById('pe-img');
    i.src = img.replace(/\/s\d+(-[a-z]+)?\//, '/s900/');
    i.alt = 'Post Perú: ' + title;
    document.getElementById('pe-link').href = link;
    document.getElementById('pe-more').href = link;
    document.getElementById('pe-text').textContent = t.length > 280 ? t.slice(0, 277).replace(/\s+\S*$/, '') + '…' : t;
  };
  var s = document.createElement('script');
  s.src = 'https://' + blog + '/feeds/posts/default?alt=json-in-script&max-results=5&callback=__peFeed';
  s.async = true;
  document.head.appendChild(s);
})();
