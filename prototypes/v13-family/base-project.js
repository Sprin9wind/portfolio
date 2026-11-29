// Reading view for the selected v13 prototype. All chapter content comes from the source page.
window.baseProjectReading = (() => {
  let controller, frame, stopAlignment, pinnedSection;
  const make = (tag,cls,text) => {
    const node=document.createElement(tag);
    if(cls) node.className=cls;
    if(text) node.textContent=text;
    return node;
  };
  function reset(){
    controller?.abort();
    stopAlignment?.();
    cancelAnimationFrame(frame);
    frame=0;
  }
  // Images in earlier chapters can gain height after opening a deep link. Keep the
  // selected heading in place until the reader starts their own navigation.
  function alignWhileLoading(target,layout){
    stopAlignment?.();
    pinnedSection=target.closest('.doc-sec');
    const events=new AbortController();
    let pending;
    const align=()=>{
      if(events.signal.aborted || !target.isConnected)return;
      cancelAnimationFrame(pending);
      pending=requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
    };
    const size=new ResizeObserver(align);
    for(const el of [layout,layout.previousElementSibling,document.querySelector('.nav'),...layout.querySelectorAll('.doc-sec')]){
      if(el)size.observe(el);
    }
    const stop=()=>{events.abort();size.disconnect();cancelAnimationFrame(pending);pinnedSection=null;};
    for(const type of ['pointerdown','touchstart','wheel','keydown','portfolio-look-switch']){
      window.addEventListener(type,stop,{capture:true,passive:true,signal:events.signal});
    }
    stopAlignment=stop;
    document.fonts.ready.then(align);
    align();
  }
  function cover(header, project, intro){
    const heading=header.querySelector('h1'), links=[...header.querySelectorAll(':scope > .links a')];
    let img=header.querySelector('.cover'), original;
    const first=intro.querySelector('.doc > :first-child');
    if(first?.matches('img') && first.getAttribute('src')===project.cover){
      img=first;
      original=make('a','bp-original','원본 보기 ↗');
      original.href=img.src;original.target='_blank';original.rel='noopener';
      original.setAttribute('aria-label',project.title+' 대표 이미지 원본 보기 (새 탭)');
    }
    if(!img && project.cover){img=make('img');img.src=project.cover;}
    if(img){
      img.className='bp-image';img.alt='';img.loading='eager';img.fetchPriority='high';
    }
    const words=make('div','bp-title');
    const tag=project.lessons[0]?.tag;
    if(tag && tag!=='개요')words.append(make('span','bp-status',tag));
    words.append(heading);
    if(project.summary)words.append(make('p','bp-summary',project.summary));
    const actions=make('div','bp-actions');
    if(intro.querySelector('.vid-player, a.vid')){
      const video=make('button','btn bp-video-link','플레이 영상 보기');
      video.type='button';
      video.addEventListener('click',()=>{
        const player=intro.querySelector('.vid-player iframe');
        if(!player)return;
        alignWhileLoading(player,intro.parentElement);
        player.focus({preventScroll:true});
      });
      actions.append(video);
    }
    actions.append(...links);
    if(actions.childElementCount)words.append(actions);
    header.className='bp-cover';header.replaceChildren();
    if(img)header.append(img);
    header.append(words);if(original)header.append(original);
    return header;
  }
  function contents(project,index,sections){
    const rail=make('aside','bp-rail');
    const listLink=make('a','bp-back','← 프로젝트 목록');listLink.href='#1';
    const title=make('h2','bp-nav-title','프로젝트 목차');title.id='bp-nav-title';
    const toggle=make('button','bp-toggle','프로젝트 목차');
    const current=make('span','bp-current');
    toggle.type='button';toggle.setAttribute('aria-controls','bp-nav');toggle.setAttribute('aria-expanded','false');toggle.append(current);
    const nav=make('nav','bp-nav');nav.id='bp-nav';nav.setAttribute('aria-label','프로젝트 목차');
    const items=sections.map((section,i)=>{
      const label=project.lessons[i].title, parts=label.match(/^(\d+)\.\s*(.*)/);
      const item=make('a');item.href='#1-'+index+'-'+i;
      const number=make('span','bp-number',parts?parts[1].padStart(2,'0'):i===0?'◇':String(i).padStart(2,'0'));
      number.setAttribute('aria-hidden','true');
      item.append(number,make('span','bp-label',parts?parts[2]:label));nav.append(item);
      return item;
    });
    const setActive=i=>{
      if(items[i].hasAttribute('aria-current'))return;
      items.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
      current.textContent=items[i].lastChild.textContent;
    };
    const close=()=>toggle.setAttribute('aria-expanded','false');
    toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
    rail.addEventListener('keydown',e=>{if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus();}});
    rail.addEventListener('focusout',e=>{if(!rail.contains(e.relatedTarget))close();});
    nav.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(!a || e.button!==0 || e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
      e.preventDefault();close();
      if(location.hash!==a.hash)history.pushState(null,'',a.hash);
      if(document.body.hasAttribute('data-v13-base')) document.body.setAttribute('data-v13-detail','');
      const i=items.indexOf(a),section=sections[i];
      section.scrollIntoView({block:'start',behavior:'instant'});setActive(i);
      alignWhileLoading(section,rail.parentElement);
      const head=section.querySelector('h1,h2');
      if(head){head.tabIndex=-1;head.focus({preventScroll:true});}
    });
    const hashSection=Number(location.hash.split('-')[2]);
    setActive(Number.isInteger(hashSection)&&sections[hashSection]?hashSection:0);
    rail.append(listLink,title,toggle,nav);
    const stickyHeader=document.querySelector('.nav');
    function update(){
      frame=0;
      const pinned=sections.indexOf(pinnedSection);
      if(pinned>=0){setActive(pinned);return;}
      const mobile=toggle.offsetHeight>0;
      const edge=stickyHeader.getBoundingClientRect().bottom+(mobile?toggle.offsetHeight+12:0)+28;
      let target=0;
      for(let i=1;i<sections.length;i++){if(sections[i].getBoundingClientRect().top>edge)break;target=i;}
      setActive(target);
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update);};
    controller=new AbortController();
    window.addEventListener('scroll',queue,{passive:true,signal:controller.signal});
    window.addEventListener('resize',queue,{passive:true,signal:controller.signal});
    return rail;
  }
  function mountContents(layout,project,index){
    const sections=[...layout.querySelectorAll('.doc-sec')];
    if(!sections.length)return;
    layout.prepend(contents(project,index,sections));
    const parts=location.hash.slice(1).split('-');
    if(parts[0]==='1' && Number(parts[1])===index && parts.length>=2){
      const target=parts.length===2?layout.querySelector('#project-detail'):sections[Number(parts[2])];
      if(target)alignWhileLoading(target,layout);
    }
  }
  function mountIntroduction(pane,project,index){
    const header=pane.querySelector('#project-detail'), intro=pane.querySelector('#d0');
    if(!header||!intro)return;
    const media=header.querySelector(':scope > .vid-row');
    if(media)intro.querySelector('.doc').before(media);
    const facts=window.renderBaseFacts(project,pane,index);
    intro.classList.add('bp-intro');
    intro.prepend(cover(header,project,intro),facts);
  }
  function mount(pane,project,index){
    const sections=[...pane.querySelectorAll(':scope > .doc-sec')];
    if(!sections.length)return;
    mountIntroduction(pane,project,index);
    const layout=make('div','bp-layout'), pages=make('div','bp-pages');
    pages.append(...sections);layout.append(pages);pane.append(layout);
    mountContents(layout,project,index);
  }
  return {mount,mountIntroduction,mountContents,reset};
})();
