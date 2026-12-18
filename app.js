/* Woori Consulting site script. DATA (ui strings, services, FAQ) is injected by build.py as window.SITE.
   Boards load from data/boards-ko.json and data/boards-en.json. */
const SITE = window.SITE;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const langOf = el => (el.closest('[data-page]')?.dataset.page || '').startsWith('en-') ? 'en' : 'ko';
const pre = l => l === 'en' ? 'en-' : '';
const T = (l, k) => SITE.ui[l][k] ?? k;

const ICON = {
  consulting: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
  corporate: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
  visa: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
  export: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  recruit: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.8.8 3 2.6 3.5 5.4"/>',
  realestate: '<path d="M4 21V10l8-6 8 6v11zM10 21v-5h4v5"/>',
  labor: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'
};

/* ---------- services grid ---------- */
$$('[data-bento]').forEach(el => {
  const l = langOf(el), p = pre(l);
  const ord = ['consulting', 'corporate', 'visa', 'realestate', 'labor', 'recruit', 'export'];
  const list = ord.map(k => SITE.svc[l].find(s => s.k === k)).filter(Boolean);
  el.innerHTML = list.map(s =>
    `<a class="svc" href="#${p}svc-${s.k}"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[s.k]}</svg></span><h3>${s.t}</h3><p>${s.l}</p><span class="more">Learn More →</span></a>`).join('');
});

/* ---------- permit steps ---------- */
$$('[data-steps]').forEach(ol => {
  ol.innerHTML = ol.dataset.steps.split(';').map(x => { const [c, k, n] = x.split('|');
    return `<li><span><span class="code">${c}</span> ${k ? `<span class="ko">( ${k} )</span>` : ''}${n ? `<span class="note">${n}</span>` : ''}</span></li>`; }).join('');
});

