/* Weblinks window — from data/find-me.json:
   a site email, featured links (featured: true) up top, then the rest.
   No home address or phone number, per the security rules. */
(() => {
  'use strict';
  const K = (window.Knox = window.Knox || { render: {} });
  K.render.findme = function (root, data) {
    data = data || {};
    if (data.email) {
      const row = K.el('div', 'link-row');
      row.append(K.link(data.email, 'mailto:' + data.email));
      root.append(row);
    }

    const all = (data.links || []).filter(function (l) {
      return l && l.url;
    });
    const featured = all.filter(function (l) { return l.featured; });
    const rest = all.filter(function (l) { return !l.featured; });

    function grid(links, cls) {
      const g = K.el('div', cls);
      links.forEach(function (l) {
        g.append(K.link(l.label || l.url, l.url));
      });
      return g;
    }

    if (featured.length) root.append(grid(featured, 'link-grid link-grid--featured'));
    if (rest.length) root.append(grid(rest, 'link-grid'));

    if (!data.email && !all.length) {
      root.append(K.el('p', 'empty-msg', 'No contact links yet — add some in data/find-me.json.'));
    }
  };
})();
