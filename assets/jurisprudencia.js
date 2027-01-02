/* Página /jurisprudencia/: muestra completo el post del día. Lee la tarjeta "cita jur" de la portada,
   así la rutina diaria solo actualiza index.html y esta página queda al día sola. */
(function () {
  fetch('/', { cache: 'no-cache' })
    .then(function (r) { return r.text(); })
    .then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var card = doc.querySelector('aside.cita.jur');
      if (!card) return;
      var img = card.querySelector('img'), p = card.querySelector('.pg-art p'), fb = card.querySelector('.pg-more');
      var alt = img ? img.getAttribute('alt') || '' : '';
      var src = img ? img.getAttribute('src') || '' : '';
      if (!/^\/img\/jurisprudencia\/[\w.-]+\.jpg$/.test(src)) return;
      document.getElementById('j-img').src = src;
      document.getElementById('j-img').alt = alt;
      document.getElementById('j-img-link').href = src;
      /* alt: "Post diario de jurisprudencia N.º 021: Penas distintas no se fusionan. 2 ene 2027" */
      var m = /^Post diario de jurisprudencia (N\.º \d+): (.+)\. (\d{1,2} \S+ \d{4})$/.exec(alt);
      if (m) {
        document.getElementById('j-title').textContent = m[1] + ' · ' + m[2];
        document.getElementById('j-date').textContent = m[3];
        document.title = m[2] + ' · Jurisprudencia · HUGOSPERU';
      }
      if (p) document.getElementById('j-sum').textContent = p.textContent;
      var href = fb && fb.getAttribute('href');
      if (href && /^https:\/\/www\.facebook\.com\//.test(href)) document.getElementById('j-fb').href = href;
    })
    .catch(function () {});
})();