/* ---------- contact lines ---------- */
$$('.contact-line').forEach(el => {
  const l = langOf(el), m = el.dataset.mail, role = el.dataset.role;
  el.innerHTML = `<b>${T(l, 'pic')}</b><span class="mono">${m}</span><button class="copy" type="button" aria-label="${T(l, 'copy')}" title="${T(l, 'copy')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg></button><a class="btn pri sm" href="#${pre(l)}contact">${T(l, 'onlineInquiry')} →</a>`;
  const fit = () => { const b = $('.btn', el), f = el.firstElementChild; if (!b || !f || !f.offsetWidth) return; el.classList.toggle('wrapped', b.offsetTop > f.offsetTop + 4); };
  new ResizeObserver(fit).observe(el);
  $('.copy', el).onclick = e => { const b = e.currentTarget;
    navigator.clipboard.writeText(m).then(() => { const b0 = b.innerHTML; b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>'; setTimeout(() => { b.innerHTML = b0; }, 1500); }, () => { const r = document.createRange(); r.selectNodeContents($('.mono', el)); getSelection().removeAllRanges(); getSelection().addRange(r); }); };
});

/* ---------- service sub-nav ---------- */
$$('.subnav').forEach(n => {
  const me = n.closest('[data-page]').dataset.page, l = langOf(n), p = pre(l);
  n.innerHTML = '<div class="wrap">' + SITE.sub[l].map(([h, t]) => `<a href="#${p}${h}" class="${p + h === me ? 'on' : ''}">${t}</a>`).join('') + '</div>';
});

/* ---------- FAQ ---------- */
$$('[data-faq]').forEach(box => {
  const l = langOf(box), page = box.closest('[data-page]');
  const list = $('.faq-list', page), input = $('.faq-search', page), empty = $('.faq-empty', page);
  list.innerHTML = Object.entries(SITE.faq[l]).map(([c, qs]) => `<div data-cat="${c}"><div class="faq-cat">${SITE.cat[l][c]}</div>${qs.map(([q, a]) => `<details class="q"><summary>${q}</summary><div class="a">${a}</div></details>`).join('')}</div>`).join('');
  box.cat = 'all';
  box.filter = () => { const q = input.value.trim().toLowerCase(); let any = false;
    $$('[data-cat]', list).forEach(g => { let vis = 0; const catOk = box.cat === 'all' || g.dataset.cat === box.cat;
      $$('details', g).forEach(d => { const ok = catOk && (!q || d.textContent.toLowerCase().includes(q)); d.hidden = !ok; if (ok) vis++; if (q && ok) d.open = true; });
      g.hidden = !vis; if (vis) any = true; });
    empty.hidden = any; };
  input.addEventListener('input', box.filter);
});
function setFaqCat(page, c) { const box = $('[data-faq]', page); box.cat = c; $$('[data-tabs="faq"] button', page).forEach(x => x.setAttribute('aria-selected', x.dataset.t === c)); box.filter(); }

/* ---------- tabs (scoped to their page) ---------- */
$$('[data-tabs]').forEach(tl => {
  const grp = tl.dataset.tabs, page = tl.closest('[data-page]');
  tl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    $$('button', tl).forEach(x => x.setAttribute('aria-selected', x === b));
    if (grp === 'faq') { setFaqCat(page, b.dataset.t); return; }
    $$(`[data-pane="${grp}"]`, page).forEach(p => p.hidden = p.dataset.id !== b.dataset.t); });
});

/* 히어로의 현재 위치(크럼)를 히어로 맨 위로 분리 */
$$('.phead').forEach(h => { const c = $('.crumb', h), w = $('.wrap', h); if (c && w) w.prepend(c); });
$$('section.page[data-page*="svc-"]').forEach(pg => {
  const box = $('.phead .wrap > div:not(.crumb)', pg); if (!box) return;
  const links = $$('a.btn[href$="faq"], a.btn[href$="promo"]', pg).sort((a, b) => /faq$/.test(b.getAttribute('href')) - /faq$/.test(a.getAttribute('href')));
  if (!links.length) return;
  const row = document.createElement('div'); row.className = 'phead-links';
  links.forEach(a => { const blk = a.parentElement; row.append(a); if (blk.classList.contains('block') && !blk.children.length && !blk.textContent.trim()) blk.remove(); });
  box.append(row);
});
$$('[data-faqcat]').forEach(a => a.addEventListener('click', () => setTimeout(() => setFaqCat($(`[data-page="${pre(langOf(a))}faq"]`), a.dataset.faqcat), 0)));
$$('[data-topic]').forEach(a => a.addEventListener('click', () => setTimeout(() => { const s = $(`[data-page="${pre(langOf(a))}contact"] select`); if (s) s.value = a.dataset.topic; }, 0)));

/* ---------- forms ---------- */
$$('form.form').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const show = c => $$('.notice-box', f).forEach(n => n.hidden = !n.classList.contains(c));
  if (!/(^|\.)woori-consulting\.com$/.test(location.hostname)) return show('fm-demo');
  const v = id => ($('[id$="' + id + '"]', f) || {}).value || '';
  const btn = $('button[type=submit]', f); btn.disabled = true;
  fetch('contact.php', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: v('f-name'), tel: v('f-tel'), email: v('f-mail'), topic: v('f-topic'), msg: v('f-msg'), web: v('f-web'), lang: langOf(f) }) })
    .then(r => r.ok ? r.json() : Promise.reject()).then(j => { if (!j.ok) throw 0; f.reset(); show('fm-ok'); })
    .catch(() => show('fm-err')).finally(() => { btn.disabled = false; });
}));

