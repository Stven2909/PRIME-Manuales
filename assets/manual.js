/* ==========================================================================
   PRIME Producciones — Script Compartido para Manuales Operativos (v2.1)
   Funciones: Barra de progreso, Índice flotante (TOC), Lightbox en imágenes,
   Acordeones FAQ, Checklists interactivos y botón Volver Arriba.
   ========================================================================== */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    initReadingProgress();
    initTableOfContents();
    initFaqAccordions();
    initImageLightbox();
    initChecklists();
    initBackToTop();
    initPrintExpandAll();
  });

  function initReadingProgress() {
    var bar = document.createElement('div');
    bar.className = 'reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    function updateProgress() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = pct + '%';
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  function slugify(text, idx) {
    var base = text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return (base || 'seccion') + '-' + idx;
  }

  function initTableOfContents() {
    var main = document.querySelector('main.article-content');
    if (!main) return;

    var headings = Array.prototype.slice.call(main.querySelectorAll('h2'));
    if (headings.length < 2) return;

    // Wrap main inside .manual-layout with sticky TOC aside
    var layout = document.createElement('div');
    layout.className = 'manual-layout';
    main.parentNode.insertBefore(layout, main);
    layout.appendChild(main);

    var aside = document.createElement('aside');
    aside.className = 'manual-toc';
    aside.setAttribute('aria-label', 'Contenido del manual');

    var title = document.createElement('div');
    title.className = 'toc-title';
    title.innerHTML = '<span>📑</span><span>En este manual</span>';
    aside.appendChild(title);

    var list = document.createElement('ul');
    list.className = 'toc-list';

    var links = [];
    headings.forEach(function (h2, i) {
      if (!h2.id) {
        h2.id = slugify(h2.textContent.trim(), i + 1);
      }
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'toc-link';
      a.href = '#' + h2.id;
      a.textContent = h2.textContent.trim();
      li.appendChild(a);
      list.appendChild(li);
      links.push({ id: h2.id, el: h2, link: a });
    });

    aside.appendChild(list);
    layout.appendChild(aside);

    function setActiveLink() {
      var scrollPos = window.scrollY + 130;
      var current = links[0];
      for (var i = 0; i < links.length; i++) {
        if (links[i].el.offsetTop <= scrollPos) {
          current = links[i];
        }
      }
      links.forEach(function (item) {
        item.link.classList.toggle('active', item === current);
      });
    }

    window.addEventListener('scroll', setActiveLink, { passive: true });
    setActiveLink();
  }

  function initFaqAccordions() {
    var items = document.querySelectorAll('.faq-item');
    items.forEach(function (item, idx) {
      var heading = item.querySelector('h4, h3');
      if (!heading) return;

      var details = document.createElement('details');
      details.className = 'faq-accordion';
      if (idx === 0) details.setAttribute('open', '');

      var summary = document.createElement('summary');
      summary.textContent = heading.textContent.trim();

      var body = document.createElement('div');
      body.className = 'faq-accordion-body';

      Array.prototype.slice.call(item.children).forEach(function (child) {
        if (child !== heading) {
          body.appendChild(child);
        }
      });

      details.appendChild(summary);
      details.appendChild(body);
      item.parentNode.replaceChild(details, item);
    });
  }

  function initImageLightbox() {
    var imgs = document.querySelectorAll('main.article-content img');
    if (!imgs.length) return;

    var overlay = document.createElement('div');
    overlay.className = 'img-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML =
      '<button type="button" class="img-lightbox-close" aria-label="Cerrar imagen">&times;</button>' +
      '<div class="img-lightbox-content">' +
        '<img src="" alt="">' +
        '<div class="img-lightbox-caption"></div>' +
      '</div>';
    document.body.appendChild(overlay);

    var modalImg = overlay.querySelector('img');
    var modalCap = overlay.querySelector('.img-lightbox-caption');
    var closeBtn = overlay.querySelector('.img-lightbox-close');

    function closeModal() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    imgs.forEach(function (img) {
      img.classList.add('zoomable-img');
      img.title = img.title || 'Clic para ampliar imagen';
      img.addEventListener('click', function () {
        modalImg.src = img.src;
        modalImg.alt = img.alt || '';
        modalCap.textContent = img.alt || '';
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target === closeBtn) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        closeModal();
      }
    });
  }

  function initChecklists() {
    var boxes = document.querySelectorAll('.checklist-box');
    boxes.forEach(function (box) {
      var checkboxes = box.querySelectorAll('input[type="checkbox"]');
      var counter = box.querySelector('.checklist-counter');

      function updateState() {
        var total = checkboxes.length;
        var done = 0;
        checkboxes.forEach(function (cb) {
          var row = cb.closest('.checklist-item');
          if (cb.checked) {
            done++;
            if (row) row.classList.add('checked');
          } else {
            if (row) row.classList.remove('checked');
          }
        });
        if (counter) {
          counter.textContent = done + ' / ' + total + ' verificados';
          counter.classList.toggle('complete', total > 0 && done === total);
        }
      }

      checkboxes.forEach(function (cb) {
        cb.addEventListener('change', updateState);
      });
      updateState();
    });
  }

  function initBackToTop() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Volver arriba');
    btn.title = 'Volver arriba';
    btn.textContent = '↑';
    document.body.appendChild(btn);

    window.addEventListener(
      'scroll',
      function () {
        btn.classList.toggle('visible', window.scrollY > 380);
      },
      { passive: true }
    );

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function initPrintExpandAll() {
    window.addEventListener('beforeprint', function () {
      document.querySelectorAll('details.faq-accordion').forEach(function (d) {
        d.setAttribute('open', '');
      });
    });
  }
})();
