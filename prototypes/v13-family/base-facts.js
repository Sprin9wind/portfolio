/* The first lesson's overview table is the source for the facts in each project. */
(() => {
  'use strict';
  const work = [
    {
      field: '주요 작업',
      source: '추격과 경계가 동시에 진행되는 플레이 구조, 꼬리 잡기 카메라 연출, 레퍼런스 기반 모션 제작, 전화부스와 꼬리 제작 및 적용',
      topics: [['추격과 경계의 플레이 구조',1],['꼬리 잡기 카메라 연출',3],['레퍼런스 기반 모션 제작',4],['전화부스와 꼬리 제작 및 적용',5]]
    },
    {
      field: '주요 기획',
      source: '전투 규칙, 라운드 매칭, 성장 시스템, 스킬과 무기, 아레나룸 UI',
      topics: [['전투 규칙과 라운드 매칭',1],['스킬 효과와 행동 조건',2],['캐릭터 성장과 아레나룸 UI',3],['무기 강화와 아레나룸 UI',4]]
    },
    {
      field: '담당',
      source: '미니게임 콘텐츠, 대화 시스템, 스킬 시스템, 스테이지 디자인, 난이도/재화 밸런스, 기타 시스템',
      topics: [['미니게임 콘텐츠',1],['대화 시스템',2],['스킬 시스템',3],['스테이지 디자인',4],['기타 시스템 (스테이터스와 일과)',5],['난이도와 재화 밸런스',6]]
    },
    {chapters:[1,2,3]},
    {chapters:[1,2,3]},
    {
      field: '작업 범위',
      source: '전투와 몬스터 공동 기획, 데이터 테이블 설계, 전투 UI 기획, 밸런스 시뮬레이터 제작',
      topics: [['전투 공동 기획',3],['몬스터 공동 기획',4],['데이터 테이블 설계',4],['전투 UI 기획',3],['밸런스 시뮬레이터 제작',5]]
    }
  ];
  const compact = text => text.replace(/\s+/g,' ').trim();
  const order = ['장르','플랫폼','목표 플랫폼','개발 기간','팀 규모','팀 구성','플레이 인원','플레이 목표'];
  const longFields = new Set(['제작 환경','기술','진행 상태','상태','출품 대회']);

  function tableFields(table) {
    if (!table || table.caption || table.querySelector('tfoot')) return null;
    const fields = [];
    for (const row of table.rows) {
      const cells = [...row.cells];
      if (cells.length !== 2 || cells.some(cell => cell.colSpan !== 1 || cell.rowSpan !== 1)) return null;
      const label = compact(cells[0].textContent);
      if (cells.every(cell => cell.tagName === 'TH')) {
        if (/^(항목|구분)$/.test(label) && compact(cells[1].textContent) === '내용') continue;
        return null;
      }
      if (!label || !cells[1].textContent.trim() || cells[0].children.length) return null;
      fields.push({label,cell:cells[1]});
    }
    return fields.length ? fields : null;
  }

  function readField({label,cell}, projectIndex) {
    const value = compact(cell.textContent);
    if (cell.children.length) return [[label, cell.cloneNode(true), true]];
    const parts = value.split(', ');
    if (label === '장르, 플랫폼' && parts.length === 2) return [['장르',parts[0]],['플랫폼',parts[1]]];
    if (label === '장르, 목표 플랫폼' && parts.length === 2) return [['장르',parts[0]],['목표 플랫폼',parts[1]]];
    if (label === '장르와 인원' && parts.length === 2) return [['장르',parts[0]],['플레이 인원',parts[1]]];
    if (label === '기간, 규모' && parts.length === 3 && /^기획자 \d+인팀 구성$/.test(parts[1]) && parts[2].endsWith(' 플레이 목표')) {
      return [['개발 기간',parts[0]],['팀 규모',parts[1].replace('인팀 구성','명')],['플레이 목표',parts[2].replace(' 플레이 목표','')]];
    }
    if (label === '인원, 기간' && parts.length === 2) return [['팀 규모',parts[0]],['개발 기간',parts[1]]];
    if (label === '기간, 팀 구성' && parts.length === 2) return [['개발 기간',parts[0]],['팀 구성',parts[1]]];
    if (label === '기간') return [['개발 기간',value]];
    if (projectIndex === 1 && label === '제작 플랫폼' && value === '메이플스토리 월드') {
      return [['플랫폼','PC, 모바일'],['제작 환경',value,true]];
    }
    if (label === '팀 구성' && value === '기획 1명 / 아트 1명 / 개발 2명') {
      return [['팀 규모','4명 (기획\u00a01, 아트\u00a01, 개발\u00a02)']];
    }
    return [[label,value,longFields.has(label) || value.length > 38 || (label === '역할' && value.length > 18)]];
  }

  function addField(doc, list, label, value, type) {
    const row = doc.createElement('div');
    const term = doc.createElement('dt');
    const dd = doc.createElement('dd');
    row.className = 'base-fact' + (type ? ' base-fact-' + type : '');
    if (!type && label === '개발 기간') row.classList.add('base-fact-period');
    term.textContent = label;
    if (value.nodeName === 'TD' || value.nodeName === 'TH') dd.append(...value.childNodes);
    else if (!type && typeof value === 'string') {
      // Keep dates and their qualifiers together while allowing a very narrow card to wrap inside each phrase.
      const phrases = /(\d{4}\.\d{2}(?:\.\d{2})?\s*~\s*(?:\d[\d.]*|현재|개발 중),?|\([^()]+\))/g;
      for (const [i,part] of value.split(phrases).entries()) {
        if (i % 2 === 0) dd.append(part);
        else {
          const phrase = doc.createElement('span');
          phrase.className = part.startsWith('(') ? 'base-fact-phrase base-fact-note' : 'base-fact-phrase';
          phrase.textContent = part;
          dd.append(phrase);
        }
      }
    }
    else dd.append(value);
    row.append(term,dd);
    list.append(row);
  }

  function workLinks(doc, project, index, config) {
    const links = doc.createElement('nav');
    links.setAttribute('aria-label','주요 작업 본문');
    links.className = 'base-work-links';
    const topics = config.topics || config.chapters?.map(i => [project.lessons[i]?.title.replace(/^\s*\d+[.)]\s*/,''),i]) || [];
    for (const [label,chapter] of topics) {
      if (!label || !project.lessons[chapter]) continue;
      const a = doc.createElement('a');
      a.className = 'base-work-link';
      a.href = '#1-' + index + '-' + chapter;
      a.textContent = label;
      links.append(a);
    }
    return links;
  }

  window.renderBaseFacts = function renderBaseFacts(project,pane,projectIndex) {
    const doc = pane.ownerDocument, tpl = doc.createElement('template');
    tpl.innerHTML = project.lessons[0]?.html || '';
    const fields = tableFields(tpl.content.querySelector('table')) || [];
    const config = work[projectIndex] || {};
    const links = workLinks(doc,project,projectIndex,config);
    const values = [];
    const labels = new Set(fields.map(row => row.label));
    if (projectIndex === 4 && !labels.has('장르') && tpl.content.textContent.includes('포수 체험 시뮬레이션')) {
      values.push(['장르','포수 체험 시뮬레이션']);
    }
    for (const field of fields) {
      // A revised source description or a formatted cell stays intact alongside the chapter shortcuts.
      if (field.label === config.field && !field.cell.children.length &&
          compact(field.cell.textContent) === config.source && links.children.length === config.topics.length) continue;
      values.push(...readField(field,projectIndex));
    }
    if (project.roles?.length && !['역할','담당','작업 범위'].some(label => labels.has(label))) {
      values.push(['담당 역할',project.roles.join(', '),true]);
    }
    const contextLabel = {1:'출품 대회',2:'소속',5:'기획 구분'}[projectIndex];
    if (contextLabel && project.projectType && !labels.has(contextLabel)) {
      values.push([contextLabel,project.projectType,longFields.has(contextLabel)]);
    }

    const section = doc.createElement('section'), heading = doc.createElement('h2'), list = doc.createElement('dl');
    section.className = 'base-facts';
    heading.id = 'base-project-overview';
    heading.textContent = '프로젝트 개요';
    section.setAttribute('aria-labelledby',heading.id);
    list.className = 'base-fact-grid';
    section.append(heading,list);
    if (links.children.length) values.push(['주요 작업',links,'work']);
    const rank = row => row[2] === 'work' ? 90 : row[2] ? 100 : (order.includes(row[0]) ? order.indexOf(row[0]) : 50);
    values.sort((a,b) => rank(a) - rank(b));
    for (const [label,value,type] of values) addField(doc,list,label,value,type === true ? 'wide' : type);
    const count = values.filter(row => !row[2]).length;
    list.dataset.count = count;
    list.style.setProperty('--fact-columns',Math.max(1,Math.min(count,5)));
    links.dataset.count = links.childElementCount;
    links.style.setProperty('--work-columns',links.childElementCount > 5 ? 3 : Math.max(1,links.childElementCount));

    // A second table with different values or new rich content must remain in the introduction.
    const displayed = pane.querySelector('#d0 .doc table');
    const liveFields = tableFields(displayed);
    if (fields.length && liveFields?.length === fields.length && liveFields.every((row,i) =>
      row.label === fields[i].label && row.cell.isEqualNode(fields[i].cell)
    )) displayed.remove();
    return section;
  };
})();