/* ---------- boards ---------- */
const BOARDS = { ko: null, en: null };
const boardLoad = l => BOARDS[l] ? Promise.resolve(BOARDS[l]) : fetch(`data/b-${l}.json`).then(r => r.json()).then(j => (BOARDS[l] = j));
/* board images live in a few JSON packs (an Artifact version holds at most 511 files) */
const getJSON = u => fetch(u).then(r => r.json());
let THUMBS = null; const PACKS = {};
const thumbsLoad = () => THUMBS || (THUMBS = getJSON('data/thumbs.json'));
const packLoad = i => PACKS[i] || (PACKS[i] = getJSON(`data/p-${i}.json`));
function fillThumbs(el) { thumbsLoad().then(m => $$('img[data-thumb]', el).forEach(i => { if (m[i.dataset.thumb]) i.src = m[i.dataset.thumb]; })); }
function fillImgs(el, idx) {
  const need = {};
  $$('img[data-src]', el).forEach(i => { const k = idx[i.dataset.src]; if (k != null) (need[k] = need[k] || []).push(i); });
  Object.entries(need).forEach(([k, imgs]) => packLoad(k).then(m => imgs.forEach(i => { if (m[i.dataset.src]) i.src = m[i.dataset.src]; })));
}
const postHref = (l, b, uid) => `#${pre(l)}p-${b}-${uid}`;
const fmtDate = d => (d || '').replace(/-/g, '.');

/* 영상/썸네일 보정: '게시판키-uid' */
const YT = {
  'story-259': [['HRD', 'ILYY33RBIyI'], ['ACCOUNTING', 'MD6E_OSLgF4'], ['COMPANY', '66g3f6hudUg'], ['KITAS', 'Al3BknRhkAw'], ['KITAS Lapangan', 'nY8gIe6p6Zs'], ['S.I.D', 'VTFW3myiXwM'], ['Trading', '0StBrGzZLCo'], ['Uri Tour', '3U5gZGg6ES0']],
  'story-145': [['보실까요', '89YcpjCQDW4']],
  'story-143': [['망기스', 'xFy6XywZFbI', 1]],
};
const THUMB_FIX = { 'story-259': 'img/story-259.jpg', 'story-37': 'img/story-37.jpg', 'property-42': 'img/property-42.jpg' };
const ytId = u => { const m = String(u).match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? m[1] : u; };
const ytList = (b, uid) => { const v = YT[`${b}-${uid}`]; return !v ? [] : (Array.isArray(v) ? v : [['', v]]).map(([t, u, s]) => [t, ytId(u), s]); };
const thumbFix = (b, uid) => THUMB_FIX[`${b}-${uid}`] || (ytList(b, uid)[0] ? `https://i.ytimg.com/vi/${ytList(b, uid)[0][1]}/hqdefault.jpg` : '');
function placeVideos(box, b, uid) {
  const vids = ytList(b, uid); if (!vids.length) return;
  const body = $('.post-body', box), nodes = [], w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) nodes.push(n);
  let from = 0;
  vids.forEach(([key, id, skip]) => {
    const fig = document.createElement('figure'); fig.className = 'yt';
    fig.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}" title="${esc(key || 'YouTube')}" allowfullscreen loading="lazy"></iframe>`;
    const k = key.toLowerCase(); let hit = -1;
    if (k) for (let i = from; i < nodes.length; i++) if (nodes[i].nodeValue.toLowerCase().includes(k)) { hit = i; break; }
    if (hit < 0) { body.append(fig); return; }
    from = hit + 1;
    let blk = nodes[hit].parentElement;
    while (blk !== body && !/^(P|DIV|LI|H[1-6])$/.test(blk.tagName)) blk = blk.parentElement;
    let ref = blk !== body && (skip || blk.textContent.trim().length < key.length + 40) ? blk : nodes[hit];
    for (let i = 0; i < (skip || 0); i++) { let s = ref.nextSibling; while (s && !(s.nodeType === 1 && (s.matches('img,picture') || s.querySelector('img')))) s = s.nextSibling; if (!s) break; ref = s; }
    ref.after(fig);
    for (let s = fig.nextSibling; s; s = fig.nextSibling) {
      if (s.nodeType === 3) { if (s.nodeValue.trim()) break; s.remove(); continue; }
      if (s.nodeType !== 1 || s.matches('img,iframe,video,figure,picture,a,table,ul,ol') || s.querySelector('img,iframe,video,figure,picture') || s.textContent.trim()) break;
      s.remove();
    }
  });
}

