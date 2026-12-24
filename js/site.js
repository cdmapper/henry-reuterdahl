/* Shared header, footer and helpers. Each page sets <body data-page="..."> */

/* PUBLIC SWITCH
   false = internal family copy: every page shows, including the private price history.
   true  = public site: internal pages are hidden from the menu and home page.
   Before uploading to henryreuterdahl.com: set this to true AND leave prices.html,
   data/sales.js and the catalogue spreadsheet out of the upload. */
window.PUBLIC_MODE = true;
window.INTERNAL_PAGES = ['prices'];
{
  // The menu, in four parts. [file, name, page key, one line about it, internal?]
  const MENU = [
    ['life.html', 'His life', 'life', 'From Malmö to Weehawken to Arlington. A full, sourced story.'],
    ['The work', [
      ['works.html', 'Famous works', 'works', 'The paintings and posters that made his name.'],
      ['catalogue.html', 'Catalogue raisonné', 'catalogue', 'Every known work, with where it is today.'],
      ['print.html', 'In print', 'print', "Covers, spreads and articles from Collier's, McClure's and more."],
      ['annapolis.html', 'Naval Academy', 'annapolis', 'The works his daughter gave to the museum in Annapolis.'],
    ]],
    ['circle.html', 'Ashcan & Armory', 'circle', 'The New York artists around him and the 1913 Armory Show.'],
    ['Research', [
      ['books.html', 'Books', 'books', 'Books he wrote and illustrated, and books about him.'],
      ['sources.html', 'Archives & sources', 'sources', 'Newspapers, museum records and archives we use.'],
      ['changelog.html', 'Change log', 'changelog', 'What we found and added, month by month.'],
      ['history.html', 'Site history', 'history', 'The first henryreuterdahl.com, kept as it was.'],
      ['prices.html', 'Price history', 'prices', 'Auction and sale records. Family and researchers only.', true],
    ]],
  ];
  window.MENU = MENU;
  const here = document.body.dataset.page;
  const anchor = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="16" cy="6" r="3"/><path d="M16 9v19M9 14h14M5 20c1 5 6 8 11 8s10-3 11-8"/></g></svg>';
  const visible = list => list.filter(i => !(i[4] && window.PUBLIC_MODE));
  const navHTML = MENU.map((m, n) => {
    if (typeof m[1] === 'string') return `<a class="nav-top" href="${m[0]}"${m[2] === here ? ' aria-current="page"' : ''}>${m[1]}</a>`;
    const items = visible(m[1]);
    const inside = items.some(i => i[2] === here);
    return `<div class="nav-grp"><button type="button" class="nav-btn${inside ? ' here' : ''}" aria-expanded="false" aria-controls="menu-${n}">${m[0]}</button>
      <div class="nav-menu" id="menu-${n}" hidden><p class="nav-name" aria-hidden="true">${m[0]}</p>${items.map(([h, t, k, d, internal]) =>
        `<a href="${h}"${k === here ? ' aria-current="page"' : ''}><b>${t}${internal ? ' <span class="tag">Internal</span>' : ''}</b><span>${d}</span></a>`).join('')}</div></div>`;
  }).join('');

  const header = document.createElement('header');
  header.className = 'top';
  header.innerHTML = `<div class="wrap"><a class="brand" href="index.html">${anchor}Henry Reuterdahl <small>Painter of the American Navy, 1870 to 1925</small></a>
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-nav">Menu</button>
    <nav class="nav" id="main-nav" aria-label="Main">${navHTML}</nav></div>`;
  document.body.prepend(header);

  // Drop-down parts on wide screens; one full list behind the Menu button on phones
  const phone = matchMedia('(max-width: 900px)');
  const btns = [...header.querySelectorAll('.nav-btn')];
  const toggle = header.querySelector('.nav-toggle');
  const shut = (except) => btns.forEach(b => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); if (!phone.matches) b.nextElementSibling.hidden = true; } });
  btns.forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    shut(b); b.setAttribute('aria-expanded', open); b.nextElementSibling.hidden = !open;
    if (open) {
      // Open under the button, then slide it back inside the window if it would run off either edge
      const m = b.nextElementSibling; m.style.left = '0px';
      const r = m.getBoundingClientRect(), pad = 12;
      let shift = 0;
      if (r.right > innerWidth - pad) shift = innerWidth - pad - r.right;
      if (r.left + shift < pad) shift = pad - r.left;
      m.style.left = shift + 'px';
      m.querySelector('a')?.focus();
    }
  }));
  const layout = () => {
    header.classList.toggle('phone', phone.matches);
    btns.forEach(b => { b.nextElementSibling.hidden = !phone.matches; b.setAttribute('aria-expanded', 'false'); b.tabIndex = phone.matches ? -1 : 0; b.toggleAttribute('aria-hidden', phone.matches); });
    toggle.setAttribute('aria-expanded', 'false'); header.classList.remove('open');
  };
  layout(); phone.addEventListener('change', layout);
  // Height of the sticky header, so sticky parts and jump links can sit below it
  const topH = () => document.documentElement.style.setProperty('--top-h', (phone.matches ? 0 : header.offsetHeight + 16) + 'px');
  topH(); addEventListener('resize', topH);
  toggle.addEventListener('click', () => {
    const open = !header.classList.contains('open');
    header.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  document.addEventListener('click', e => { if (!phone.matches && !e.target.closest('.nav-grp')) shut(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const b = btns.find(x => x.getAttribute('aria-expanded') === 'true');
    if (b) { shut(); b.focus(); }
    else if (header.classList.contains('open')) { toggle.click(); toggle.focus(); }
  });

  // Periods of his life, shared by the home page and the catalogue. Names follow the Life page.
  // [name, first year, last year, short label for narrow spaces]
  window.ERAS = [
    ['Stockholm', 1885, 1892],
    ['Chicago and New York', 1893, 1897],
    ['Spanish war', 1898, 1899, '1898'],
    ["Collier's and the Navy", 1900, 1906],
    ['Great White Fleet', 1907, 1909],
    ['Steel and the Armory Show', 1910, 1916],
    ['World War I', 1917, 1919],
    ['Last years', 1920, 1925],
  ];
  // First year in a catalogue date ("c. 1907-1911" gives 1907, "190[6?]" gives 1906). null = undated.
  window.yearOf = d => { const m = String(d || '').match(/\b(1[89]\d)\[?(\d)/); return m ? +(m[1] + m[2]) : null; };
  // Internal pages carry a banner, and send visitors home on the public site
  if (window.INTERNAL_PAGES.includes(here)) {
    if (window.PUBLIC_MODE) location.replace('index.html');
    const b = document.createElement('div');
    b.className = 'internal-note';
    b.innerHTML = '<b>Internal page.</b> For the family and researchers only. Do not show this page when presenting the site publicly, and do not upload it to the public website.';
    header.after(b);
  }

  const footer = document.createElement('footer');
  footer.className = 'foot band';
  footer.innerHTML = `<div class="wrap">
    <div><span class="mast">Henry Reuterdahl</span><br>Malmö 1870, Washington 1925<br>A tribute kept by his family.</div>
    <div><a href="changelog.html">Change log</a><br><a href="sources.html">Archives & sources</a><br><a href="history.html">The first website</a></div>
    <div>Have a work, letter or clipping by Henry Reuterdahl?<br>We would love to add it to the catalogue.</div>
    <p class="copy">© ${new Date().getFullYear() > 2026 ? '2026 to ' + new Date().getFullYear() : '2026'} henryreuterdahl.com. The text, research and design of this site may not be copied or reused without permission. Henry Reuterdahl's own artworks are in the public domain.</p>
  </div>`;
  document.body.append(footer);

  // Credit line for the painting behind each page head (all public domain, Wikimedia Commons)
  const credits = {
    life: 'Great White Fleet at Sea, Dec. 1907', works: 'Naval Engagement', print: 'The Atlantic Fleet in the Harbor of Rio de Janeiro',
    circle: 'Blast Furnaces, Toledo Museum of Art', annapolis: 'Keeping the Blockade off Havana, 1898',
    catalogue: 'Destruction of the Spanish Fleet off Santiago, 1898', prices: 'U.S. Navy / Help Your Country!, 1917',
    books: 'Forecastle of the Constitution', sources: 'Södra Stadshuset, Stockholm, 1888', changelog: 'Strange Ships',
    history: 'The Fleet Passing Through Magellan Straits',
  };
  const ph = document.querySelector('.pagehead');
  if (ph && credits[here]) ph.dataset.credit = 'Behind: Henry Reuterdahl, ' + credits[here];

  // A work's museum number for captions. Leaves out research notes such as "Not found" or "Not captured".
  window.museumNo = w => {
    if (w.museum_no) return 'museum no. ' + w.museum_no;
    const a = String(w.accession || '').trim();
    return /^(not found|not captured|none|ssm number cut)/i.test(a) ? '' : a.replace(/^Museum no\. /, 'museum no. ');
  };

  // Escape text before it goes into HTML strings
  window.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Image or placeholder. Local images live in /images. Missing files fall back to a placeholder.
  window.pic = (src, alt, label) => {
    const ph = `<div class="placeholder"><svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="12" width="52" height="40" rx="2"/><path d="M6 44l14-12 10 8 10-12 18 16"/><circle cx="22" cy="24" r="4"/></g></svg>${esc(label || 'Image to come')}</div>`;
    if (!src) return ph;
    return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.outerHTML=this.dataset.ph" data-ph="${esc(ph)}">`;
  };

  // Label table cells for the stacked phone layout
  window.labelCells = () => {
    for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
      let i = 0, p = c;
      while ((p = p.previousElementSibling)) i += p.colSpan;
      c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '';
    }
  };
}
