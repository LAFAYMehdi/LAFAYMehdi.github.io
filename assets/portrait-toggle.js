(function () {
  'use strict';
  document.querySelectorAll('.infobox-photo').forEach(function (figure) {
    var link = figure.querySelector('.portrait-toggle');
    var image = figure.querySelector('img');
    var source = figure.querySelector('source');
    if (!link || !image) { return; }
    var current = image.getAttribute('src');
    var currentSource = source ? source.getAttribute('srcset') : '';
    var archive = link.getAttribute('data-archive');
    var old = false;
    var en = document.documentElement.lang === 'en';
    link.addEventListener('click', function (event) {
      event.preventDefault();
      old = !old;
      image.src = old ? archive : current;
      if (source) { source.srcset = old ? archive : currentSource; source.type = old ? 'image/jpeg' : 'image/webp'; }
      image.alt = old ? (en ? 'Previous portrait of Mehdi Lafay' : 'Ancien portrait de Mehdi Lafay') : (en ? 'Portrait of Mehdi Lafay' : 'Portrait de Mehdi Lafay');
      link.textContent = old ? (en ? 'Current portrait' : 'Portrait actuel') : (en ? 'Previous portrait' : 'Ancien portrait');
      link.setAttribute('aria-pressed', String(old));
    });
  });
}());
