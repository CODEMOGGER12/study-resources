(() => {
  'use strict';

  const SUBJECTS = {
    math: {
      name: 'Math',
      description: 'Practice sets, formula sheets and worked examples.',
    },
    english: {
      name: 'English',
      description: 'Texts, essay guides and notes for reading and writing.',
    },
    'individuals-societies': {
      name: 'Individuals & Societies',
      description: 'Timelines, case studies and source work for history, geography and economics.',
    },
  };

  // group = which filter the type belongs to, icon = which badge it gets
  const TYPES = [
    { exts: ['pdf'], label: 'PDF', group: 'pdf', icon: 'pdf' },
    { exts: ['doc', 'docx', 'odt', 'rtf', 'pages'], label: 'Word document', group: 'docs', icon: 'doc' },
    { exts: ['txt'], label: 'Text file', group: 'docs', icon: 'text' },
    { exts: ['md'], label: 'Markdown file', group: 'docs', icon: 'text' },
    { exts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'heic'], label: 'image', group: 'images', icon: 'image' },
    { exts: ['csv', 'xls', 'xlsx', 'numbers', 'ods'], label: 'Spreadsheet', group: 'other', icon: 'sheet' },
    { exts: ['zip', 'rar', '7z'], label: 'ZIP folder', group: 'other', icon: 'archive' },
  ];

  const FILTER_NAMES = { pdf: 'PDFs', docs: 'docs', images: 'images', other: 'other files' };

  const $ = (id) => document.getElementById(id);
  const search = $('search');
  const list = $('file-list');
  const filters = [...document.querySelectorAll('input[name="type"]')];
  const navLinks = [...document.querySelectorAll('.nav__link')];
  const resources = window.RESOURCES || {};

  let subject = 'math';

  // ---------- helpers ----------

  function typeOf(ext) {
    const type = TYPES.find((t) => t.exts.includes(ext));
    if (!type) return { label: ext ? `${ext.toUpperCase()} file` : 'File', group: 'other', icon: 'other' };
    if (type.icon === 'image') return { ...type, label: `${ext === 'jpeg' ? 'JPG' : ext.toUpperCase()} image` };
    return type;
  }

  // \u00a0 is a non-breaking space, so "45 KB" never splits across two lines.
  function formatSize(bytes) {
    if (bytes < 1000) return `${bytes}\u00a0bytes`;
    if (bytes < 999500) return `${Math.round(bytes / 1000)}\u00a0KB`;
    return `${(bytes / 1e6).toFixed(1)}\u00a0MB`;
  }

  // Ignore case and accents when searching.
  const simplify = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function element(tag, className, ...children) {
    const node = document.createElement(tag);
    node.className = className;
    node.append(...children);
    return node;
  }

  // ---------- rendering ----------

  function fileRow(file) {
    const type = typeOf(file.ext);
    const size = formatSize(file.size);

    const badge = element('span', `badge badge--${type.icon}`, icon(type.icon));
    const text = element(
      'div',
      'file__text',
      element('span', 'file__name', file.name),
      element('span', 'file__meta', `${type.label}, ${size}`),
    );

    const link = element('a', 'button button--download', icon('download'), element('span', '', 'Download'));
    link.href = file.url;
    link.download = file.file;
    link.setAttribute('aria-label', `Download ${file.name} (${type.label}, ${size})`);

    return element('li', 'file', badge, text, link);
  }

  function renderFiles() {
    const all = resources[subject] || [];
    const filter = filters.find((input) => input.checked).value;
    const query = search.value.trim();
    const words = simplify(query).split(/\s+/).filter(Boolean);

    const matches = all.filter((file) => {
      const type = typeOf(file.ext);
      if (filter !== 'all' && type.group !== filter) return false;
      const haystack = simplify(`${file.name} ${file.ext} ${type.label}`);
      return words.every((word) => haystack.includes(word));
    });

    list.replaceChildren(...matches.map(fileRow));
    list.hidden = matches.length === 0;
    $('empty').hidden = matches.length > 0;

    const total = `${all.length} ${all.length === 1 ? 'file' : 'files'}`;
    $('count').textContent = matches.length === all.length ? total : `${matches.length} of ${total}`;

    if (matches.length === 0) renderEmpty(all.length, filter, query);
  }

  function renderEmpty(total, filter, query) {
    const { name } = SUBJECTS[subject];
    const kind = filter === 'all' ? 'files' : FILTER_NAMES[filter];

    if (total === 0) {
      $('empty-title').textContent = `No ${name} files yet`;
      $('empty-text').textContent = 'Files will show up here as soon as they are added.';
    } else if (query) {
      $('empty-title').textContent = `No ${kind} match “${query}”`;
      $('empty-text').textContent = 'Check the spelling, or try a shorter word.';
    } else {
      $('empty-title').textContent = `No ${kind} in ${name} yet`;
      $('empty-text').textContent = 'There are other types of files in this subject.';
    }
    $('reset').hidden = total === 0;
  }

  function resetControls() {
    search.value = '';
    filters[0].checked = true;
  }

  function showSubject(id) {
    subject = id;
    const { name, description } = SUBJECTS[id];

    document.body.dataset.subject = id;
    document.title = `${name} | Study Resources`;
    $('subject-title').textContent = name;
    $('subject-description').textContent = description;
    $('search-label').textContent = `Search files in ${name}`;

    for (const link of navLinks) {
      if (link.dataset.subject === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }

    resetControls();
    renderFiles();
    window.scrollTo(0, 0);
  }

  // ---------- downloads when the site is opened from disk ----------
  // On file:// pages Chrome, Edge and Brave ignore the download attribute and
  // open the file instead. There we load a script copy of the file (made by
  // scripts/build-manifest.mjs) and save that. Hosted pages use the plain link.

  window.receiveOfflineFile = (url, base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const file = Object.values(resources).flat().find((item) => item.url === url);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    link.download = file ? file.file : decodeURIComponent(url.split('/').pop());
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  };

  if (location.protocol === 'file:') {
    list.addEventListener('click', (event) => {
      const link = event.target.closest('a[download]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      const script = document.createElement('script');
      script.src = `${link.getAttribute('href').replace(/^resources\//, 'offline/')}.js`;
      script.onload = () => script.remove();
      script.onerror = () => {
        script.remove();
        location.href = link.href; // no copy available, so open the file itself
      };
      document.head.append(script);
    });
  }

  // ---------- events ----------

  search.addEventListener('input', renderFiles);
  for (const input of filters) input.addEventListener('change', renderFiles);

  $('reset').addEventListener('click', () => {
    resetControls();
    renderFiles();
    search.focus();
  });

  document.querySelector('.skip-link').addEventListener('click', (event) => {
    event.preventDefault(); // keep the subject in the address bar
    $('files').focus();
  });

  const subjectFromHash = () => {
    const id = location.hash.slice(1);
    return Object.hasOwn(SUBJECTS, id) ? id : 'math';
  };

  window.addEventListener('hashchange', () => showSubject(subjectFromHash()));
  showSubject(subjectFromHash());
})();
