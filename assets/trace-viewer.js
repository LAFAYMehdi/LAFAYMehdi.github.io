(function () {
  'use strict';
  var en = document.documentElement.lang === 'en';
  var dialog = document.createElement('dialog');
  dialog.className = 'trace-viewer';
  dialog.setAttribute('aria-label', en ? 'Enlarged project evidence' : 'Trace du projet agrandie');
  var close = document.createElement('button');
  close.type = 'button';
  close.className = 'trace-viewer-close';
  close.textContent = en ? 'Close' : 'Fermer';
  var content = document.createElement('div');
  content.className = 'trace-viewer-content';
  dialog.append(close, content);
  document.body.appendChild(dialog);
  close.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) {
    if (event.target !== dialog) return;
    var rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  document.querySelectorAll('figure.thumb, figure.trace').forEach(function (figure, index) {
    var visual = figure.querySelector('img, svg, pre');
    if (!visual || visual.closest('a, button')) return;
    if (visual.tagName.toLowerCase() === 'pre') {
      var codeVisual = document.createElement('span');
      codeVisual.className = 'trace-code-preview';
      codeVisual.innerHTML = visual.innerHTML;
      visual.replaceWith(codeVisual);
      visual = codeVisual;
    }
    var caption = figure.querySelector('figcaption');
    var title = visual.getAttribute('alt') || (caption ? caption.textContent.trim() : 'Trace');
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'trace-enlarge';
    // Le nom accessible reprend le texte visible de l'indice.
    trigger.setAttribute('aria-label', (en ? 'Click to enlarge: ' : 'Cliquer pour agrandir : ') + title);
    trigger.setAttribute('aria-haspopup', 'dialog');
    var hint = document.createElement('span');
    hint.className = 'trace-enlarge-hint';
    hint.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';
    var hintText = document.createElement('span');
    hintText.textContent = en ? 'Click to enlarge' : 'Cliquer pour agrandir';
    hint.appendChild(hintText);
    hint.setAttribute('aria-hidden', 'true');
    visual.parentNode.insertBefore(trigger, visual);
    trigger.append(visual, hint);
    trigger.addEventListener('click', function () {
      var copy = visual.cloneNode(true);
      if (copy.tagName.toLowerCase() === 'img') {
        copy.removeAttribute('sizes');
        copy.removeAttribute('loading');
      }
      // Keep SVG fragment references unique when the diagram is copied.
      var markup = copy.outerHTML;
      [copy].concat(Array.from(copy.querySelectorAll('[id]'))).forEach(function (node) {
        if (!node.id) return;
        var replacement = 'expanded-' + index + '-' + node.id;
        markup = markup.split('"' + node.id + '"').join('"' + replacement + '"');
        markup = markup.split('#' + node.id).join('#' + replacement);
      });
      content.innerHTML = markup;
      dialog.showModal();
      close.focus();
    });
  });
}());
