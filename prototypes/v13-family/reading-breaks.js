/* Authored turning points in the local reading layout, in chapter order.
   Each cue starts a new line only when it follows punctuation in the original copy. */
window.formatPortfolioProse = (() => {
  const cues = {
    '프로필': ['의도한 재미가 실제'],
    'Who’s Tail': [
      '대결 중에는 수비자', '고블린의 이동과', '캐릭터 모델은 구매한', '모션은 동작 시안을',
      '타깃의 꼬리를 빼앗으면', '생존자가 줄어 마지막',
      '처음에는 벗어날 기회를', '세 번째 진입부터', '시도 횟수와 배율은',
      '수비자가 대결 도중', '꼬리를 빼앗는 순간에는', '촬영용 테스트 실행',
      '수비자 화면에서는', '수비자 화면은 공격자의', '실행 화면에서 캐릭터가',
      '구매한 캐릭터 모델을', '동작별로 구매한', '동작을 다른 캐릭터의', '꼬리 잡기는 오른팔의',
      '꼬리는 장식에', '적용 과정에서 과하게', '꼬리 끝뿐 아니라', '다시 등장하거나',
      '이 검증에서 잡기 성공은', '벽에 가려지거나', '기존 방식은 약', '구현 담당자는',
      '기존 사거리, 뒤에서', '수정 전에는 10회', '별도로 진행한 기존', '이번 결과는 해당',
      '전화부스는 모델,', '기획 의도와 변경 근거는', '이후에는 유지할', '이 경험을 통해 시안을'
    ],
    '메이플 배틀 아레나': [
      '메커톤 수료 후', '무기마다 다른 공격', '유물은 선택한 효과가', '로비의 아웃게임 성장',
      '이동과 기본 공격은', '방향 전환과 대시, 각', '전투 한 번의 패배로',
      '넉백이나 후방 대시로', '3인과 2인 상황에서는', '패배 시 기본 피해는', '시간 초과 무승부는',
      '대시와 방향 전환에', '해당 라운드의 성장 상태를', '두 역할은 투입 목적이', '스킬 데이터에는',
      '2단 스킬의 후속', '직업별 고유 스킬을', '왼쪽에는 캐릭터 레벨을', '최고 레벨에서는',
      '무기 8종은 각각', '장기 육성의 목표가', '누적 능력치와 레벨별',
      '배정된 종류의 후보', '선택 스킬과 유물로', '매치 시작 시 여러 시퀀스',
      '설명은 Space', '이렇게 상황 인지', 'IDX는 단계 번호'
    ],
    '외(계인)노(동)자': [
      '외계인 택배회사에서', '무거운 상자는', '아래 컨셉 문서는',
      'EventData는 진행할', '시나리오와 대사도', '아래 데이터 뷰어는', 'DIALOG_TB의 Define',
      '효과를 서로 다르게', '현재 성능과 다음', '확인한 내용에 따라',
      '작업 숙련은 골드', '피로도는 미니게임을', '선택 화면에서 비용과',
      '결과 화면에는 기본', '1스테이지에서는', '트럭별 취급 주의', '테스트 집계에서 CH3는',
      '결과 화면인 급여', '아래 자료는 직군별로', '이후에는 “이 정보가'
    ],
    '극락가신당': [
      '저승에서 신당을', '일정 조정과 작업 요청이', '행동이 시작되는 조건과',
      '추적과 공격의 전환', '흥신소, 저승 재판소', 'A1의 벽은', '점프, 더블 점프',
      '첫 회의에서 시나리오', '한편 당시 영화', '이후 저를 포함한', '기존 기획을 유지할지',
      '새 아이디어를 바로', '그런데 아트 팀원이', '하지만 돌아보니', '그 기준을 바탕으로',
      '해상도 질문을 받고서야'
    ],
    '모션인식 포수 시뮬레이터': [
      '유저가 웹캠 앞에서', '처음에는 손동작으로', '아래 영상은 노션', '실제 포수가 손으로',
      '아래는 구종 제스처', '구종 입력과 위치 입력을', '진행 흐름은 위 문서에',
      'OpenCV의 KNN', '이후에는 웹캠 프레임을', '기획안과 야구장', '인식 프로그램은 구종과',
      '앞으로 번트와 파울처럼'
    ],
    'SOS — Sands of Sin (로그라이트 RPG 기획서)': [
      '적의 남은 수명을 빼앗아', '전투는 시간이 지나며', '저는 공동 기획을 바탕으로', '월드맵, UI 시안',
      '영화 「인 타임」', '팀 논의에서는', '한 번의 도전인', '시작 거점 캐러셀', '아래 이미지는 팀의',
      '플레이어는 HP가', '네 슬롯이 모두', '전투가 길어질수록', '‘이미 한 공격’과', '공격 기록과 예약 슬롯을',
      '플레이어는 공격 1', '4개 슬롯이 모두', '회피는 적의 공격을', '두 행동 모두', '게이지를 기다릴',
      '공격 1, 2, 3의 기본', '약점 후보는 정답', '정답이 2 →', '약점 커맨드에 성공하면',
      '공동 몬스터 기획에', '일반은 3개 중', '약점 성공은 추가', '적은 공격 패턴', '시뮬레이터에서는 기본',
      'TableDefine에서 컬럼', '뷰어에서 수식을', '탐욕은 금고', '몬스터와 플레이어 조건을',
      '긴급 행동과 상태이상은', '웹에서는 원본 엑셀', '사용 안내는 넓은 화면에서는',
      '저는 팀원의 몬스터', '플레이어가 직접 사용한', '약점을 추리한다는', '이 프로젝트에서는 전투가'
    ],
    '대외활동': ['팀 개발 프로젝트로', '조작 부담을 줄이면서도']
  };

  const activityClauses = ['성장 상태를 확인하며', '프로그래밍팀에는 동작 조건과', '캠프를 수료하고 실무과제'];

  function formatBlock(block, starts, clauses) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    const runs = [];
    let text = '';
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeName === 'BR') text += '\0';
      if (node.nodeType === Node.TEXT_NODE) {
        runs.push({node, offset: text.length});
        text += node.data;
      }
    }
    // Work backwards so splitting a text node cannot shift the remaining offsets.
    for (const match of [...text.matchAll(/[.!?,]\s+/gu)].reverse()) {
      const at = match.index + match[0].length;
      const candidates = match[0][0] === ',' ? clauses : starts;
      if (!candidates.some(start => text.startsWith(start, at))) continue;
      const run = runs.findLast(part => part.offset <= at);
      const offset = at - run.offset;
      let before = offset ? run.node.splitText(offset) : run.node;
      // Insert before opening emphasis or links, preserving their exact contents.
      while (before.parentNode !== block && !before.previousSibling) before = before.parentNode;
      const lineBreak = document.createElement('br');
      lineBreak.className = 'reading-break';
      before.before(lineBreak);
    }
  }

  return (root, title) => {
    const starts = cues[title];
    if (!starts) return;
    const clauses = title === '대외활동' ? activityClauses : [];
    const blocks = root.querySelectorAll('.doc :is(p, li, td, figcaption), .local-section-intro, .study-intro');
    for (const block of blocks) {
      if (!block.querySelector('p, li, td, figcaption')) formatBlock(block, starts, clauses);
    }
  };
})();