function renderBoard(el) {
  const l = langOf(el), key = el.dataset.board, mode = el.dataset.mode || 'list', per = +(el.dataset.per || 10), limit = +(el.dataset.limit || 0);
  boardLoad(l).then(B => {
    const all = B[key] || [];
    const st = el.state || (el.state = { q: '', page: 1, cat: '' });
    const bsNow = () => (el.clientWidth && el.clientWidth < 620) ? 5 : 10;
    const draw = () => {
      const q = st.q.toLowerCase();
      let rows = all.filter(r => (!q || (r.title + ' ' + (r.text || '') + ' ' + (r.fields || []).map(f => f[1]).join(' ')).toLowerCase().includes(q)) && (!st.cat || (r.cat || '') === st.cat));
      if (limit) rows = rows.slice(0, limit);
      const pages = Math.max(1, Math.ceil(rows.length / per)); st.page = Math.min(st.page, pages);
      const show = limit ? rows : rows.slice((st.page - 1) * per, st.page * per);
      const n0 = all.length, hc = all.some(r => r.cat);
      let body = '';
      if (mode === 'cards') body = `<div class="cards">${show.map(r => `<a class="card" href="${postHref(l, key, r.uid)}">${r.thumb ? `<img data-thumb="${r.thumb}" alt="">` : thumbFix(key, r.uid) ? `<img src="${thumbFix(key, r.uid)}" alt="">` : '<span class="noimg"></span>'}<div><time>${fmtDate(r.date)}</time><h4>${r.cat ? `<span class="badge">${esc(r.cat)}</span> ` : ''}${esc(r.title)}</h4></div></a>`).join('')}</div>`;
      else if (mode === 'promo') body = `<div class="tbl"><table class="ptable"><thead><tr><th>${T(l, 'no')}</th><th>${T(l, 'country')}</th><th>${T(l, 'city')}</th><th>${T(l, 'field')}</th><th>${T(l, 'company')}</th><th>${T(l, 'inquiry')}</th></tr></thead><tbody>${show.map((r, i) => { const f = k => (r.fields.find(x => x[0].startsWith(k)) || [, ''])[1];
          const n = r.notice ? `<span class="badge">${T(l, 'noticeBadge')}</span>` : r.no;
          return `<tr><td class="num">${n}</td><td>${esc(f(SITE.promoKeys[l][0]))}</td><td>${esc(f(SITE.promoKeys[l][1]))}</td><td>${esc(f(SITE.promoKeys[l][2]))}</td><td><a href="${postHref(l, key, r.uid)}">${esc(r.title)}</a></td><td>${esc(f(SITE.promoKeys[l][3]))}</td></tr>`; }).join('')}</tbody></table></div>`;
      else body = `<div class="tbl"><table class="ptable tlist"><thead><tr><th class="c-no">${T(l, 'no')}</th>${hc ? `<th class="c-cat">${l === 'en' ? 'Category' : '분류'}</th>` : ''}<th>${l === 'en' ? 'Title' : '제목'}</th><th class="c-date">${T(l, 'date')}</th></tr></thead><tbody>${show.map(r => `<tr><td class="num">${r.notice ? `<span class="badge">${T(l, 'noticeBadge')}</span>` : (r.no ?? '')}</td>${hc ? `<td>${r.cat ? `<span class="badge">${esc(r.cat)}</span>` : ''}</td>` : ''}<td><a href="${postHref(l, key, r.uid)}">${esc(r.title)}</a></td><td class="num">${fmtDate(r.date)}</td></tr>`).join('')}</tbody></table></div>`;
      const cats = [...new Set(all.map(r => r.cat).filter(Boolean))];
      const tools = limit ? '' : `<div class="btools"><span class="small">${T(l, 'total')} ${rows.length}</span>${cats.length ? `<div class="chips">${['', ...cats].map(c => `<button type="button" class="chip${st.cat === c ? ' on' : ''}" data-cat="${esc(c)}">${c ? esc(c) : T(l, 'all')}</button>`).join('')}</div>` : ''}<input class="bsearch" type="search" value="${esc(st.q)}" placeholder="${T(l, 'searchPh')}" aria-label="${T(l, 'searchPh')}"></div>`;
      const bs = bsNow(), blk = Math.floor((st.page - 1) / bs) * bs + 1, end = Math.min(blk + bs - 1, pages), en = l === 'en';
      const pb = (p, g, lb, off) => `<button type="button" data-p="${p}"${off ? ' disabled' : ''} aria-label="${lb}">${g}</button>`;
      const nums = Array.from({ length: end - blk + 1 }, (_, i) => blk + i).map(p => `<button type="button" data-p="${p}"${p === st.page ? ' aria-current="page"' : ''}>${p}</button>`).join('');
      const pager = limit ? '' : `<nav class="pager">${pb(1, '«', en ? 'First page' : '처음 페이지', st.page === 1)}${pb(st.page - 1, '‹', en ? 'Previous page' : '이전 페이지', st.page === 1)}${nums}${pb(st.page + 1, '›', en ? 'Next page' : '다음 페이지', st.page === pages)}${pb(pages, '»', en ? 'Last page' : '마지막 페이지', st.page === pages)}</nav>`;
      const html = tools + (rows.length ? body : `<p class="small">${T(l, 'noResults')}</p>`) + pager;
      const old = $('.bsearch', el);
      if (old && document.activeElement === old) {
        const t = document.createElement('div'); t.innerHTML = html;
        const bt = $('.btools', el), nt = $('.btools', t);
        $$(':scope > :not(.bsearch)', bt).forEach(n => n.remove());
        [...nt.children].filter(n => !n.classList.contains('bsearch')).reverse().forEach(n => bt.prepend(n));
        while (bt.nextSibling) bt.nextSibling.remove();
        while (nt.nextSibling) el.append(nt.nextSibling);
      } else el.innerHTML = html;
      fillThumbs(el);
      const inp = $('.bsearch', el);
      if (inp) inp.oninput = () => { st.q = inp.value; st.page = 1; draw(); };
      $$('[data-p]', el).forEach(b => b.onclick = () => { st.page = +b.dataset.p; draw(); el.scrollIntoView({ block: 'start' }); });
      $$('.chips [data-cat]', el).forEach(b => b.onclick = () => { st.cat = b.dataset.cat; st.page = 1; draw(); });
    };
    draw();
    let lastBs = bsNow();
    addEventListener('resize', () => { if (!el.clientWidth) return; const b = bsNow(); if (b !== lastBs) { lastBs = b; draw(); } });
  }).catch(() => { el.innerHTML = `<p class="small">${T(l, 'loadFail')}</p>`; });
}

