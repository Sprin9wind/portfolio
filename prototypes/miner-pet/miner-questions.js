const helpQuestion = '어떤 도움을 받을 수 있나요?';
const examples = [
  helpQuestion,
  '너는 어떤 AI야?',
  '가볍게 풀 만한 퀴즈 하나 내줄래요?',
  'AI를 기획에 어떻게 활용했나요?'
];

const hosted = location.origin === 'https://sprin9wind.github.io';
const endpoint = new URL('/api/miner/ask', hosted ? 'https://portfolio-helper.harry5493.workers.dev' : location.origin);
// Both local preview addresses share one running model connector.
if (['127.0.0.1', 'localhost'].includes(location.hostname) && location.port === '8894') endpoint.port = '8895';

function isPortfolioRoute(hash) {
  if (typeof hash !== 'string') return false;
  const parts = /^#(\d+)(?:-(\d+)(?:-(\d+))?)?$/.exec(hash);
  if (!parts) return hash === '#0-0-activities';
  const [, unitIndex, groupIndex, lessonIndex] = parts;
  const unit = window.PORTFOLIO_UNITS?.[unitIndex];
  if (!unit || groupIndex === undefined) return Boolean(unit);
  const group = unit.mids?.[groupIndex];
  return Boolean(group && (lessonIndex === undefined || group.lessons?.[lessonIndex]));
}

