/* "抓取 JD" bookmarklet body. Runs on the job page itself.
   Order: user selection > LinkedIn > schema.org JobPosting (JSON-LD) > known ATS / job-board layouts > generic.
   Copies a readable text/plain version plus a text/html version that carries the structured payload. */
var JDC = (function () {
  var all = function (s, root) { try { return [].slice.call((root || document).querySelectorAll(s)); } catch (e) { return []; } };
  var one = function (s, root) { try { return (root || document).querySelector(s); } catch (e) { return null; } };
  var txt = function (e) { return e ? (e.innerText || e.textContent || '').trim() : ''; };
  var flat = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var tidy = function (s) { return String(s || '').replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); };
  var meta = function (n) { var m = one('meta[property="' + n + '"],meta[name="' + n + '"]'); return m ? (m.getAttribute('content') || '').trim() : ''; };
  var decode = function (h) { try { return new DOMParser().parseFromString(String(h), 'text/html').body.textContent || ''; } catch (e) { return String(h); } };
  var htmlToText = function (h) {
    if (!h) return '';
    h = String(h).replace(/<(br|hr)[^>]*>/gi, '\n').replace(/<li[^>]*>/gi, '\n• ').replace(/<\/(p|div|li|ul|ol|h[1-6]|tr|section)>/gi, '\n');
    return tidy(decode(h));
  };
  var uniqParts = function (s) { var seen = {}; return flat(s).split(/\s*,\s*/).filter(function (p) { var k = p.toLowerCase(); if (!p || seen[k]) return false; seen[k] = 1; return true; }).join(', '); };
  // A small card in the corner of the job page. Built element by element with inline styles:
  // some sites (LinkedIn) silently strip HTML strings and block <style> tags, so no innerHTML here.
  var el = function (tag, css, text) {
    var n = document.createElement(tag);
    if (css) n.style.cssText = css;
    if (text != null) n.textContent = text;
    return n;
  };
  var note = function (m, bad) {
    try {
      var old = document.getElementById('jdc-note'); if (old) old.remove();
      var font = '-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';
      // Two columns: the icon, then every line of text on one left edge. The icon is as tall as the first line, so they sit level.
      var card = el('div', 'all:initial;position:fixed;top:16px;right:16px;z-index:2147483647;box-sizing:border-box;width:330px;display:flex;gap:10px;align-items:flex-start;' +
        'padding:14px 12px 14px 14px;border-radius:14px;background:#fff;color:#1d1d1f;border:1px solid rgba(0,0,0,.08);box-shadow:0 10px 30px rgba(0,0,0,.14);' +
        'font:14px/1.45 ' + font + ';text-align:left;-webkit-font-smoothing:antialiased');
      card.id = 'jdc-note';
      card.setAttribute('role', 'status');
      card.appendChild(el('div', 'flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:700 12px/1 ' + font + ';background:' + (bad ? '#d92d20' : '#0071e3'), bad ? '!' : '✓'));
      var body = el('div', 'flex:1;min-width:0');
      body.appendChild(el('div', 'font:600 15px/22px ' + font + ';color:#1d1d1f', m.head));
      if (m.sub) body.appendChild(el('div', 'margin-top:2px;font:13px/1.45 ' + font + ';color:#6e6e73;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical', m.sub));
      var msg = el('div', 'margin-top:8px;font:13px/1.6 ' + font + ';color:#1d1d1f');
      var parts = String(m.body).split('{key}');
      msg.appendChild(document.createTextNode(parts[0]));
      if (parts.length > 1) {
        msg.appendChild(el('span', 'display:inline-block;white-space:nowrap;padding:0 5px;margin:0 3px;border-radius:5px;border:1px solid #d2d2d7;background:#f5f5f7;font:600 12px/18px ' + font + ';color:#1d1d1f;vertical-align:1px', KEY));
        msg.appendChild(document.createTextNode(parts[1]));
      }
      body.appendChild(msg);
      card.appendChild(body);
      var x = el('button', 'all:initial;flex:none;width:22px;height:22px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#86868b;font:18px/1 ' + font, '×');
      x.setAttribute('aria-label', 'Close');
      x.onclick = function () { card.remove(); };
      card.appendChild(x);
      document.documentElement.appendChild(card);
      if (card.animate) card.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
      setTimeout(function () { card.remove(); }, bad ? 10000 : 6000);
    } catch (e) {
      // Last resort: never fail silently.
      try { alert('JD Collector: ' + m.head + '\n' + String(m.body).replace('{key}', KEY)); } catch (e2) {}
    }
  };
  var KEY = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘ V' : 'Ctrl + V';

  // Messages follow the browser's language, so one button works for everyone (and stays right if they switch).
  var L = /^zh/i.test(navigator.language || '') ? {
    done: { head: '复制好了', body: '回到 JD 收集箱，按 {key} 保存。' },
    here: { head: '练习岗位复制好了', body: '现在按 {key} 试试。' },
    noCopy: { head: '没能复制', body: '浏览器拦住了这一次，请再点一次「抓取 JD」。' },
    translated: { head: '这个页面被翻译了', body: '先切回原文（地址栏右边的翻译图标 → 显示原文），再点一次。这样存下来的才是原文。' },
    li: { head: '岗位详情还没加载出来', body: '先点开一个岗位，等右边的详情出来，再点一次。' },
    none: { head: '没认出岗位描述', body: '用鼠标把岗位描述选中（从岗位名到要求结束），再点一次「抓取 JD」。' }
  } : {
    done: { head: 'Copied', body: 'Back in JD Collector, press {key} to save.' },
    here: { head: 'Practice job copied', body: 'Now press {key} to try it.' },
    noCopy: { head: 'Couldn’t copy', body: 'Your browser blocked it this time. Click “Grab JD” once more.' },
    translated: { head: 'This page is translated', body: 'Switch back to the original first (translate icon in the address bar → Show original), then click again, so you save the real text.' },
    li: { head: 'Job details haven’t loaded yet', body: 'Open a job and wait for its details to appear, then click again.' },
    none: { head: 'Couldn’t find the job text', body: 'Select the job description with your mouse, then click “Grab JD” again.' }
  };
  var host = location.hostname.replace(/^www\./, '');
  var path = location.pathname.split('/').filter(Boolean);
  var translated = /translated-(ltr|rtl)/.test(document.documentElement.className);
  // Side-by-side translation extensions (Immersive Translate and others built like it) add the translation next to
  // the original text. Those additions are hidden while the page is read, so only the original is saved, then shown again.
  var TR = '[data-immersive-translate-translation-element-mark], .immersive-translate-target-wrapper, .immersive-translate-target-translation-block-wrapper';
  var hiddenTr = [];
  function hideTranslations() { all(TR).forEach(function (e) { hiddenTr.push([e, e.style.getPropertyValue('display'), e.style.getPropertyPriority('display')]); e.style.setProperty('display', 'none', 'important'); }); }
  function showTranslations() { hiddenTr.forEach(function (p) { if (p[1]) p[0].style.setProperty('display', p[1], p[2]); else p[0].style.removeProperty('display'); }); hiddenTr = []; }
  // v = version of this script. Bump it when grab.js changes; JD Collector asks people with an older button to drag the new one.
  var job = { v: 6, url: location.href, title: '', company: '', location: '', workMode: '', employmentType: '', salary: '', postedAt: '', deadline: '', description: '', method: '', host: host };
  var cap = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };

  /* Company guess from the address for hiring systems that put the employer in the URL. */
  function companyFromUrl() {
    if (/myworkdayjobs\.com$/.test(host)) return cap(host.split('.')[0]);
    if (/(greenhouse\.io|lever\.co|ashbyhq\.com|smartrecruiters\.com|teamtailor\.com|recruitee\.com|workable\.com)$/.test(host)) return cap((path[0] || '').replace(/[-_]/g, ' '));
    var m = host.match(/(?:^|\.)(google|amazon|microsoft|apple|meta|nvidia|intel|samsung|ibm|oracle|sap|siemens|bosch|abb)\./);
    return m ? cap(m[1]) : '';
  }

  /* ---------- LinkedIn ---------- */
  function linkedin(done, metaOnly) {
    var m = job.url.match(/currentJobId=(\d+)/) || job.url.match(/\/jobs\/view\/(?:[^\/?]*-)?(\d+)/);
    if (m) job.url = 'https://www.linkedin.com/jobs/view/' + m[1] + '/';
    var dt = document.title.replace(/^\(\d+\)\s*/, '');
    var parts = dt.split(' | ');
    if (parts.length >= 3) { job.title = parts[0].trim(); job.company = parts[1].trim(); }
    else { var h = dt.match(/^(.+?) hiring (.+?) in (.+?) \| LinkedIn/); if (h) { job.company = h[1]; job.title = h[2]; job.location = h[3]; } }
    if (job.title && job.company) {
      var top = all('div,section').filter(function (e) { var t = flat(e.innerText); return t.length < 600 && t.indexOf(job.company) === 0 && t.indexOf(job.title) > -1 && t.indexOf('·') > -1; })
        .sort(function (a, b) { return a.innerText.length - b.innerText.length; })[0];
      if (top) {
        if (!job.location) job.location = (flat(top.innerText).split(job.title)[1] || '').split('·')[0].trim();
        var wide = flat(top.parentElement ? top.parentElement.innerText : '');
        var mode = wide.match(/\b(Hybrid|Remote|On-site)\b/); if (mode) job.workMode = mode[1];
        var et = wide.match(/\b(Internship|Full-time|Part-time|Contract|Temporary)\b/); if (et) job.employmentType = et[1];
      }
    }
    if (metaOnly) return;
    var head = all('h1,h2,h3').filter(function (x) { return /^\s*(about the job|o tej pracy|informacje o ofercie|opis stanowiska)\s*$/i.test(x.innerText || ''); })[0];
    if (!head) return done(false);
    var box = head.parentElement;
    // Widen to the block that holds the whole description, but never past the page itself.
    for (var i = 0; i < 5 && box.parentElement && box.parentElement !== document.documentElement && txt(box).length < 200; i++) box = box.parentElement;
    var read = function () {
      job.description = tidy(txt(box).replace(/^\s*(about the job|o tej pracy|informacje o ofercie|opis stanowiska)\s*/i, '')
        .split(/\n\s*Benefits found in job post/i)[0].replace(/\n?\s*(…|\.\.\.)\s*more\s*$/i, '').replace(/\n?\s*(see|show) less\s*$/i, ''));
      job.method = 'linkedin';
      done(job.description.length > 80);
    };
    var more = all('button,span,a', box).filter(function (b) { return b.children.length <= 1 && /^(…|\.\.\.)?\s*(more|see more|show more|więcej|pokaż więcej)$/i.test(txt(b)); });
    // Already fully shown: copy right now, inside the click (every browser allows that).
    if (!more.length) return read();
    // It needs to expand first. Safari only allows copying inside the click itself, so the clipboard
    // write starts now with a promise, and the text is handed over once the full description has opened.
    pendingCopy = deferredCopy();
    more.forEach(function (b) { b.click(); });
    setTimeout(read, 700);
  }

  /* ---------- schema.org JobPosting ---------- */
  function findPosting(o) {
    if (!o || typeof o !== 'object') return null;
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) { var r = findPosting(o[i]); if (r) return r; } return null; }
    var t = o['@type']; if (t === 'JobPosting' || (Array.isArray(t) && t.indexOf('JobPosting') > -1)) return o;
    if (o['@graph']) return findPosting(o['@graph']);
    if (o.mainEntity) return findPosting(o.mainEntity);
    return null;
  }
  function jsonld() {
    var p = null;
    all('script[type="application/ld+json"]').some(function (s) { try { p = findPosting(JSON.parse(s.textContent)); } catch (e) { p = null; } return !!p; });
    if (!p) return false;
    var name = function (v) { return !v ? '' : typeof v === 'string' ? v : (v.name || ''); };
    job.title = flat(decode(name(p.title) || p.title || ''));
    job.company = flat(decode(name(p.hiringOrganization)));
    var locs = [].concat(p.jobLocation || []).map(function (l) {
      var a = (l && l.address) || l || {}; if (typeof a === 'string') return a;
      // A bare country code ("CN", "PL") next to a city adds nothing for people: keep the city.
      var country = name(a.addressCountry); if (/^[A-Z]{2,3}$/.test(country) && a.addressLocality) country = '';
      return uniqParts([a.addressLocality, a.addressRegion, country].filter(Boolean).join(', ')) || name(l);
    }).filter(Boolean);
    job.location = locs.filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 3).join(' / ');
    if (/telecommute/i.test(JSON.stringify(p.jobLocationType || ''))) job.workMode = 'Remote';
    job.employmentType = [].concat(p.employmentType || []).join(', ');
    var s = p.baseSalary || p.estimatedSalary;
    if (s) { s = [].concat(s)[0]; var v = s.value || {}; var cur = s.currency || v.currency || '';
      // Only real numbers: some sites fill these fields with words like "unavailable".
      var num = function (x) { return x != null && x !== '' && isFinite(Number(String(x).replace(/[\s,]/g, ''))) ? String(x) : ''; };
      var lo = num(v.minValue), hi = num(v.maxValue), one = num(v.value != null ? v.value : (typeof v === 'number' ? v : ''));
      var amt = lo ? lo + (hi && hi !== lo ? ' - ' + hi : '') : (hi || one);
      var unit = /^[a-z]+$/i.test(v.unitText || '') && !/unavailable|unknown|none/i.test(v.unitText) ? ' / ' + v.unitText.toLowerCase() : '';
      if (/^[A-Z]{3}$/.test(cur) === false) cur = '';
      if (amt) job.salary = flat(amt + ' ' + cur + unit); }
    job.postedAt = String(p.datePosted || '').slice(0, 10);
    job.deadline = String(p.validThrough || '').slice(0, 10);
    job.description = htmlToText(p.description);
    job.method = 'jsonld';
    // Long enough to be a real job ad. Chinese characters count double (they carry about twice as much).
    return job.description.length + (job.description.match(/[\u3400-\u9fff]/g) || []).length >= 200;
  }

  /* ---------- known page layouts (hiring systems and job boards) ---------- */
  var layouts = [
    { m: /myworkdayjobs\.com/, title: '[data-automation-id="jobPostingHeader"]', loc: '[data-automation-id="locations"] dd', desc: '[data-automation-id="jobPostingDescription"]' },
    { m: /greenhouse\.io/, title: '.job__title h1, h1.app-title, h1', loc: '.job__location, .location', desc: '.job__description, #content .content-intro, #content' },
    { m: /lever\.co/, title: '.posting-headline h2', loc: '.posting-categories .location', desc: '.posting-page .content .section-wrapper:not(.last-section-apply)', multi: true },
    { m: /ashbyhq\.com/, title: 'h1', loc: '[class*="_location"]', desc: '[class*="_descriptionText"], [class*="descriptionText"]' },
    { m: /smartrecruiters\.com/, title: 'h1.job-title, h1', loc: '[itemprop="jobLocation"], spl-job-location', desc: '.job-sections, [itemprop="description"]' },
    { m: /pracuj\.pl/, title: '[data-test="text-positionName"], h1', company: '[data-test="text-employerName"]', loc: '[data-test="sections-benefit-workplaces"], [data-test="offer-badge-title"]', desc: '[data-test="section-about-project"], [data-test="section-responsibilities"], [data-test="section-requirements"], [data-test="section-offered"], [data-test="section-training-space"], [data-test="section-work-organization"]', multi: true },
    { m: /theprotocol\.it/, title: '[data-test="text-offerTitle"], h1', company: '[data-test="text-offerEmployer"]', desc: '[data-test="section-responsibilities"], [data-test="section-requirements"], [data-test="section-requirements-expected"], [data-test="section-offered"], [data-test="section-about-us-description"]', multi: true },
    { m: /justjoin\.it|rocketjobs\.pl/, title: 'h1', desc: '[data-test-id="offer-description"], .job-details' },
    { m: /indeed\./, title: '[data-testid="company-info-title-row"], [data-testid="jobsearch-JobInfoHeader-title"], h1', company: '[data-testid="company-info-metadata"], [data-testid="inlineHeader-companyName"]', desc: '#jobDescriptionText, [data-testid="vj-job-description-heading"] ~ div', indeed: true },
    { m: /jobs\.feishu\.cn|jobs\.bytedance\.com/, title: '.jobDetail .job-title', loc: '.jobDetail .job-info > span:first-child', desc: '.jobDetail .block-title, .jobDetail .block-content', multi: true, feishu: true },
    { m: /mokahr\.com/, title: '[class*="job-info-"] [class^="title-"]', loc: '[class*="job-info-"] [class^="location-"]', desc: '[class*="job-details-"] [class^="content-"], [class*="job-description-"]', moka: true },
    { m: /amazon\.jobs/, title: 'h1.title, h1', company: '.details-line, .location-icon + *', loc: '.association-content', desc: '#job-detail-body .section', multi: true },
    { m: /google\.com\/about\/careers|careers\.google\.com/, desc: '.aG5W3, .BDNOWe, .KwJkGe', multi: true, google: true }
  ];
  function layoutFor() { return layouts.filter(function (l) { return l.m.test(host + location.pathname); })[0]; }
  function firstText(sel, reject) {
    var found = '';
    String(sel || '').split(/\s*,\s*/).some(function (s) { return all(s).some(function (e) { var t = flat(txt(e)); if (t && !(reject && reject.test(t))) { found = t; return true; } return false; }); });
    return found;
  }
  function layoutMeta(L) {
    if (!L) return;
    if (!job.title && L.title) job.title = firstText(L.title);
    if (!job.company && L.company) job.company = firstText(L.company).split(/\n/)[0].replace(/^(firma|company|employer|公司|雇主)\s*[:：]\s*/i, '').replace(/^.*\|\s*/, '').trim();
    if (!job.location && L.loc) job.location = firstText(L.loc, /job id/i);
    // Indeed puts the place in the tab title: "<title> - <place> - Indeed.com".
    if (L.indeed) { var ci = one('[data-testid="company-info-metadata"]'); if (ci) job.company = flat(txt(ci).split(/\n/)[0]); }
    if (L.indeed && !job.location) { var seg = flat(document.title).split(' - '); if (seg.length > 2) job.location = seg[seg.length - 2]; }
    // Feishu: company is in the page description ("到{company}，开启你的新工作"); job type sits next to the city.
    if (L.feishu) {
      var fd = meta('description').match(/^到(.+?)[，,]\s*开启/); if (fd && !job.company) job.company = flat(fd[1]);
      var fi = all('.jobDetail .job-info > span').map(txt).join(' '); if (!job.employmentType) job.employmentType = (fi.match(/实习|全职|兼职|校招/) || [''])[0];
    }
    // Moka: company is the first part of the tab title; an "urgent" tag (急) sits in front of the job title.
    if (L.moka) {
      job.title = job.title.replace(/^急\s*/, '');
      if (!job.company) job.company = flat(document.title.split(/\s+-\s+/)[0]);
      var pd = (document.body.innerText || '').match(/发布时间[：:]\s*(\d{4}-\d{2}-\d{2})/); if (pd && !job.postedAt) job.postedAt = pd[1];
    }
    if (L.google) {
      job.company = job.company || 'Google';
      var info = txt(one('.op1BBf, [class*="location"]'));
      var pl = info.match(/place\s*\n([\s\S]+?)(\n\s*(bar_chart|laptop|$))/);
      if (pl && !job.location) job.location = flat(pl[1]);
    }
  }
  function layout(L) {
    if (!L) return false;
    var parts = [];
    if (L.multi) {
      parts = all(L.desc).map(txt).filter(function (t) { return t && !/^[-–—\s]+$/.test(t); });
      parts = parts.filter(function (t, i) { return parts.indexOf(t) === i; });
    } else {
      String(L.desc).split(/\s*,\s*/).some(function (s) { var t = all(s).map(txt).sort(function (a, b) { return b.length - a.length; })[0] || ''; if (t.length > 120) { parts = [t]; return true; } return false; });
    }
    var d = tidy(parts.join('\n\n').replace(/info_outline\s*\n\s*X\s*\n[^\n]*\n/g, ''));
    if (d.length < 120) return false;
    job.description = d;
    job.method = 'site';
    return true;
  }

  /* ---------- generic: the block that reads most like a job ad ---------- */
  function generic() {
    var keys = [/responsibilit/i, /requirement/i, /qualification/i, /what you('ll| will)/i, /about (the role|you|the job)/i, /we offer|benefits/i, /experience/i, /skills/i, /wymagania/i, /obowiązki|zakres/i, /oferujemy/i, /mile widzian/i,
      /岗位职责|工作职责|职位描述|工作内容/, /任职要求|任职资格|岗位要求|职位要求/, /福利|待遇|薪资/, /经验|学历|本科|硕士/, /技能|熟练|熟悉/];
    var best = null, bestScore = 0;
    all('article,main,section,div').forEach(function (e) {
      // Chinese packs about twice as much into a character, so each one counts double.
      var t = txt(e), size = t.length + (t.match(/[\u3400-\u9fff]/g) || []).length; if (size < 240 || size > 40000) return;
      var score = keys.filter(function (k) { return k.test(t); }).length;
      if (score > bestScore || (score === bestScore && best && t.length < txt(best).length)) { best = e; bestScore = score; }
    });
    if (!best || bestScore < 2) return false;
    job.description = tidy(txt(best));
    job.method = 'generic';
    return true;
  }

  /* ---------- folded sections the ad left out ---------- */
  // Some pages split the ad into folded sections, and their job data only holds the first one.
  // Accenture: "Job Description" is in the data, "Qualification" (the requirements) is only on the page.
  // Folded text is still in the page, just hidden, so it is read even when the section is closed.
  var SECTION = /qualification|requirement|description|what you('ll| will) (need|bring)|about you|who you are|your profile|skills|experience|we offer|benefits|what('s| is) in it for you|responsibilit|what you('ll| will) do|wymagania|oferujemy|obowiązki|zakres|任职|要求|职责|描述|福利/i;
  function addFolded() {
    if (/linkedin\./.test(host)) return;
    var key = function (s) { return flat(s).toLowerCase().replace(/[^\w㐀-鿿]+/g, ''); };
    var have = key(job.description), seen = [], extra = [];
    all('[aria-controls], details > summary').forEach(function (b) {
      if (extra.length >= 4) return;
      var panel = b.tagName === 'SUMMARY' ? b.parentNode : document.getElementById(b.getAttribute('aria-controls'));
      if (!panel || seen.indexOf(panel) > -1 || panel.contains(b) && b.tagName !== 'SUMMARY') return;
      seen.push(panel);
      var head = flat(b.textContent), body = htmlToText(panel.innerHTML);
      if (b.tagName === 'SUMMARY' && body.indexOf(head) === 0) body = tidy(body.slice(head.length));
      if (head.length > 60 || body.length < 80 || body.length > 20000) return;
      // Only sections whose title says they are part of the ad (not menus, FAQs or cookie notices).
      if (!SECTION.test(head)) return;
      var k = key(body);
      // Already in the description (or it is the description itself): skip.
      if (have.indexOf(k.slice(0, 120)) > -1 || k.indexOf(have.slice(0, 120)) > -1) return;
      extra.push(head + '\n' + body);
    });
    if (extra.length) job.description = tidy([job.description].concat(extra).join('\n\n'));
  }

  /* ---------- what the page shows next to the ad (deadline, language levels) ---------- */
  // Job boards often show these outside the description, and their hidden data can disagree with what people see
  // (Just Join IT: "3 days left (until 01.12.2026)" on screen, a later validThrough in the data). What people see wins.
  var LANG_NAMES = { english: 'English', polish: 'Polish', german: 'German', french: 'French', spanish: 'Spanish', italian: 'Italian', dutch: 'Dutch',
    ukrainian: 'Ukrainian', russian: 'Russian', czech: 'Czech', portuguese: 'Portuguese', swedish: 'Swedish', norwegian: 'Norwegian', danish: 'Danish',
    finnish: 'Finnish', chinese: 'Chinese', mandarin: 'Chinese', japanese: 'Japanese', korean: 'Korean', arabic: 'Arabic', turkish: 'Turkish', hungarian: 'Hungarian', romanian: 'Romanian',
    angielski: 'English', polski: 'Polish', niemiecki: 'German', 'francuski': 'French', 'hiszpański': 'Spanish', 'włoski': 'Italian', 'ukraiński': 'Ukrainian', 'rosyjski': 'Russian' };
  function pageExtras() {
    var langs = [];
    all('h3,h4,h5,h6,dt,span,div,p,strong,b').forEach(function (e) {
      if (e.children.length || langs.length > 8) return;
      var name = LANG_NAMES[flat(txt(e)).toLowerCase()];
      if (!name) return;
      var sib = e.nextElementSibling, lvl = sib ? flat(txt(sib)) : '';
      if (!/^(A1|A2|B1|B2|C1|C2|native|ojczysty)$/i.test(lvl)) return;
      if (!langs.some(function (l) { return l.name === name; })) langs.push({ name: name, level: lvl });
    });
    if (langs.length) job.pageLanguages = langs;
    var body = document.body ? document.body.innerText : '';
    var d = body.match(/days? left\s*\(\s*until\s+(\d{1,2}[./]\d{1,2}[./]\d{4}|\d{4}-\d{2}-\d{2})/i) ||
      body.match(/(?:deadline|apply (?:by|before)|closing date|applications? close|valid until|offer valid until|ważna do|oferta ważna do|termin składania[^:\n]*)\s*:?\s*(\d{1,2}[./]\d{1,2}[./]\d{4}|\d{4}-\d{2}-\d{2})/i);
    if (d) job.deadline = d[1];
  }
  // Some career sites name every tab "职位详情 | 腾讯校招" or "Job details". The job's name is then the biggest text near the top.
  var GENERIC_TITLE = /^(职位|岗位|招聘|工作)?\s*(详情|信息|描述|介绍)$|^(基础信息|基本信息|岗位职责|工作职责|工作内容|任职要求|任职资格|职位要求|岗位要求)$|^(job|position|vacancy|role|opening)s?\s*(details?|description|info|posting|requirements)?$/i;
  // A tab named after the site itself ("阿里巴巴校园招聘", "Acme Careers") says nothing about the job either.
  var SITE_NAME = /^(.{0,12}?)\s*(校园招聘|校招|社会招聘|社招|招聘官网|招聘|careers?|jobs)$/i;
  function bigHeading() {
    var best = '', bestSize = 0, laidOut = document.body && document.body.getBoundingClientRect().height > 0;
    all('h1,h2,h3,div,span,p,strong').forEach(function (e) {
      if (e.children.length) return;
      var t = flat(txt(e)); if (t.length < 2 || t.length > 80 || GENERIC_TITLE.test(t)) return;
      if (SITE_NAME.test(t)) return; // the site's own name in the header
      var r = e.getBoundingClientRect();
      if (laidOut && (!r.width || !r.height || r.top + (window.scrollY || 0) > 700)) return;
      var size = parseFloat(getComputedStyle(e).fontSize) || 0;
      if (size > bestSize) { best = t; bestSize = size; }
    });
    return bestSize >= 20 ? best : '';
  }
  function fillCommon() {
    pageExtras();
    var dt = flat(document.title);
    if (!job.title) {
      var h = all('h1,h2').map(function (e) { return flat(txt(e)); }).filter(function (t) { return t.length > 3 && t.length < 160 && dt.indexOf(t) > -1; })[0];
      // With a side-by-side translation on, the tab title is translated too: the page heading holds the original.
      job.title = h || (hiddenTr.length && flat(txt(one('h1')))) || flat(dt.split(/\s+[|—–]\s+|\s+-\s+/)[0]) || meta('og:title');
    }
    if (GENERIC_TITLE.test(flat(job.title)) || SITE_NAME.test(flat(job.title))) job.title = bigHeading() || job.title;
    if (!job.company && /greenhouse\.io/.test(host)) { var g = dt.match(/ at (.+)$/); if (g) job.company = g[1]; }
    if (!job.company && !hiddenTr.length && !/linkedin|pracuj|justjoin|rocketjobs|theprotocol|indeed|glassdoor|greenhouse|lever|ashby|workday|smartrecruiters/.test(host)) {
      var segs = dt.split(/\s+[|—–]\s+/);
      // "… - 智能创作 - 字节跳动": the last short part after " - " is the company.
      if (segs.length < 2) { var dash = dt.split(/\s+-\s+/); if (dash.length > 2 && dash[dash.length - 1].length <= 20) segs = dash; }
      if (segs.length > 1) job.company = flat(segs[segs.length - 1].replace(/\b(careers?|jobs?|karriere|kariera|praca)\b|\.jobs$/gi, '')).replace(/^[-–—|\s]+|[-–—|\s]+$/g, '')
        // "腾讯校招", "美团招聘" → "腾讯", "美团"
        .replace(/(校园招聘|校招|社会招聘|社招|招聘官网|招聘)$/, '').trim();
    }
    // A tab that is just "阿里巴巴校园招聘": the company is the name in front.
    // (Only when the job's name came from the page, so a job really called "…招聘" is left alone.)
    if (!job.company && flat(job.title) !== dt) { var sn = dt.match(SITE_NAME); if (sn && sn[1] && !/[|—–-]/.test(sn[1])) job.company = flat(sn[1]); }
    if (!job.company) job.company = companyFromUrl();
    if (!job.company && !/linkedin|pracuj|justjoin|rocketjobs|theprotocol|indeed|glassdoor/.test(host)) job.company = meta('og:site_name');
    job.title = job.title.slice(0, 200);
    job.location = uniqParts(job.location).slice(0, 200);
  }

  // Starts a clipboard write now (inside the click) whose content arrives later. Null if the browser can't.
  var pendingCopy = null;
  function deferredCopy() {
    try {
      if (!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write)) return null;
      var give, fail;
      var ready = new Promise(function (a, b) { give = a; fail = b; });
      var part = function (type) { return ready.then(function (s) { return new Blob([type === 'text/html' ? s.html : s.plain], { type: type }); }); };
      var written = navigator.clipboard.write([new ClipboardItem({ 'text/plain': part('text/plain'), 'text/html': part('text/html') })]);
      written.catch(function () {});
      ready.catch(function () {});
      return { give: give, fail: fail, written: written };
    } catch (e) { return null; }
  }
  function copy(payload) {
    var plain = [payload.url, payload.title, [payload.company, payload.location].filter(Boolean).join(' · ')]
      .concat([payload.workMode, payload.employmentType].filter(Boolean).length ? ['Job type: ' + [payload.employmentType, payload.workMode].filter(Boolean).join(', ')] : [])
      .concat(payload.salary ? ['Salary: ' + payload.salary] : []).concat(['', payload.description]).join('\n');
    var b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    var html = '<div data-jdc="' + b64 + '"><pre>' + plain.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre></div>';
    var pending = pendingCopy; pendingCopy = null;
    var ok = false;
    var h = function (e) { e.clipboardData.setData('text/plain', plain); e.clipboardData.setData('text/html', html); e.preventDefault(); ok = true; };
    var tryExec = function () {
      document.addEventListener('copy', h, true);
      try { document.execCommand('copy'); } catch (e) {}
      document.removeEventListener('copy', h, true);
      return ok;
    };
    window.__jdc = payload;
    var practice = !!document.querySelector('[data-jdc-practice]');
    var done = practice ? L.here : { head: L.done.head, sub: payload.title, body: L.done.body };
    var success = function () {
      note(done);
      // Lets the JD Collector page (when the bookmark is clicked on it) know that step worked.
      try { window.dispatchEvent(new CustomEvent('jdc:grabbed', { detail: { practice: practice } })); } catch (e) {}
    };
    if (pending) {
      // The write that started inside the click: hand it the text now.
      pending.give({ plain: plain, html: html });
      return void pending.written.then(success, function () { tryExec() ? success() : note(L.noCopy, true); });
    }
    if (tryExec()) return success();
    try {
      navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([plain], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })])
        .then(success, function () { note(L.noCopy, true); });
    } catch (e) { note(L.noCopy, true); }
  }

  function finish(found) {
    try { finishInner(found); } finally { showTranslations(); }
  }
  function finishInner(found) {
    if (found && translated && job.method !== 'jsonld') {
      if (pendingCopy) { pendingCopy.fail(new Error('translated')); pendingCopy = null; }
      window.__jdc = { fail: 'translated' };
      return note(L.translated, true);
    }
    if (!found) {
      if (pendingCopy) { pendingCopy.fail(new Error('notfound')); pendingCopy = null; }
      window.__jdc = { fail: 'notfound' };
      return note(host.indexOf('linkedin.') > -1 ? L.li : L.none, true);
    }
    if (job.method !== 'selection') addFolded();
    layoutMeta(layoutFor());
    fillCommon();
    job.capturedAt = new Date().toISOString();
    copy(job);
  }

  return function run() {
    hideTranslations();
    var sel = String(window.getSelection()).trim();
    if (sel.length > 120) {
      if (/linkedin\./.test(host)) linkedin(function () {}, true);
      jsonld();
      job.description = tidy(sel); job.method = 'selection';
      return finish(true);
    }
    if (/linkedin\./.test(host)) return linkedin(function (ok) { finish(ok || jsonld()); });
    var ok = jsonld();
    if (!ok) ok = layout(layoutFor());
    if (!ok) ok = generic();
    finish(ok);
  };
})();
JDC();