function renderPost(l, b, uid) {
  const page = $(`[data-page="${pre(l)}post"]`);
  const box = $('.post', page);
  box.innerHTML = `<p class="small">${T(l, 'loading')}</p>`;
  boardLoad(l).then(B => {
    const list = B[b] || [], i = list.findIndex(r => String(r.uid) === String(uid)), r = list[i];
    const meta = SITE.boards[l][b];
    $('.crumb-board', page).textContent = meta.name; $('.crumb-board', page).href = '#' + pre(l) + meta.page;
    $('h1', page).textContent = meta.name;
    if (!r) { box.innerHTML = `<p>${T(l, 'notFound')}</p>`; return; }
    const fields = r.fields?.length ? `<div class="tbl"><table class="ftable"><tbody>${r.fields.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${/^https?:\/\//.test(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v)}</td></tr>`).join('')}</tbody></table></div>` : '';
    const att = r.files?.length ? `<p class="small">${T(l, 'attach')}: ${r.files.map(f => `<a href="${esc(f.path)}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join(', ')}</p>` : r.attach?.length ?`<p class="small">${T(l, 'attach')}: ${r.attach.map(esc).join(', ')} — <a href="${r.src}" target="_blank" rel="noopener">${T(l, 'attachOrig')}</a></p>` : '';
    const prev = list[i + 1], next = list[i - 1];
    box.innerHTML = `<header class="post-h">${r.cat ? `<span class="badge">${esc(r.cat)}</span>` : ''}<h2>${esc(r.title)}</h2><div class="post-meta">${r.author ? `<span>${T(l, 'author')} ${esc(r.author)}</span>` : ''}<span>${T(l, 'date')} ${fmtDate(r.date)}</span></div></header>
      ${r.trNote ? `<p class="notice-box">${T(l, 'trNote')}</p>` : ''}${fields}<div class="post-body">${r.html || ''}</div>${att}
      <nav class="post-nav">${prev ? `<a href="${postHref(l, b, prev.uid)}"><small>${T(l, 'prev')}</small>${esc(prev.title)}</a>` : '<span></span>'}<a class="btn sec sm" href="#${pre(l)}${meta.page}">${T(l, 'toList')}</a>${next ? `<a href="${postHref(l, b, next.uid)}" class="r"><small>${T(l, 'next')}</small>${esc(next.title)}</a>` : '<span></span>'}</nav>`;
    placeVideos(box, b, uid);
    fillImgs(box, B._img || {});
    document.title = r.title + ' – ' + T(l, 'siteName');
  });
}

