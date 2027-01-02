/* Página /talento/: muestra completas las imágenes del último post de talentoyautoestima.wordpress.com. */
(function () {
  function txt(h) { var d = new DOMParser().parseFromString('<div>' + (h || '') + '</div>', 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim(); }
  fetch('https://public-api.wordpress.com/rest/v1.1/sites/talentoyautoestima.wordpress.com/posts/?number=5&fields=URL,date,title,excerpt,featured_image,content')
    .then(function (r) { return r.ok ? r.json() : { posts: [] }; })
    .then(function (j) {
      var p = null, imgs = [];
      (j.posts || []).some(function (q) {
        if (!/^https:\/\//.test(q.URL || '')) return false;
        var doc = new DOMParser().parseFromString(q.content || '', 'text/html'), list = [];
        Array.prototype.forEach.call(doc.querySelectorAll('img'), function (im) {
          var u = (im.getAttribute('src') || '').split('?')[0];
          if (/^https:\/\//.test(u) && list.length < 6) list.push({ u: u, alt: im.getAttribute('alt') || '' });
        });
        if (!list.length && /^https:\/\//.test(q.featured_image || '')) list.push({ u: q.featured_image.split('?')[0], alt: '' });
        if (list.length) { p = q; imgs = list; return true; }
        return false;
      });
      if (!p) return;
      var title = txt(p.title);
      var box = document.getElementById('j-imgs');
      box.textContent = '';
      imgs.forEach(function (o) {
        var f = document.createElement('figure'), a = document.createElement('a'), i = document.createElement('img');
        a.href = o.u; a.target = '_blank'; a.rel = 'noopener';
        i.src = 'https://i0.wp.com/' + o.u.replace(/^https:\/\//, '') + '?w=1080&quality=88';
        i.alt = o.alt || ('Talento y Autoestima: ' + title); i.width = 1080; i.height = 1080; i.loading = 'lazy';
        a.appendChild(i); f.appendChild(a);
        if (o.alt) { var c = document.createElement('figcaption'); c.textContent = o.alt; f.appendChild(c); }
        box.appendChild(f);
      });
      document.getElementById('j-title').textContent = title;
      var d = p.date && new Date(p.date);
      if (d && !isNaN(d)) document.getElementById('j-date').textContent = d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' });
      document.getElementById('j-sum').textContent = txt(p.excerpt);
      document.title = title + ' · Talento y Autoestima · HUGOSPERU';
    })
    .catch(function () {});
})();
