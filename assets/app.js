(function () {
  'use strict';

  /* Textes de l'interface selon la langue de la page (fr par défaut). */
  var EN = document.documentElement.lang === 'en';
  var TXT = EN ? {
    of: ' of ',
    about: 'About',
    foldMore: 'Show more',
    foldLess: 'Show less',
    formOpen: 'Write a message',
    formClose: 'Hide the form',
    cards: {
      restaurant: 'WordPress / PHP website built in three days.',
      'ia-exploration': 'AI project, still exploratory.',
      vocodeur: 'Voice processing in Java, graded 20/20.',
      techspotlight: 'Eco-designed website, group lead.',
      voiture: 'Team project of four, in progress.'
    },
    closeTerm: 'Close this ad for good',
    term: ['Removing ad... 99%', 'Error 418: never gonna give you up.', 'Click × again to close it for good. Well, if you dare.'],
    next: ' (Enter: next)',
    none: 'No result for “',
    searchShort: 'Search',
    searchLong: 'Search the portfolio',
    copied: 'Address copied: ',
    copyFail: 'Could not copy: ',
    address: 'Address: ',
    needName: 'your name',
    needMail: 'a valid email address',
    needMsg: 'a message of at least 10 characters',
    missing: 'Missing: ',
    subject: 'Contact — ',
    opened: 'Your email app opens with the message ready. If nothing happens, write to ',
    prepared: 'Message ready in your email app.'
  } : {
    of: ' sur ',
    about: 'À propos',
    foldMore: 'Voir plus',
    foldLess: 'Voir moins',
    formOpen: 'Écrire un message',
    formClose: 'Masquer le formulaire',
    cards: {
      restaurant: 'Site WordPress / PHP réalisé en trois jours.',
      'ia-exploration': 'Projet d\'IA, encore en exploration.',
      vocodeur: 'Traitement de la voix en Java, noté 20/20.',
      techspotlight: 'Site éco-conçu, référent du groupe.',
      voiture: 'Projet en équipe de quatre, en cours.'
    },
    closeTerm: 'Fermer définitivement cette annonce',
    term: ['Suppression de l\'annonce... 99 %', 'Erreur 418 : never gonna give you up.', 'Recliquez sur × pour fermer pour de bon. Enfin, si vous osez.'],
    next: ' (Entrée : suivant)',
    none: 'Aucun résultat pour « ',
    searchShort: 'Rechercher',
    searchLong: 'Rechercher dans le portfolio',
    copied: 'Adresse copiée : ',
    copyFail: 'Copie impossible : ',
    address: 'Adresse : ',
    needName: 'votre nom',
    needMail: 'un courriel valide',
    needMsg: 'un message d\'au moins 10 caractères',
    missing: 'Il manque ',
    subject: 'Prise de contact — ',
    opened: 'Votre messagerie s\'ouvre avec le message prérempli. Si rien ne se passe, écrivez à ',
    prepared: 'Message préparé dans votre logiciel de courriel.'
  };
  var Q_OPEN = EN ? '“' : '« ';
  var Q_CLOSE = EN ? '”' : ' »';

  var toastEl = document.getElementById('toast');
  var toastTimer;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3600);
  }

  /* ---------------------------- Menu / sommaire --------------------------- */

  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var linkById = {};
  tocLinks.forEach(function (a) { linkById[a.getAttribute('href').slice(1)] = a; });

  var burger = document.querySelector('[data-action="menu"]');
  var sidebar = document.getElementById('sidebar');
  var mobile = window.matchMedia('(max-width: 820px)');

  function setMenu(open) {
    if (!sidebar || !burger) return;
    sidebar.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function copyMail() {
    var mail = 'mehdi.lafay@edu.umlp.fr';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(mail).then(function () {
        toast(TXT.copied + mail);
      }, function () {
        toast(TXT.copyFail + mail);
      });
    } else {
      toast(TXT.address + mail);
    }
  }

  /* Faux terminal affiché dans l'encadré : du texte et du CSS, rien d'autre. */
  function closeAd(button) {
    var unit = button.closest('.encart-unit');
    if (unit) unit.remove();
  }

  document.addEventListener('click', function (e) {
    var action = e.target.closest('[data-action]');
    if (!action) return;
    var name = action.dataset.action;
    if (name === 'menu') {
      setMenu(!(sidebar && sidebar.classList.contains('is-open')));
    } else if (name === 'copy-mail') {
      copyMail();
    } else if (name === 'encart-close') {
      closeAd(action);
    }
  });

  if (sidebar) {
    sidebar.addEventListener('click', function (e) {
      if (e.target.closest('a[href^="#"]') && mobile.matches) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  // Sur mobile, un clic dans le contenu referme le sommaire.
  var main = document.getElementById('contenu');
  if (main) {
    main.addEventListener('click', function () {
      if (sidebar && sidebar.classList.contains('is-open')) setMenu(false);
    });
  }
  window.addEventListener('resize', function () {
    if (!mobile.matches) setMenu(false);
  });

  /* ------------------- Replis réservés aux petits écrans ------------------ */

  // Sur ordinateur, la feuille de style ignore ces replis. Sans JavaScript, tout reste affiché.
  var cardFolds = {};

  function setFold(body, open) {
    var button = body.foldButton;
    body.classList.toggle('is-closed', !open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.textContent = open ? button.dataset.less : button.dataset.more;
  }

  function addFold(id, nodes, more, less, context) {
    var body = document.createElement('div');
    var button = document.createElement('button');
    body.className = 'fold-body';
    body.id = 'repli-' + id;
    button.type = 'button';
    button.className = 'fold-toggle';
    button.dataset.more = more;
    button.dataset.less = less;
    button.setAttribute('aria-controls', body.id);
    if (context) button.setAttribute('aria-describedby', context);
    nodes[0].parentNode.insertBefore(button, nodes[0]);
    nodes[0].parentNode.insertBefore(body, nodes[0]);
    nodes.forEach(function (node) { body.appendChild(node); });
    body.foldButton = button;
    button.addEventListener('click', function () {
      setFold(body, body.classList.contains('is-closed'));
    });
    setFold(body, false);
    return body;
  }

  Object.keys(TXT.cards).forEach(function (id) {
    var title = document.getElementById(id);
    if (!title) return;
    var nodes = [];
    var node = title.nextElementSibling;
    while (node && !/^H[23]$/.test(node.tagName)) {
      nodes.push(node);
      node = node.nextElementSibling;
    }
    if (!nodes.length) return;
    var summary = document.createElement('p');
    summary.className = 'fold-summary';
    summary.textContent = TXT.cards[id];
    title.parentNode.insertBefore(summary, nodes[0]);
    cardFolds[id] = addFold(id, nodes, TXT.foldMore, TXT.foldLess, id);
  });

  var contactForm = document.getElementById('contact-form');
  if (contactForm) addFold('formulaire', [contactForm], TXT.formOpen, TXT.formClose);

  function reveal(el) {
    var fold = el && (cardFolds[el.id] || el.closest('.fold-body'));
    if (fold) setFold(fold, true);
    var parent = el && el.parentElement;
    while (parent) {
      if (parent.tagName === 'DETAILS') parent.open = true;
      parent = parent.parentElement;
    }
    if (el && el.tagName === 'DETAILS') el.open = true;
  }

  function revealHash() {
    var el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (el) {
      reveal(el);
      el.scrollIntoView({ block: 'start' });
    }
  }
  window.addEventListener('hashchange', revealHash);
  // Un lien interne ouvre sa cible, même si l'adresse porte déjà cette ancre.
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    var target = link && document.getElementById(link.getAttribute('href').slice(1));
    if (target) reveal(target);
  });
  if (window.location.hash) revealHash();

  /* ------------------------ Sommaire : lien courant ----------------------- */

  function setActiveToc(id) {
    tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
    if (id && linkById[id]) linkById[id].classList.add('is-active');
  }

  // Initialisations non urgentes, repoussées quand le navigateur est inactif.
  var later = window.requestIdleCallback || function (fn) { return setTimeout(fn, 200); };

  if ('IntersectionObserver' in window) {
    later(function () {
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries
        .filter(function (en) { return en.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
      if (visible.length) setActiveToc(visible[0].target.id);
    }, { rootMargin: '-15% 0px -70% 0px' });

    Object.keys(linkById)
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean)
      .forEach(function (el) { observer.observe(el); });
    });
  }

  /* -------------------- Bouton « remonter » près du pied ------------------ */

  var toTop = document.getElementById('to-top');
  var footer = document.querySelector('.footer');
  var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 200); };
  if (toTop && footer && 'IntersectionObserver' in window) {
    idle(function () {
      new IntersectionObserver(function (entries) {
        toTop.classList.toggle('is-visible', entries[0].isIntersecting);
      }).observe(footer);
    });
  }

  /* ------------------------------- Recherche ------------------------------ */

  var form = document.getElementById('search-form');
  var input = document.getElementById('q');
  var status = document.getElementById('search-status');
  var article = document.getElementById('vue-article') || document;

  function normalize(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }

  // Titre de section le plus proche avant un élément donné (h2/h3 porteurs d'un id).
  function sectionOf(el) {
    var node = el;
    while (node && node !== article && node !== document.body) {
      var prev = node.previousElementSibling;
      while (prev) {
        if (/^H[23]$/.test(prev.tagName) && prev.id) {
          return { id: prev.id, title: prev.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim() };
        }
        var nested = prev.querySelector && prev.querySelector('h2[id], h3[id]');
        if (nested) {
          return { id: nested.id, title: nested.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim() };
        }
        prev = prev.previousElementSibling;
      }
      node = node.parentElement;
    }
    return null;
  }

  function flash(el) {
    el.classList.add('is-found');
    setTimeout(function () { el.classList.remove('is-found'); }, 1600);
  }

  var lastQuery = '';
  var lastIndex = 0;

  function runSearch(query) {
    var q = normalize(query).trim();
    if (!q || !status) return;

    var nodes = article.querySelectorAll('h2[id], h3[id], p, li, figcaption, td, th');
    var words = q.split(/\s+/).filter(Boolean);
    var matches = [];

    Array.prototype.forEach.call(nodes, function (node) {
      if (node.closest('.encart-unit, .encart-native, .infobox, .fold-summary')) return;
      var content = normalize(node.textContent);
      var hits = words.filter(function (w) { return content.indexOf(w) !== -1; }).length;
      // Garde l'élément le plus précis : on ignore un parent dont un enfant correspond déjà.
      if (hits === words.length && !matches.some(function (m) { return node.contains(m); })) {
        matches = matches.filter(function (m) { return !m.contains(node); });
        matches.push(node);
      }
    });
    lastIndex = (q === lastQuery && matches.length) ? (lastIndex + 1) % matches.length : 0;
    lastQuery = q;
    var found = matches[lastIndex] || null;

    if (found) {
      reveal(found);
      var heading = sectionOf(found);
      setActiveToc(heading ? heading.id : null);
      found.scrollIntoView({ behavior: 'smooth', block: 'center' });
      flash(found);
      status.textContent = Q_OPEN + query + Q_CLOSE + ' : ' + (lastIndex + 1) + TXT.of + matches.length + ' — ' +
        (heading ? heading.title : TXT.about) + (matches.length > 1 ? TXT.next : '');
      if (mobile.matches) setMenu(false);
    } else {
      status.textContent = TXT.none + query + Q_CLOSE;
    }
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      runSearch(input ? input.value : '');
    });
    var clearStatus = function () { if (status) status.textContent = ''; };
    form.addEventListener('focusout', function (e) {
      if (!form.contains(e.relatedTarget)) clearStatus();
    });
    form.addEventListener('input', clearStatus);
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') clearStatus();
    });
  }

  // Libellé du champ adapté à la largeur disponible.
  function fitPlaceholder() {
    if (input) input.placeholder = window.matchMedia('(max-width: 560px)').matches ? TXT.searchShort : TXT.searchLong;
  }
  later(fitPlaceholder);
  window.addEventListener('resize', fitPlaceholder);

  /* --------------------------- Formulaire de contact --------------------- */

  var contact = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');

  if (contact && formStatus) {
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = contact.elements;

      // Champ piège : un robot le remplit, un humain ne le voit pas.
      if (f.site && f.site.value !== '') return;

      var missing = [];
      if (!f.nom.value.trim()) missing.push(TXT.needName);
      if (!f.courriel.value.trim() || !f.courriel.checkValidity()) missing.push(TXT.needMail);
      if (f.message.value.trim().length < 10) missing.push(TXT.needMsg);

      if (missing.length) {
        formStatus.textContent = TXT.missing + missing.join(', ') + '.';
        if (!f.nom.value.trim()) f.nom.focus();
        else if (!f.courriel.checkValidity()) f.courriel.focus();
        else f.message.focus();
        return;
      }

      var submit = contact.querySelector('button[type="submit"]');
      var reset = contact.querySelector('button[type="reset"]');
      if (contact.getAttribute('aria-busy') === 'true') return;
      contact.setAttribute('aria-busy', 'true');
      submit.disabled = true;
      reset.disabled = true;
      formStatus.textContent = EN ? 'Sending…' : 'Envoi en cours…';
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, 20000);
      var payload = {
        name: f.nom.value.trim(),
        email: f.courriel.value.trim(),
        organisation: f.organisme.value.trim(),
        message: f.message.value.trim(),
        _subject: 'Portfolio — contact',
        _honey: f.site.value,
        _template: 'table'
      };
      fetch('https://formsubmit.co/ajax/mehdi.lafay@edu.umlp.fr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      }).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      }).then(function (data) {
        if (data.success !== true && data.success !== 'true') throw new Error('Provider rejected submission');
        var providerMessage = String(data.message || '');
        if (/activat|confirm.*email|verify/i.test(providerMessage)) {
          formStatus.textContent = EN ? 'The recipient address still needs activation. Please use the direct email link.' : 'L’adresse destinataire doit encore être activée. Utilisez le lien de courriel direct.';
          return;
        }
        contact.reset();
        formStatus.textContent = EN ? 'Your message has been accepted by the sending service. Thank you!' : 'Votre message a été pris en charge par le service d’envoi. Merci !';
      }).catch(function (error) {
        formStatus.textContent = error.name === 'AbortError'
          ? (EN ? 'No confirmation received. Your text is preserved; delivery is uncertain. You can contact Mehdi directly by email.' : 'Aucune confirmation reçue. Votre texte est conservé ; l’envoi reste incertain. Vous pouvez contacter Mehdi directement par courriel.')
          : (EN ? 'Sending failed. Your text is preserved. Please try again or use the direct email link.' : 'L’envoi a échoué. Votre texte est conservé. Réessayez ou utilisez le lien de courriel direct.');
      }).finally(function () {
        clearTimeout(timeout);
        contact.removeAttribute('aria-busy');
        submit.disabled = false;
        reset.disabled = false;
      });
    });

    contact.addEventListener('reset', function () {
      formStatus.textContent = '';

    });
  }
})();