/* ---------- home: latest titles ---------- */
const homeLatest = l => boardLoad(l).then(B => {
  const s = $(`[data-page="${pre(l)}home"] .go-story`), n = $(`[data-page="${pre(l)}home"] .go-notice`);
  if (s && B.story?.[0]) s.textContent = B.story[0].title; if (n && B.notice?.[0]) n.textContent = B.notice[0].title;
}).catch(() => {});

/* ---------- router ---------- */
const pages = $$('main [data-page]');
const topEl = $('#top');
function route() {
  let h = decodeURIComponent(location.hash.slice(1)) || 'home';
  const pm = h.match(/^(en-)?p-([a-z]+)-(\d+)$/);
  let target = h;
  if (pm) target = (pm[1] || '') + 'post';
  if (!pages.some(p => p.dataset.page === target)) target = h.startsWith('en-') ? 'en-home' : 'home';
  pages.forEach(p => p.hidden = p.dataset.page !== target);
  const l = target.startsWith('en-') ? 'en' : 'ko';
  document.documentElement.lang = l; document.body.dataset.lang = l;
  const pg = pages.find(p => p.dataset.page === target);
  $$('[data-board]', pg).forEach(b => { if (!b.state) renderBoard(b); });
  if (target.endsWith('home')) homeLatest(l);
  const logo = $('#logoA'); logo.href = '#' + pre(l) + 'home'; logo.setAttribute('aria-label', T(l, 'home'));
  $$('.chat-fab a').forEach(a => a.setAttribute('aria-label', l === 'en' ? a.dataset.labelEn : a.dataset.labelKo));
  menuT.setAttribute('aria-label', T(l, 'openMenu')); toTop.setAttribute('aria-label', l === 'en' ? 'Back to top' : '맨 위로');
  if (pm) renderPost(l, pm[2], pm[3]);
  else document.title = (target.endsWith('home') ? T(l, 'siteName') : ($(`[data-page="${target}"] h1`)?.textContent.trim() + ' – ' + T(l, 'siteName')));
  // language switch keeps the same page
  const base = target.replace(/^en-/, ''), postBase = pm ? `p-${pm[2]}-${pm[3]}` : base;
  $$('.lang-ko').forEach(a => { if (a.tagName === 'A') a.href = '#' + postBase; });
  $$('.lang-en').forEach(a => { if (a.tagName === 'A') a.href = '#en-' + postBase; });
  menu(false); window.scrollTo(0, 0); hdr();
}

/* ---------- side menu ---------- */
const drawer = $('#drawer'), menuT = $('#menuT');
function menu(open) { drawer.hidden = !open; document.body.classList.toggle('lock', open); menuT.setAttribute('aria-expanded', open); if (open) $$('.x', drawer).find(x => x.offsetParent)?.focus(); }
menuT.addEventListener('click', () => menu(true));
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) menu(false); const a = e.target.closest('a'); if (a) { menu(false); if (a.dataset.jump) setTimeout(() => document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: 'smooth' }), 80); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) menu(false); });

/* ---------- header ---------- */
function hdr() { const home = pages.some(p => !p.hidden && p.dataset.page.endsWith('home')); topEl.classList.toggle('solid', !home || scrollY > 40); }
addEventListener('scroll', hdr, { passive: true });

