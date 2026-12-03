/* My Pictures — folder-based art gallery over data/gallery.json.
   Folder view → thumbnails → the shared K.viewer for the big image
   (prev/next + arrows, Esc closes the window, "← Folders" goes back).
   Right-click and drag are blocked on gallery images. */
(() => {
  'use strict';
  const K = (window.Knox = window.Knox || { render: {} });

  // Keep an image from being dragged out of the page (right-click is
  // handled once on the window root, below).
  function noDrag(img) {
    img.draggable = false;
    img.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  K.render.art = function (root, data) {
    const folders = (data && data.folders) || [];
    if (!folders.length) {
      root.append(K.el('p', 'empty-msg', 'No art folders yet — add some in data/gallery.json.'));
      return;
    }

    // Block right-click (the "save image" menu) on any gallery image.
    root.addEventListener('contextmenu', function (e) {
      if (e.target && e.target.tagName === 'IMG') e.preventDefault();
    });

    function showFolder(f) {
      root.replaceChildren();

      const back = K.el('button', 'viewer-btn gallery-back', '← Folders');
      back.type = 'button';
      back.addEventListener('click', showFolders);
      root.append(back);

      const imgs = (f.images || []).filter(function (i) { return i && i.src; });
      if (!imgs.length) {
        root.append(K.el('p', 'empty-msg',
          'Nothing in this folder yet — drop art in art-inbox/' + f.id + '/ and run scripts/process_art.mjs.'));
        return;
      }

      const grid = K.el('div', 'gallery-thumbs');
      imgs.forEach(function (it) {
        const src = (f.path || '') + it.src;
        const b = K.el('button', 'gallery-thumb');
        b.type = 'button';
        b.setAttribute('aria-label', 'Open ' + (it.title || 'artwork'));
        const img = document.createElement('img');
        img.alt = it.title || '';
        img.loading = 'lazy';
        img.addEventListener('error', function () {
          b.disabled = true;
          b.title = 'image not found yet';
        });
        noDrag(img);
        img.src = src;
        b.append(img);
        b.addEventListener('click', function () {
          root.replaceChildren(); // drop the folder view, keep this window's listeners
          const i = imgs.indexOf(it);
          // Shared viewer over this folder's pieces, with a back button.
          K.viewer(root, imgs, {
            image: 'src',
            alt: 'title',
            note: 'note',
            start: i,
            back: { label: '← Folders', fn: showFolders },
            rewrite: function (it) {
              return { src: (f.path || '') + it.src, title: it.title, note: it.note };
            }
          });
        });
        grid.append(b);
      });
      root.append(grid);
    }

    function showFolders() {
      root.replaceChildren();
      root.append(K.el('p', 'gallery-hint', 'Open a folder to see the art inside.'));
      const grid = K.el('div', 'gallery-folders');
      folders.forEach(function (f) {
        const n = ((f.images) || []).length;
        const btn = K.el('button', 'gallery-folder');
        btn.type = 'button';
        btn.append(
          K.el('span', 'gallery-folder-name', f.name || f.id),
          K.el('span', 'gallery-folder-count', n + (n === 1 ? ' piece' : ' pieces'))
        );
        btn.addEventListener('click', function () { showFolder(f); });
        grid.append(btn);
      });
      root.append(grid);
    }

    showFolders();
  };
})();