export function createQuestionPanel(pet, workingSprite, setMining) {
  const panel = document.createElement('section');
  panel.className = 'miner-questions';
  panel.id = 'miner-questions';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'miner-question-title');
  panel.innerHTML = `
    <div class="miner-question-head">
      <h2 id="miner-question-title" tabindex="-1">포트폴리오 헬퍼</h2>
      <button type="button" class="miner-close" aria-label="질문창 닫기">×</button>
    </div>
    <div class="miner-question-body">
      <div class="miner-examples">
        <p>포트폴리오에서 궁금한 점을 묻거나 저와 가볍게 이야기해 보세요.</p>
        <h3 id="miner-example-title">예시 질문</h3>
        <div aria-labelledby="miner-example-title" role="group"></div>
      </div>
      <p class="miner-asked" hidden></p>
      <div class="miner-working" role="status" hidden><span class="miner-working-icon" aria-hidden="true"></span>답변을 준비중입니다.</div>
      <div class="miner-response" aria-live="polite" aria-atomic="true"></div>
      <div class="miner-topic-preview" hidden>
        <div class="miner-topic-options" role="group" aria-label="요약할 주제"></div>
        <p id="miner-topic-summary" aria-live="polite" aria-atomic="true"></p>
      </div>
      <div class="miner-sources" hidden></div>
      <button type="button" class="miner-examples-again" hidden>예시 질문 다시 보기</button>
    </div>
    <form class="miner-ask-form">
      <label for="miner-question-input" class="miner-sr-only">포트폴리오 질문, 최대 300자</label>
      <input id="miner-question-input" type="text" maxlength="300" placeholder="궁금한 점을 자유롭게 물어보세요" autocomplete="off" required>
      <button type="submit">질문하기</button>
    </form>`;
  document.body.append(panel);
  pet.setAttribute('aria-haspopup', 'dialog');
  pet.setAttribute('aria-controls', panel.id);
  pet.setAttribute('aria-expanded', 'false');

  const heading = panel.querySelector('h2');
  const closeButton = panel.querySelector('.miner-close');
  const body = panel.querySelector('.miner-question-body');
  const suggestions = panel.querySelector('.miner-examples');
  const asked = panel.querySelector('.miner-asked');
  const response = panel.querySelector('.miner-response');
  const preview = panel.querySelector('.miner-topic-preview');
  const options = preview.querySelector('.miner-topic-options');
  const summary = preview.querySelector('p');
  const working = panel.querySelector('.miner-working');
  working.querySelector('.miner-working-icon').append(workingSprite);
  const sources = panel.querySelector('.miner-sources');
  const again = panel.querySelector('.miner-examples-again');
  const form = panel.querySelector('form');
  const input = form.querySelector('input');
  const submit = form.querySelector('button');
  let lastQuestion = '';
  let lastAnswer = '';
  let lastRevision = '';
  let sourceDestination = '';
  let pending;
  let opener = pet;

  function reposition() {
    if (panel.hidden) return;
    const viewport = window.visualViewport;
    const width = viewport?.width ?? document.documentElement.clientWidth;
    const height = viewport?.height ?? innerHeight;
    const left = viewport?.offsetLeft ?? 0;
    const top = viewport?.offsetTop ?? 0;
    const margin = 12;
    panel.style.maxHeight = Math.max(0, height - margin * 2) + 'px';
    panel.style.maxWidth = Math.max(0, width - margin * 2) + 'px';
    const petRect = pet.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const maxX = left + width - panelRect.width - margin;
    const maxY = top + height - panelRect.height - margin;
    const beside = petRect.right + margin;
    const x = beside <= maxX ? beside : petRect.left - panelRect.width - margin;
    panel.style.left = Math.max(left + margin, Math.min(x, maxX)) + 'px';
    const y = width <= 600 ? maxY : petRect.bottom - panelRect.height;
    panel.style.top = Math.max(top + margin, Math.min(y, maxY)) + 'px';
  }
  function close(restoreFocus = true) {
    if (panel.hidden) return;
    panel.hidden = true;
    if (pending) setMining(false);
    pet.setAttribute('aria-expanded', 'false');
    document.querySelector('.helper-entry')?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) (opener.isConnected ? opener : pet).focus({preventScroll: true});
  }
  function open(trigger = pet) {
    opener = trigger;
    panel.hidden = false;
    if (pending) setMining(true);
    pet.setAttribute('aria-expanded', 'true');
    document.querySelector('.helper-entry')?.setAttribute('aria-expanded', 'true');
    reposition();
    // Let touch users read the suggestions before opening the on-screen keyboard.
    (matchMedia('(pointer: coarse)').matches ? heading : input).focus({preventScroll: true});
  }
  function toggle(trigger = pet) {
    if (panel.hidden) open(trigger);
    else close();
  }
  closeButton.addEventListener('click', () => close());
  document.addEventListener('keydown', event => {
    if (!panel.hidden && event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !panel.contains(event.target) && !pet.contains(event.target) &&
        !event.target.closest('.helper-entry')) close(false);
  });
  window.addEventListener('hashchange', event => {
    close(false);
    if (new URL(event.newURL).hash !== sourceDestination) reset();
    sourceDestination = '';
  });
  window.addEventListener('resize', reposition);
  window.visualViewport?.addEventListener('resize', reposition);
  window.visualViewport?.addEventListener('scroll', reposition);
  new ResizeObserver(reposition).observe(panel);

  function showSources(items) {
    sources.replaceChildren();
    sources.hidden = true;
    const hashes = new Set();
    for (const item of items) {
      if (!isPortfolioRoute(item?.hash) || typeof item.label !== 'string' || !item.label.trim() || hashes.has(item.hash)) continue;
      hashes.add(item.hash);
      const link = document.createElement('a');
      link.href = item.hash;
      link.textContent = item.label;
      const arrow = document.createElement('span');
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      link.append(arrow);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        const focusSource = () => requestAnimationFrame(() => {
          const section = item.hash.split('-')[2];
          const id = section === 'activities' ? 'activities' : section !== undefined ? 'd' + section : 'project-detail';
          const target = document.getElementById(id)?.querySelector('h1,h2') ?? document.querySelector('#view h1');
          if (target) {
            target.tabIndex = -1;
            target.focus({preventScroll: true});
            target.scrollIntoView({block: 'nearest'});
          }
        });
        close(false);
        if (location.hash === item.hash) focusSource();
        else {
          sourceDestination = item.hash;
          window.addEventListener('hashchange', focusSource, {once: true});
        }
      });
      sources.append(link);
    }
    if (hashes.size) {
      const label = document.createElement('p');
      label.textContent = '아래 버튼을 누르면 해당 본문으로 이동합니다.';
      sources.prepend(label);
      sources.hidden = false;
    }
  }

  function showHelpTopics() {
    options.replaceChildren();
    const lessons = window.PORTFOLIO_UNITS?.[0]?.mids?.[0]?.lessons || [];
    lessons.forEach((lesson, index) => {
      if (!['업무 방식', '업무에서의 AI 활용 방식'].includes(lesson.title)) return;
      const template = document.createElement('template');
      template.innerHTML = lesson.html || '';
      template.content.querySelectorAll('br').forEach(br => br.replaceWith(' '));
      const intro = Array.from(template.content.querySelectorAll('p, li'), el => el.textContent.trim())
        .find(text => text.length > 0);
      if (!intro) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = lesson.title === '업무 방식' ? '업무 방식' : 'AI 활용 방식';
      button.setAttribute('aria-controls', summary.id);
      button.addEventListener('click', () => {
        for (const option of options.children) {
          option.setAttribute('aria-pressed', String(option === button));
        }
        summary.textContent = intro.match(/^.*?[.!?。！？](?=\s|$)/s)?.[0] || intro;
        showSources([{hash: '#0-0-' + index, label: button.textContent + ' 본문 보기'}]);
      });
      options.append(button);
    });
    preview.hidden = !options.childElementCount;
    options.firstElementChild?.click();
  }

  async function ask(question) {
    if (pending || !question || question.length > input.maxLength) return;
    suggestions.hidden = true;
    preview.hidden = true;
    again.hidden = true;
    sources.replaceChildren();
    sources.hidden = true;
    asked.hidden = false;
    asked.textContent = question;
    body.scrollTop = 0;
    input.value = '';
    if (question.replace(/[?？.!]+$/, '') === helpQuestion.slice(0, -1)) {
      response.textContent = '제가 게임을 기획하는 과정과 AI를 활용한 경험을 소개해 드릴 수 있어요. 궁금한 개념을 물어보거나 가볍게 퀴즈를 요청하셔도 좋아요.';
      showHelpTopics();
      lastQuestion = '';
      lastAnswer = '';
      lastRevision = '';
      again.hidden = false;
      return;
    }
    const controller = new AbortController();
    pending = controller;
    submit.disabled = true;
    response.textContent = '';
    working.hidden = false;
    setMining(true);
    const timeout = setTimeout(() => controller.abort(), 65000);
    try {
      const result = await fetch(endpoint, {method: 'POST', headers: {'Content-Type':'application/json'},
        credentials: 'omit', signal: controller.signal,
        body: JSON.stringify({question, route: location.hash, previous: lastQuestion, previousAnswer: lastAnswer, previousRevision: lastRevision})});
      if (!result.ok) throw new Error('request failed');
      const data = await result.json();
      if (pending !== controller) return;
      if (typeof data.answer !== 'string' || !Array.isArray(data.sources)) throw new Error('invalid answer');
      response.textContent = data.mode === 'excerpt'
        ? '지금은 AI 답변을 받을 수 없어 관련 본문을 표시합니다.\n\n' + data.answer
        : data.answer;
      showSources(data.sources);
      lastQuestion = ['codex', 'openai', 'unanswered'].includes(data.mode) ? question : '';
      lastAnswer = lastQuestion ? data.answer.slice(0, 1200) : '';
      lastRevision = lastQuestion ? data.revision || '' : '';
      if (['excerpt', 'unavailable'].includes(data.mode) && !input.value) input.value = question;
    } catch {
      if (pending !== controller) return;
      response.textContent = '지금은 AI에 연결할 수 없습니다. 잠시 후 다시 질문해 주세요.';
      if (!input.value) input.value = question;
    } finally {
      clearTimeout(timeout);
      if (pending === controller) {
        working.hidden = true;
        setMining(false);
        pending = null;
        submit.disabled = false;
        again.hidden = false;
      }
    }
  }
  for (const question of examples) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = question;
    button.addEventListener('click', () => {
      heading.focus({preventScroll: true});
      ask(question);
    });
    suggestions.lastElementChild.append(button);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    ask(input.value.trim());
  });
  function reset() {
    pending?.abort();
    pending = null;
    working.hidden = true;
    setMining(false);
    submit.disabled = false;
    lastQuestion = '';
    lastAnswer = '';
    lastRevision = '';
    asked.hidden = true;
    response.textContent = '';
    preview.hidden = true;
    sources.hidden = true;
    again.hidden = true;
    suggestions.hidden = false;
    input.value = '';
  }
  again.addEventListener('click', () => {
    reset();
    suggestions.querySelector('button').focus({preventScroll:true});
    body.scrollTop = 0;
  });
  return {close, toggle, reposition};
}