/* ---------- home hero ---------- */
const HERO_BG = { consulting: 'svc-consult.jpg', corporate: 'svc-corp.jpg', visa: 'svc-visa.jpg', realestate: 'svc-realestate.jpg', labor: 'svc-labor.jpg', recruit: 'bg-meeting.png', export: 'bg-seminar.jpg' };
const ORDER = ['consulting', 'corporate', 'visa', 'realestate', 'labor', 'recruit', 'export'];
$$('.hero2').forEach(hero => {
  const l = langOf(hero), p = pre(l);
  const bgs = $('.bgs', hero), htabs = $('.htabs', hero), hcard = $('.hcard', hero);
  htabs.innerHTML = ORDER.map((k, i) => `<a role="tab" href="#${p}svc-${k}" data-k="${k}" aria-selected="false">${SITE.svc[l].find(x => x.k === k).t}</a>`).join('');
  let hi = 0, timer = null;
  const fitCard = cur => { hcard.style.minHeight = ''; let m = 0;
    ORDER.forEach(k => { const x = SITE.svc[l].find(v => v.k === k); $('.hc-t', hcard).textContent = x.t; $('.hc-s', hcard).textContent = x.s; m = Math.max(m, hcard.offsetHeight); });
    $('.hc-t', hcard).textContent = cur.t; $('.hc-s', hcard).textContent = cur.s; hcard.style.minHeight = m + 'px'; };
  const show = i => { hi = (i + ORDER.length) % ORDER.length; const k = ORDER[hi], s = SITE.svc[l].find(x => x.k === k);
    $$('a', htabs).forEach(a => a.setAttribute('aria-selected', a.dataset.k === k));
    $('.hc-no', hcard).textContent = String(hi + 1).padStart(2, '0'); $('.hc-t', hcard).textContent = s.t; $('.hc-s', hcard).textContent = s.s; hcard.href = `#${p}svc-${k}`;
    const tab = htabs.children[hi];
    const first = !hcard.classList.contains('on'); if (first) hcard.style.transition = 'none';
    if (innerWidth > 760) { hcard.style.width = tab.offsetWidth + 'px'; hcard.style.left = (tab.offsetLeft - htabs.scrollLeft) + 'px'; fitCard(s); }
    else { hcard.style.width = ''; hcard.style.left = ''; hcard.style.minHeight = ''; htabs.scrollLeft = tab.offsetLeft - 20; }
    hcard.classList.add('on'); if (first) { void hcard.offsetWidth; hcard.style.transition = ''; } };
  const hide = () => { hcard.classList.remove('on'); $$('a', htabs).forEach(a => a.setAttribute('aria-selected', 'false')); };
  htabs.addEventListener('mouseover', e => { const a = e.target.closest('a'); if (a) { show(ORDER.indexOf(a.dataset.k)); clearInterval(timer); } });
  htabs.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a) { show(ORDER.indexOf(a.dataset.k)); clearInterval(timer); } });
  $('.hbar', hero).addEventListener('mouseleave', hide);
  const sync = () => { if (!hcard.classList.contains('on')) return; hcard.style.transition = 'none'; show(hi); void hcard.offsetWidth; hcard.style.transition = ''; };
  htabs.addEventListener('scroll', () => { if (innerWidth > 760) sync(); }, { passive: true });
  addEventListener('resize', sync); addEventListener('hashchange', () => requestAnimationFrame(sync));
});

/* ---------- back to top ---------- */
const toTop = $('#toTop'); toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
addEventListener('scroll', () => toTop.classList.toggle('show', scrollY > 400), { passive: true });

