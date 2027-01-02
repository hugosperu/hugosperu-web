/* Página /peru/: muestra completo el último post de postperu2030.blogspot.com (feed JSONP de Blogger). */
(function () {
  function txt(h) {
    var d = new DOMParser().parseFromString('<div>' + (h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n') + '</div>', 'text/html');
    return (d.body.textContent || '').replace(/[ \t\u00a0]+/g, ' ').replace(/\s*\n\s*/g, '\n\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  window.__peFull = function (j) {
    var entries = (j && j.feed && j.feed.entry) || [], e = null, img = null, link = null;
    entries.some(function (q) {
      var html = (q.content || q.summary || {}).$t || '';
      var m = /<img[^>]+src="(https:\/\/blogger\.googleusercontent\.com\/[^"]+)"/i.exec(html);
      var l = (q.link || []).filter(function (x) { return x.rel === 'alternate'; })[0];
      if (m && l && /^https:\/\//.test(l.href)) { e = q; img = m[1]; link = l.href; return true; }
      return false;
    });
    if (!e) return;
    var title = (e.title && e.title.$t || '').trim();
    var body = txt((e.content || e.summary).$t).replace(/^PER[ÚU]\s*\|\s*[^0-9\n]*\d+\s+\S+\s+\d{4}\s*/i, '');
    if (body.length > 1500) body = body.slice(0, 1497).replace(/\s+\S*$/, '') + '…';
    var big = img.replace(/\/s\d+(-[a-z]+)?\//, '/s1600/');
    var i = document.getElementById('j-img');
    i.src = big; i.alt = 'Post Perú: ' + title;
    document.getElementById('j-img-link').href = big;
    document.getElementById('j-title').textContent = title;
    var d = e.published && new Date(e.published.$t);
    if (d && !isNaN(d)) document.getElementById('j-date').textContent = d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' });
    document.getElementById('j-sum').textContent = body;
    document.getElementById('j-fb').href = link;
    document.title = title + ' · Post Perú · HUGOSPERU';
  };
  var s = document.createElement('script');
  s.src = 'https://postperu2030.blogspot.com/feeds/posts/default?alt=json-in-script&max-results=5&callback=__peFull';
  s.async = true;
  document.head.appendChild(s);
})();
