/* Local layout studies. The published router and its source material are shared. */
(() => {
  'use strict';
  const value = Number(location.pathname.match(/design-v13-([1-6])\.html$/)?.[1]);
  const k = value || 1;
  document.body.dataset.k = k;
  if ([1, 2, 5].includes(k)) document.body.dataset.edition = 1;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function group(className, ...children) {
    const node = element('div', className);
    node.append(...children);
    return node;
  }

  function section(id, title, tag, extraClass) {
    const node = element('section', 'sky-section ' + extraClass);
    node.id = id;
    const head = element('header', 'sky-heading');
    if (tag) head.append(element('span', 'sky-tag', tag));
    const heading = element('h2', '', title);
    heading.id = id + '-title';
    node.setAttribute('aria-labelledby', heading.id);
    head.append(heading);
    node.append(head);
    return node;
  }

  function fromLesson(id, name) {
    const original = view.querySelector('#' + id);
    const node = section(id, original.querySelector('.doc-title').textContent,
      original.querySelector('.doc-tag')?.textContent, name);
    const source = original.querySelector('.doc');
    for (const intro of source.querySelectorAll(':scope > p')) {
      intro.className = 'sky-lead';
      node.firstChild.append(intro);
    }
    return {node, source};
  }

  function activityItems() {
    const template = element('template');
    const items = [];
    UNITS.forEach((unit, unitIndex) => {
      if (unitIndex === 0 || unitIndex === projIx) return;
      unit.mids.forEach((middle, middleIndex) => {
        middle.lessons.forEach((lesson, index) => {
          items.push(makeItem(lesson, '#' + [unitIndex, middleIndex, index].join('-')));
        });
      });
    });
    return items;

    function makeItem(lesson, href) {
      template.innerHTML = lesson.html;
      const fields = new Map([...template.content.querySelectorAll('tr')].map(row =>
        [...row.cells].map(cell => cell.textContent.trim())));
      const link = element('a', 'sky-activity');
      link.href = href;
      const info = group('sky-activity-main', element('strong', '', lesson.title));
      const meta = group('sky-role', element('span', '', fields.get('역할')));
      if (fields.get('수상')) meta.append(element('b', 'sky-award', fields.get('수상')));
      info.append(meta);
      const date = fields.get('기간') || '';
      const arrow = element('span', 'sky-arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      link.append(info, element('span', 'sky-date', date), arrow);
      return link;
    }
  }

  function records() {
    const {node: credentials, source} = fromLesson('d0', 'sky-credentials');
    const [educationTitle, certificateTitle] = source.querySelectorAll('h2');
    const schools = [...educationTitle.nextElementSibling.children].map(li => {
      const when = li.querySelector('.when');
      when?.classList.add('sky-date');
      return group('sky-school', ...li.childNodes);
    });
    const certificates = certificateTitle.nextElementSibling;
    const cert = group('sky-cert', element('h3', '', certificateTitle.textContent), certificates);
    const items = activityItems();
    const education = group('sky-education', element('h3', '', educationTitle.textContent), ...schools);
    credentials.append(group('sky-qualifications', education, cert));
    const activities = section('activities', '대외활동', '', 'sky-activities');
    activities.append(group('sky-activity-list', ...items));
    return {credentials, activities};
  }

  function toolsSection() {
    const {node, source} = fromLesson('d1', 'sky-tools');
    const categories = [...source.querySelectorAll('.study-tool-group')].map(original => {
      const entries = [...original.querySelectorAll('.skill')].map(skill => {
        const icon = skill.querySelector('.skill-ico');
        const name = skill.querySelector('.skill-name');
        const detail = skill.querySelector('.skill-use');
        const head = group('sky-tool-name');
        if (icon) {
          icon.className = 'sky-icon';
          head.append(icon);
        }
        const heading = element('h4');
        heading.append(...name.childNodes);
        head.append(heading);
        const use = element(detail.matches('ul') ? 'ul' : 'p');
        use.append(...detail.childNodes);
        return group('sky-tool', head, use);
      });
      return group('sky-category', original.querySelector('h3'), group('sky-tool-list', ...entries));
    });
    if ([1, 5, 6].includes(k)) {
      node.append(group('sky-tool-groups', group('sky-tool-column', ...categories.slice(0, 2)),
        group('sky-tool-column', ...categories.slice(2))));
    } else {
      node.append(group('sky-tool-groups', ...categories));
    }
    return node;
  }

  function numberedHeading(title) {
    const match = title.textContent.match(/^(\d+\.)(\s+)(.+)$/);
    if (!match) return;
    title.replaceChildren(element('span', 'sky-number', match[1]), document.createTextNode(match[2]),
      element('span', '', match[3]));
  }

  function narrative(id, kind, originalClass) {
    const {node, source} = fromLesson(id, 'sky-' + kind);
    const entries = [...source.querySelectorAll('.' + originalClass)].map(block => {
      const title = block.querySelector('h3');
      numberedHeading(title);
      const body = group('sky-prose', ...[...block.children].filter(child => child !== title));
      const article = element('article', 'sky-entry');
      article.append(title, body);
      return article;
    });
    node.append(group('sky-entries', ...entries));
    return node;
  }

  function contents(root) {
    const index = element('nav', 'sky-index');
    index.setAttribute('aria-label', '본문 목차');
    index.append(element('strong', '', '목차'));
    const toggle = element('button', 'sky-index-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', 'sky-index-links');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.append(element('span', '', '목차'), element('span', 'sky-index-current'));
    const close = () => toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });
    index.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        close();
        toggle.focus();
      }
    });
    index.addEventListener('focusout', event => {
      if (!index.contains(event.relatedTarget)) close();
    });
    index.append(toggle);
    const links = element('div', 'sky-index-links');
    links.id = 'sky-index-links';
    root.querySelectorAll('section.sky-section').forEach(chapter => {
      const title = chapter.querySelector('h2').textContent;
      const link = element('a', '', title === '업무에서의 AI 활용 방식' ? 'AI 활용 방식' : title);
      link.href = '#0-0-' + (chapter.id === 'activities' ? chapter.id : chapter.id.slice(1));
      if (location.hash === link.hash) link.setAttribute('aria-current', 'location');
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        for (const other of links.children) other.removeAttribute('aria-current');
        link.setAttribute('aria-current', 'location');
        toggle.lastChild.textContent = link.textContent;
        close();
        const heading = chapter.querySelector('h2');
        heading.tabIndex = -1;
        if (k === 4) {
          show(root, chapter);
          const header = document.querySelector('.nav').getBoundingClientRect();
          const top = root.getBoundingClientRect().top;
          const visibleTop = header.bottom + (toggle.offsetHeight ? index.offsetHeight : 0);
          if (top < visibleTop || top > innerHeight * .6) {
            root.scrollIntoView({block: 'start', behavior: 'instant'});
          }
        } else {
          chapter.scrollIntoView({block: 'start', behavior: 'instant'});
        }
        heading.focus({preventScroll: true});
      });
      links.append(link);
    });
    index.append(links);
    return index;
  }

  function show(root, chapter) {
    for (const panel of root.children) panel.hidden = !panel.contains(chapter);
  }

  let spy;
  function watch(index, root) {
    const links = [...index.querySelectorAll('a')];
    const chapters = [...root.querySelectorAll('section.sky-section')];
    spy = () => {
      let current = 0;
      let latestTop = -Infinity;
      chapters.forEach((chapter, i) => {
        const top = chapter.getBoundingClientRect().top;
        if (top >= innerHeight * .35) return;
        // Chapters in the same printed row share one scroll position.
        // Keep the first one current unless its neighbour was explicitly chosen.
        if (top > latestTop + 2 || (Math.abs(top - latestTop) <= 2 && location.hash === links[i].hash)) {
          current = i;
          latestTop = top;
        }
      });
      links.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
      const label = index.querySelector('.sky-index-current');
      if (label.textContent !== links[current].textContent) label.textContent = links[current].textContent;
    };
    addEventListener('scroll', spy, {passive: true});
    spy();
  }

  function rebuild() {
    const pane = view.querySelector('.pane.about');
    const {credentials, activities} = records();
    const toolkit = toolsSection();
    const practice = narrative('d2', 'process', 'study-work-step');
    const ai = narrative('d3', 'ai', 'study-ai-block');
    const layout = group('sky-layout');
    if (k === 5) layout.append(activities, toolkit, practice, ai);
    else if (k === 4 || k === 6) layout.append(credentials, activities, toolkit, practice, ai);
    else layout.append(group('sky-spread', credentials, activities), toolkit, practice, ai);
    pane.className = 'sky-sheet';
    pane.replaceChildren();
    const index = contents(layout);
    pane.append(k === 5 ? group('sky-rail', credentials, index) : index, layout);
    if (k === 4) {
      const id = location.hash.split('-')[2];
      const chapter = layout.querySelector('#' + (id === 'activities' ? id : 'd' + (+id || 0))) || layout.querySelector('section');
      show(layout, chapter);
      if (!index.querySelector('[aria-current]')) index.querySelector('a').setAttribute('aria-current', 'location');
      index.querySelector('.sky-index-current').textContent = index.querySelector('a[aria-current]').textContent;
    } else {
      watch(index, layout);
    }
    pane.parentElement.className = 'sky-page';
    view.querySelector('.study-hero-bottom a').href = index.querySelector('a').hash;
  }

  function arrangeTools(pane) {
    const categories = [...pane.querySelectorAll('.study-tool-group')];
    if (!categories.length) return;
    const grid = element('div', 'local-tool-grid');
    categories[0].before(grid);
    grid.append(...categories);
  }

  function arrangeWorkSteps(pane) {
    const steps = [...pane.querySelectorAll('.study-work-step')];
    if (!steps.length) return;
    const flow = element('ol', 'local-work-flow');
    flow.setAttribute('aria-label', '업무 진행 순서');
    const outline = element('ol', 'local-work-outline');
    outline.setAttribute('aria-label', '업무 단계 요약');
    const shortTitles = new Map([
      ['목표 경험과 판단 기준을 정합니다', '목표 설정'],
      ['규칙, 수치, 예외를 문서로 구체화합니다', '규칙 설계'],
      ['작업자가 판단할 내용에 맞춰 전달합니다', '직군별 전달'],
      ['시안과 플레이 기록으로 수정 범위를 결정합니다', '수정 범위 결정'],
      ['변경 사항을 기록하고 다음 작업에 연결합니다', '기록과 인계']
    ]);
    steps[0].before(outline, flow);
    steps.forEach((step, i) => {
      const item = element('li', 'local-work-item');
      const title = step.querySelector('h3');
      title.textContent = title.textContent.replace(/^\d+\.\s*/, '');
      outline.append(element('li', '', shortTitles.get(title.textContent) || title.textContent));
      const number = element('span', 'local-work-number', String(i + 1).padStart(2, '0'));
      number.setAttribute('aria-hidden', 'true');
      item.append(number, step);
      flow.append(item);
    });
  }

  function arrangeIntroductions(pane) {
    pane.querySelectorAll('.doc-sec').forEach(chapter => {
      const intro = chapter.querySelector(':scope > .doc > p:first-child');
      if (!intro) return;
      const heading = chapter.querySelector('.doc-head');
      const titleLine = group('local-title-line', ...heading.querySelectorAll('.doc-title, .doc-tag'));
      intro.classList.add('local-section-intro');
      const lead = intro.firstChild;
      if (lead?.nodeType === Node.TEXT_NODE && chapter.dataset.aboutTitle !== '업무에서의 AI 활용 방식') {
        const strong = element('strong', 'local-lead');
        lead.replaceWith(strong);
        strong.append(lead);
      }
      heading.append(titleLine, intro);
      chapter.classList.add('local-has-intro');
    });
  }

  function enablePortraitLift() {
    const photo = view.querySelector('.blue-photo');
    if (!photo || photo.querySelector('.photo-lift-hit')) return;
    const hit = element('button', 'photo-lift-hit');
    hit.type = 'button';
    hit.setAttribute('aria-label', '이정훈 프로필 사진 살짝 띄우기');
    photo.append(hit);
    let lift;
    hit.addEventListener('click', () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const resting = getComputedStyle(photo).translate;
      lift?.cancel();
      lift = photo.animate([
        {translate: resting},
        {translate: '0 -7px', offset: .4},
        {translate: hit.matches(':hover') && matchMedia('(hover: hover)').matches ? '0 -3px' : '0 0'}
      ], {duration: 270, easing: 'cubic-bezier(.2,.72,.3,1)'});
    });
  }

  function addOriginalAboutContents() {
    const pane = view.querySelector('.pane.about');
    if (!pane) return;
    const intro = view.querySelector('.study-intro br');
    const tagline = intro?.nextSibling;
    if (tagline?.nodeType === Node.TEXT_NODE) {
      const sentences = /^(.+?[.!?])\s+(.+)$/s.exec(tagline.textContent);
      if (sentences) {
        const fragment = document.createDocumentFragment();
        fragment.append(element('span', '', sentences[1]), document.createElement('br'), ' ');
        const clauses = sentences[2].split(/(?<=하고) (?=팀이 )/);
        clauses.forEach((clause, i) => {
          if (i) fragment.append(' ');
          fragment.append(element('span', 'tagline-clause', clause));
        });
        tagline.replaceWith(fragment);
      }
    }
    enablePortraitLift();
    const sticker = view.querySelector('img.blue-miner-sticker');
    if (sticker) {
      const entry = element('button', 'blue-miner-sticker helper-entry');
      entry.type = 'button';
      entry.setAttribute('aria-label', '포트폴리오 헬퍼에게 질문하기');
      entry.setAttribute('aria-haspopup', 'dialog');
      entry.setAttribute('aria-expanded', 'false');
      entry.setAttribute('aria-controls', 'miner-questions');
      sticker.replaceWith(entry);
      sticker.classList.remove('blue-miner-sticker');
      entry.append(sticker, element('span', 'helper-entry-label', '질문하기'));
    }
    pane.querySelector(':scope > .jump')?.remove();
    jumpObs?.disconnect();
    for (const chapter of pane.querySelectorAll(':scope > .doc-sec')) {
      chapter.classList.add('sky-section');
    }
    const education = pane.querySelector('[data-about-title="교육, 자격증"]');
    const activities = element('section', 'sky-section local-activities');
    activities.id = 'activities';
    activities.setAttribute('aria-labelledby', 'local-activities-title');
    const heading = element('h2', 'doc-title', '대외활동');
    heading.id = 'local-activities-title';
    activities.append(group('doc-head', heading), group('local-activity-list', ...activityItems()));
    const pair = group('local-records');
    if (education) {
      education.before(pair);
      pair.append(education, activities);
    } else pane.prepend(activities);
    // Keep a date range or model name on the same line without changing the source text.
    const phrases = /(\d{4}\.\d{2}(?:\.\d{2})?\s*~\s*(?:\d[\d.]*|현재)|GPT-6-Astra|Opus 5\.5|Fable 5\.2)/g;
    for (const label of pane.querySelectorAll('.sky-date, .skill-use')) {
      for (const node of [...label.childNodes]) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const parts = node.data.split(phrases);
        if (parts.length > 1) node.replaceWith(...parts.map((part, i) =>
          i % 2 ? element('span', 'local-phrase', part) : part));
      }
    }
    arrangeIntroductions(pane);
    arrangeTools(pane);
    arrangeWorkSteps(pane);
    pane.querySelectorAll('.study-ai-block > h3').forEach(heading => {
      const marker = element('span', 'local-title-mark');
      marker.append(...heading.childNodes);
      heading.append(marker);
    });
    const shell = pane.parentElement;
    shell.classList.add('local-about-shell');
    const index = contents(pane);
    shell.prepend(index);
    watch(index, pane);
    addEventListener('resize', spy);
  }

  const renderOriginal = renderPane;
  if (document.body.classList.contains('local-portfolio')) {
    renderPane = function () {
      if (spy) {
        removeEventListener('scroll', spy);
        removeEventListener('resize', spy);
        spy = undefined;
      }
      renderOriginal();
      addOriginalAboutContents();
      window.formatPortfolioProse(view, UNITS[curU].mids[curM].title);
    };
    addOriginalAboutContents();
    window.formatPortfolioProse(view, UNITS[curU].mids[curM].title);
    // The original router may have scrolled before the activity column was mounted.
    const anchor = location.hash.match(/^#0-0-(activities|\d+)$/);
    if (anchor) {
      requestAnimationFrame(() => {
        if (location.hash !== anchor[0]) return;
        const id = anchor[1] === 'activities' ? anchor[1] : 'd' + anchor[1];
        document.getElementById(id)?.scrollIntoView({block: 'start', behavior: 'instant'});
        spy?.();
      });
    }
    return;
  }
  renderPane = function () {
    if (spy) removeEventListener('scroll', spy);
    renderOriginal();
    const dock = document.getElementById('blue-launcher');
    if (curU === 0) {
      rebuild();
      document.getElementById('foot').before(dock);
    } else {
      document.querySelector('.nav').after(dock);
    }
  };
  route();
})();