/* ---------- footer accordion (mobile) ---------- */
$$('footer .f-col h4').forEach(h => {
  h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', 'false');
  const t = () => { if (innerWidth > 760) return; const c = h.parentElement; c.classList.toggle('open'); h.setAttribute('aria-expanded', c.classList.contains('open')); };
  h.addEventListener('click', e => { if (e.target.closest('a')) return; t(); });
  h.addEventListener('keydown', e => { if (e.target.closest('a')) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
});

/* ---------- 좌우 스크롤 영역 가장자리 페이드 (끝 20px 남았을 때부터 서서히) ---------- */
const FADE = 32, RANGE = 20, edgeSeen = new WeakSet();
const edgeFade = el => {
  if (edgeSeen.has(el)) return; edgeSeen.add(el);
  const upd = () => {
    const x = el.scrollLeft, max = el.scrollWidth - el.clientWidth, k = v => Math.min(1, Math.max(0, v / RANGE));
    el.style.setProperty('--fl', FADE * k(x) + 'px');
    el.style.setProperty('--fr', FADE * k(max - x) + 'px');
  };
  el.addEventListener('scroll', upd, { passive: true });
  const ro = new ResizeObserver(upd); ro.observe(el); if (el.firstElementChild) ro.observe(el.firstElementChild);
  upd();
};
const EDGE_SEL = '.subnav, .htabs, .tbl, .post-body table';
const scanEdges = root => $$(EDGE_SEL, root).forEach(edgeFade);
scanEdges(document);
new MutationObserver(() => scanEdges(document)).observe($('main'), { childList: true, subtree: true });

/* ---------- 숫자 카운트 애니메이션: 연도는 올해→2003 감소, 나머지는 0→목표 증가 ---------- */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const thisYear = new Date().getFullYear(), ease = t => 1 - Math.pow(1 - t, 3), DUR = 1600;
  const info = new WeakMap();
  const fmt = (n, i) => (i.comma ? n.toLocaleString('en-US') : String(n)) + i.suffix;
  const run = el => {
    const i = info.get(el), from = i.year ? thisYear : 0, t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / DUR);
      el.textContent = fmt(Math.round(from + (i.to - from) * ease(p)), i);
      if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(() => run(e.target), 500); } }), { rootMargin: '0px 0px -33% 0px', threshold: 0 });
  $$('.stats2 b, .grid3 .panel b').forEach(el => {
    const m = el.textContent.trim().match(/^([\d,]+)(.*)$/); if (!m) return;
    const to = +m[1].replace(/,/g, ''), i = { to, comma: m[1].includes(','), suffix: m[2], year: m[2] === '' && to >= 1900 && to <= 2100 };
    info.set(el, i); el.textContent = fmt(i.year ? thisYear : 0, i); io.observe(el);
  });
})();

/* ---------- company years (올해 - 2003) ---------- */
$$('[data-years]').forEach(e => { e.textContent = new Date().getFullYear() - 2003; });
addEventListener('hashchange', route); route();

/* ---------- 홈 팝업(영상): '오늘 하루 보지 않기' / 닫기 ---------- */
(() => {
  const pop = $('#wcPop'); if (!pop) return;
  const KEY = 'wc-pop-hide', d = new Date(), today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = () => { try { localStorage.setItem(KEY, today); } catch (e) {} };
  const frame = $('iframe', pop);
  const esc = e => { if (e.key === 'Escape') close(false); };
  const close = hideToday => { if (hideToday) set(); pop.hidden = true; frame.src = 'about:blank'; document.removeEventListener('keydown', esc); };
  const open = () => {
    const en = document.body.dataset.lang === 'en';
    const title = en ? 'PT Woori Consulting Introducing Video' : '우리컨설팅 회사 소개 영상';
    $('.wc-vp-title', pop).textContent = title;
    pop.setAttribute('aria-label', title);
    frame.title = title;
    $('[data-pop-today]', pop).textContent = en ? "Don't show again today" : '오늘 하루 보지 않기';
    $('.wc-x', pop).setAttribute('aria-label', en ? 'Close' : '닫기');
    frame.src = frame.dataset.src; pop.hidden = false; document.addEventListener('keydown', esc); $('.wc-x', pop).focus();
  };
  pop.addEventListener('click', e => { if (e.target.closest('[data-pop-today]')) close(true); else if (e.target.closest('[data-pop-close]')) close(false); });
  if (get() !== today && pages.some(p => !p.hidden && p.dataset.page.endsWith('home'))) open();
})();