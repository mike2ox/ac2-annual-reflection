(() => {
  'use strict';
  const KEY = 'twelve-months-draft-lesson-v1';
  const COLORS = ['#c9e9e6','#e7d6ee','#efe8bd','#deddf4','#f3dfc4','#d9ddd6','#d5e6cd','#efd6d1'];
  const CARD_DESIGNS = [
    {id:'blossom',name:'꽃과 금박',color:'#fcf9f2'},
    {id:'ink',name:'연필 식물',color:'#f7f6f2'},
    {id:'forest',name:'숲의 가장자리',color:'#fafbf5'},
    {id:'celestial',name:'밤하늘',color:'#eaeaf0'},
    {id:'wave',name:'파도',color:'#f5f9f9'},
    {id:'collage',name:'도형 콜라주',color:'#f7f1df'},
    {id:'deco',name:'아르데코 햇살',color:'#faf1e7'},
    {id:'land-blossom',name:'꽃과 금박',color:'#fbf8f0'},
    {id:'land-ink',name:'연필 식물',color:'#f6f5f1'},
    {id:'land-forest',name:'숲의 가장자리',color:'#f6faf5'},
    {id:'land-celestial',name:'밤하늘',color:'#e9eaf2'},
    {id:'land-wave',name:'파도',color:'#f4f9f9'},
    {id:'land-collage',name:'도형 콜라주',color:'#f7f1df'},
    {id:'land-deco',name:'아르데코 햇살',color:'#faf1e7'}
  ];
  const STEPS = ['시작','기억 쓰기','세 장 고르기','보관박스','시작 카드'];
  const CARD_SIZES = {'3x5':{label:'3 × 5인치',long:127,short:76.2},'140x105':{label:'140 × 105mm',long:140,short:105}};
  const designsFor = orientation => CARD_DESIGNS.filter(design=>design.id.startsWith('land-')===(orientation==='landscape'));
  const printDimensions = () => {const size=CARD_SIZES[state.printSize];return state.orientation==='landscape'?{width:size.long,height:size.short}:{width:size.short,height:size.long}};
  const orientDesign = (design,orientation) => design==='plain'?'plain':orientation==='landscape'?(design.startsWith('land-')?design:`land-${design}`):design.replace(/^land-/, '');
  const TIMER_PRESETS = {first:[0,30,10,7,12],experienced:[0,22,8,5,10]};
  const $ = (s) => document.querySelector(s);
  const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const id = () => typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `card-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const randomDesign = cards => {
    const choicesForOrientation=designsFor(state.orientation);
    const counts=choicesForOrientation.map(design=>cards.filter(card=>card.design===design.id).length);
    const least=Math.min(...counts),choices=choicesForOrientation.filter((_,i)=>counts[i]===least);
    return choices[Math.floor(Math.random()*choices.length)];
  };
  const designOf = card => CARD_DESIGNS.find(design=>design.id===card.design);
  const skin = card => card.design==='plain'?'':`design-art design-${card.design}`;
  const luminance = hex => {const rgb=(hex||'#ffffff').match(/[a-f\d]{2}/gi)?.slice(0,3).map(v=>{const x=parseInt(v,16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4})||[1,1,1];return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
  const artSurfaces=new Map();
  const textSurface = card => {
    if(card.design==='plain')return {surface:'transparent',ink:luminance(card.color)>.22?'#26443f':'#fffaf0'};
    const color=artSurfaces.get(card.design)||card.color;
    return {surface:color,ink:luminance(color)>.22?'#26443f':'#fffaf0'};
  };
  const panelOff = card => card.design==='plain'||!card.textBg?'text-panel-off':'';
  const cardStyle = card => {const {surface,ink}=textSurface(card);return `--card-color:${card.color};--text-surface:${surface};--text-ink:${ink};${card.design==='plain'?'':`--card-art:url('card-art/${card.design}.svg');`}`};
  async function sampleArtColors(){
    for(const design of CARD_DESIGNS){
      try{
        const image=new Image();image.src=`card-art/${design.id}.svg`;await image.decode();
        const canvas=document.createElement('canvas');canvas.width=48;canvas.height=68;
        const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0,48,68);
        const data=context.getImageData(0,0,48,68).data,linear=[0,0,0];let weight=0;
        for(let i=0;i<data.length;i+=4){const alpha=data[i+3]/255;if(!alpha)continue;weight+=alpha;for(let c=0;c<3;c++){const v=data[i+c]/255;linear[c]+=alpha*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)}}
        const rgb=linear.map(sum=>{const v=sum/weight;return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))});
        const color='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
        artSurfaces.set(design.id,color);
        document.querySelectorAll(`.design-art.design-${design.id}`).forEach(el=>{el.style.setProperty('--text-surface',color);el.style.setProperty('--text-ink',textSurface({design:design.id}).ink)});
      }catch(error){console.warn('카드 이미지의 대표 색을 읽지 못했습니다.',design.id,error)}
    }
  }
  const cleanCard = (card={}) => {
    const design=designOf(card)?.id||'plain';
    const plainColor=COLORS.includes(card.plainColor)?card.plainColor:COLORS.includes(card.color)?card.color:COLORS[Math.floor(Math.random()*COLORS.length)];
    return {id:String(card.id||id()),month:Number(card.month)||0,front:String(card.front||card.title||''),subtitle:String(card.subtitle||''),back:String(card.back||''),promise:String(card.promise||''),design,plainColor,color:design==='plain'?plainColor:designOf({design}).color,tilt:Number(card.tilt)||0,textBg:card.textBg!==false};
  };
  const cleanNext = card => {const base=cleanCard(card);return {...base,title:String(card.title||''),subtitle:String(card.subtitle||''),detail:String(card.detail||'')}};
  const starter = () => ({version:1,year:new Date().getFullYear(),experience:'first',step:0,maxStep:0,month:0,cards:[],nextCards:[],activeNextId:null,activeId:null,side:'front',selectedIds:[],orientation:'portrait',printSize:'3x5',theme:'pastel',shuffled:false,deckVersion:2,sealed:false,intro:'',timerPreset:'first',timerMinutes:null,timer:null});
  let state;
  try { const raw=JSON.parse(localStorage.getItem(KEY)); state=raw&&raw.version===1&&Array.isArray(raw.cards)?{...starter(),...raw,deckVersion:raw.deckVersion||1,cards:raw.cards.map(cleanCard),nextCards:Array.isArray(raw.nextCards)?raw.nextCards.map(cleanNext):[]}:starter(); } catch { state=starter(); }
  if(state.deckVersion!==2){state.shuffled=false;state.deckVersion=2}
  if (state.cards.length===1 && !state.cards[0].front && !state.cards[0].back && !state.cards[0].promise && !state.selectedIds?.length) state.cards=[];
  state.activeId=state.cards.some(c=>c.id===state.activeId)?state.activeId:(state.cards[0]?.id||null);
  if(!state.nextCards.length&&state.cards.some(c=>c.promise.trim()))state.nextCards=state.selectedIds.map(cid=>state.cards.find(c=>c.id===cid)).filter(Boolean).map(c=>cleanNext({title:c.promise,design:c.design,plainColor:c.plainColor}));
  state.nextCards=state.nextCards.slice(0,3);
  state.activeNextId=state.nextCards.some(c=>c.id===state.activeNextId)?state.activeNextId:(state.nextCards[0]?.id||null);
  state.selectedIds=(state.selectedIds||[]).filter(cid=>state.cards.some(c=>c.id===cid)).slice(0,3);
  state.orientation='portrait';for(const card of [...state.cards,...state.nextCards]){card.design=orientDesign(card.design,'portrait');card.color=designOf(card)?.color||card.plainColor}if(!CARD_SIZES[state.printSize])state.printSize='3x5';
  state.step=Math.min(4,Math.max(0,Number(state.step)||0));if(state.step===3)state.step=2; state.maxStep=Math.max(state.step,Math.min(4,Number(state.maxStep)||0));
  if(!['first','experienced','custom'].includes(state.timerPreset))state.timerPreset=state.experience==='experienced'?'experienced':'first';
  if(!Array.isArray(state.timerMinutes)||state.timerMinutes.length!==5)state.timerMinutes=[...(TIMER_PRESETS[state.timerPreset]||TIMER_PRESETS.first)];
  state.timerMinutes=state.timerMinutes.map((n,i)=>i===0?0:Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=240?Number(n):TIMER_PRESETS.first[i]);
  if(!state.timer||state.timer.step!==state.step||!Number.isFinite(state.timer.remainingMs))state.timer={step:state.step,remainingMs:state.timerMinutes[state.step]*60000,running:false,endsAt:null};
  if(state.timer.running&&Number.isFinite(state.timer.endsAt))state.timer.remainingMs=Math.max(0,state.timer.endsAt-Date.now());
  state.timer.running=false;state.timer.endsAt=null;
  let showWelcome=true, detailId=null, designTargetId=null, deletedCard=null, settingsOpen=false, replacing=false, resultFlipped=new Set(), promiseFlipped=new Set(), toastTimer, drag=null, suppressClick=false, isMoving=false;
  const active=()=>state.cards.find(c=>c.id===state.activeId)||state.cards[0];
  const chosen=()=>state.selectedIds.map(cid=>state.cards.find(c=>c.id===cid)).filter(Boolean);
  const hasRecord=()=>state.cards.some(c=>c.front.trim()||c.subtitle.trim()||c.back.trim())||state.nextCards.some(c=>c.title.trim()||c.subtitle.trim()||c.detail.trim())||state.selectedIds.length>0;
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));const b=$('#save-error');if(b)b.hidden=true}catch{const b=$('#save-error');if(b)b.hidden=false}}
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3200)}
  function resetTimer(step=state.step){state.timer={step,remainingMs:state.timerMinutes[step]*60000,running:false,endsAt:null,started:false};save();updateTimerUI()}
  function updateTimerUI(){
    const display=$('#timer-display'),button=$('#timer-toggle'),controls=$('#timer-controls');
    if(!display||!button)return;
    controls.hidden=showWelcome||state.sealed||state.step===0;
    if(controls.hidden)return;
    const seconds=Math.ceil(Math.max(0,state.timer.remainingMs)/1000);
    display.textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
    button.innerHTML=state.timer.running?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'; const reset=$('#timer-reset');reset.style.visibility=state.timer.started||state.timer.remainingMs<state.timerMinutes[state.step]*60000?'visible':'hidden';reset.disabled=reset.style.visibility==='hidden';
    button.setAttribute('aria-label',`타이머 ${state.timer.running?'일시정지':seconds===0?'다시 시작':'시작'}`);
    controls.classList.toggle('timer-running',state.timer.running);
  }
  function tickTimer(){
    if(!state.timer.running||state.sealed)return;
    state.timer.remainingMs=Math.max(0,state.timer.endsAt-Date.now());
    if(state.timer.remainingMs===0){state.timer.running=false;state.timer.endsAt=null;save();toast(`${STEPS[state.step]} 시간이 끝났어요. 천천히 마무리해도 괜찮아요.`)}
    updateTimerUI();
  }
  function nextStep(n){if(n===3)n=4;if(n===0){showWelcome=true;render();$('#app').focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'});return}if(n>state.step){if(state.step===1&&state.cards.filter(c=>c.front.trim()).length<3)return toast(`사건을 적은 카드가 ${3-state.cards.filter(c=>c.front.trim()).length}장 더 필요해요.`);if(state.step===2&&state.selectedIds.length!==3)return toast('올해 간직할 세 장을 골라 주세요.');}showWelcome=false;state.sealed=false;state.step=n;state.maxStep=Math.max(state.maxStep,n);resetTimer(n);render();$('#app').focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'})}
  function preview(text){const value=String(text||'').trim();return esc(value.length>120?value.slice(0,120)+'…':value)}
  function detailButton(c){return `<button class="card-detail-button" type="button" data-action="detail" data-id="${esc(c.id)}">자세히 보기</button>`}
  function cardFace(c,side,opts={}){
    const front=side==='front';const text=front?c.front:c.back;
    return `<span class="card-meta">${opts.lesson?`배움 ${opts.index+1} · `:''}${c.month?`${c.month}월`:'시기 미정'}</span><span class="card-title">${preview(text)|| (front?'기억을 적어 주세요':'이 경험이 남긴 의미는?')}</span>${opts.lesson?`<span class="card-text">${preview(c.front)}</span>`:''}${opts.compact?`<span class="card-bottom"><span>${front?'앞면 · 사건':'뒷면 · 의미'}</span></span>`:''}`;
  }
  function smallCard(c,action,extra=''){
    const selected=extra.includes('slot-card');
    return `<div class="memory-card mini-card ${panelOff(c)} ${state.theme==='cream'?'cream':''} ${skin(c)} ${extra}" style="${cardStyle(c)}--tilt:${c.tilt}deg" data-action="${action}" data-id="${esc(c.id)}" tabindex="0" role="button" aria-label="${esc((c.month?c.month+'월 ':'')+(selected?(c.back||c.front):(c.front||'빈 카드')))}">${cardFace(c,selected?'back':'front',{compact:!selected,lesson:selected,index:state.selectedIds.indexOf(c.id)})}${action==='select'&&c.back?`<span class="card-text">${preview(c.back)}</span>`:''}${detailButton(c)}</div>`;
  }
  function designPicker(c){
    const choices=[...designsFor(state.orientation),{id:'plain',name:'기존 색지',color:c.plainColor}];
    return `<p class="design-picker-label">카드 디자인 · 새 카드는 무작위로 골라집니다</p><div class="design-picker" role="group" aria-label="이 카드의 디자인 선택">${choices.map(design=>`<button type="button" class="design-choice ${design.id==='plain'?'':`design-${design.id}`}" style="--card-color:${design.color}" data-action="design" data-design="${design.id}" aria-pressed="${c.design===design.id}" aria-label="${design.name}" title="${design.name}"><span class="swatch" aria-hidden="true"></span><span class="choice-name">${design.name}</span></button>`).join('')}</div>`;
  }
  function footer(back,next,nextLabel,disabled=false){return `<div class="stage-footer"><button class="text-btn inverse" data-action="step" data-step="${back}">← ${STEPS[back]}</button><div class="button-row"><button class="primary-btn" data-action="step" data-step="${next}" ${disabled?'disabled':''}>${nextLabel} →</button></div></div>`}
  function shuffleButton(gathered){
    const icon=gathered?'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>':'<path d="m7 4 12 8-12 8z"/>';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>`;
  }
  function shuffleView(){
    const positions=[[-85,-22,-3],[-85,22,2],[-5,-44,2],[-5,0,-2],[-5,44,2],[75,-70,-2],[75,-35,3],[75,0,-2],[75,35,2],[75,70,-3]];
    const demoCards=positions.map(([x,y,r],i)=>`<i data-x="${x}" data-y="${y}" data-r="${r}" style="--x:${x}px;--y:${y}px;--r:${r}deg;--color:${COLORS[i%COLORS.length]}"></i>`).join('');
    const strokes=['M14 39 C22 31 31 47 39 39 S56 31 65 39 S82 47 92 39','M14 62 C24 54 31 70 43 62 S62 54 73 62 S88 68 98 62','M14 85 C23 77 30 93 41 85 S60 77 70 85 S83 90 92 85','M14 108 C22 100 31 116 41 108 S58 101 69 108'];
    return `<section class="main-panel stage stage-intro"><div class="stage-head"><h1 class="heading serif">한 해를 돌아보고, 다음 해를 설계하자</h1><p class="subhead">올해의 장면에서 배움을 찾고, 내년의 시작을 카드로 남겨 보세요.</p></div><div class="flow-demo" aria-label="달력을 보고 글씨를 쓰고, 교훈 카드를 펼친 뒤 세 장을 고르는 과정"><div class="flow-scene flow-write-scene"><div class="flow-phone"><div class="phone-speaker"></div><div class="phone-month">12월 <span>▦</span></div><div class="phone-days">${Array.from({length:21},(_,i)=>`<i class="${[3,8,13,18].includes(i)?'marked':''}">${i+1}</i>`).join('')}</div></div><div class="flow-paper"><svg viewBox="0 0 110 130" aria-hidden="true">${strokes.map((d,i)=>`<path class="stroke stroke-${i+1}" pathLength="100" d="${d}"/>`).join('')}<g class="writing-tip"><path d="M0 0 L-3.5 -5.5 L10 -22.5 L15 -18.5 L1.5 -1 Z" fill="#e5b65e" stroke="#314b43" stroke-width="1.1" stroke-linejoin="round"/><path d="M10 -22.5 L13 -26 L18 -22 L15 -18.5 Z" fill="#de9b9a" stroke="#314b43" stroke-width="1.1"/><path d="M8.8 -21 L14 -17" stroke="#785c3d" stroke-width="1"/><path d="M0 0 L-3.5 -5.5 L1.5 -1 Z" fill="#f9e3b2"/><path d="M0 0 L-.9 -1.3 L.5 -.7 Z" fill="#293e39"/></g></svg></div><span class="flow-caption">자료를 보며 기록하기</span></div><div class="flow-scene flow-order"><div class="flow-cards">${demoCards}</div><span class="flow-caption">교훈을 순서대로 놓기</span></div><div class="flow-scene flow-pick"><div class="flow-cards">${demoCards}</div><span class="flow-caption">가장 중요한 세 장 고르기</span></div></div><div class="stage-bottom welcome-actions">${hasRecord()?`<div class="welcome-record"><p>${state.sealed?'완료한 기록':'작성 중인 기록'} · 기억 카드 ${state.cards.filter(c=>c.front.trim()).length}장</p><div class="welcome-buttons"><button class="primary-btn" data-action="resume-record">이어서 하기</button><button class="secondary-btn light" data-action="new-record">새 기록 시작</button></div><small>새 기록을 시작하면 현재 기록을 JSON 파일로 백업합니다.</small></div>`:`<button class="primary-btn" data-action="new-record">새 기록 시작 →</button>`}<button class="welcome-import" data-action="import">JSON 백업 불러오기</button><input id="import-file" type="file" accept="application/json,.json" hidden></div></section>`;
  }
  function mountIntroAnimations(){
    if(!showWelcome)return;
    const order=[4,1,8,2,7,0,9,5,3,6],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.flow-order .flow-cards i').forEach((card,i)=>{
      const target=`translate(${card.dataset.x}px,${card.dataset.y}px) rotate(${card.dataset.r}deg)`;
      if(reduced){card.style.transform=target;return}
      const start=.06+order.indexOf(i)*.055,end=start+.075;
      card.animate([{offset:0,transform:'translate(0px,-104px) rotate(0deg)'},{offset:start,transform:'translate(0px,-104px) rotate(0deg)'},{offset:end,transform:target},{offset:.77,transform:target},{offset:.86,transform:'translate(0px,-104px) rotate(0deg)'},{offset:1,transform:'translate(0px,-104px) rotate(0deg)'}],{duration:10500,iterations:Infinity,easing:'linear'});
    });
    document.querySelectorAll('.flow-pick .flow-cards i').forEach((card,i)=>{
      const target=`translate(${card.dataset.x}px,${card.dataset.y}px) rotate(${card.dataset.r}deg)`;
      card.style.transform=target;
      if(reduced&&[0,1,2].includes(i))card.style.transform=`translate(${card.dataset.x}px,${Number(card.dataset.y)-30}px) rotate(${card.dataset.r}deg)`;
      if(reduced||![0,1,2].includes(i))return;
      const raised=`translate(${card.dataset.x}px,${Number(card.dataset.y)-30}px) rotate(${card.dataset.r}deg)`;
      card.animate([{offset:0,transform:target},{offset:.63,transform:target},{offset:.7,transform:raised},{offset:.86,transform:raised},{offset:.95,transform:target},{offset:1,transform:target}],{duration:10500,iterations:Infinity,easing:'linear'});
    });
  }
  function editCard(){
    const c=active();
    if(!c)return `<div class="empty-memory"><div class="empty-card-outline" aria-hidden="true">＋</div><p>아직 카드가 없어요.<br>가장 먼저 떠오르는 한 장면부터 시작해 보세요.</p><button class="outline-gold" data-action="add">첫 카드 꺼내기</button></div>`;
    const trash=`<button class="corner-icon trash" data-action="delete" aria-label="이 카드 버리기" title="이 카드 버리기" ${state.cards.length===1?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5"/></svg></button>`;
    const face=side=>`<section class="flip-face ${side}" ${state.side===side?'':'inert'}><div class="face-top"><span>${side==='front'?'사건':'교훈'} · ${c.month?c.month+'월':'시기 미정'}</span>${trash}</div>${side==='front'?`<div class="next-front ${c.subtitle.trim()?'':'title-only'}"><strong>${esc(c.front||'제목을 적어 주세요')}</strong>${c.subtitle.trim()?`<span>${esc(c.subtitle)}</span>`:''}</div>`:`<div class="next-detail">${esc(c.back||'이 사건에서 얻은 교훈 하나를 적어 주세요')}</div>`}<div class="face-bottom"><button class="corner-icon flip ${side==='front'&&!c.back.trim()?'wiggle':''}" data-action="flip-edit" aria-label="${side==='front'?'뒷면 보기':'앞면 보기'}">↻</button></div></section>`;
    return `<div class="active-card-wrap"><div class="month-row" role="group" aria-label="카드의 달">${Array.from({length:12},(_,i)=>`<button class="month-btn ${c.month===i+1?'active':''}" data-action="month" data-month="${i+1}">${i+1}월</button>`).join('')}</div><div class="large-card flip-scene ${panelOff(c)} ${state.theme==='cream'?'cream':''} ${skin(c)} ${state.side==='back'?'flipped':''}" style="${cardStyle(c)}"><div class="flip-inner">${face('front')}${face('back')}</div></div><div class="memory-fields next-fields"><label>제목 <span>필수</span><input data-card-id="${esc(c.id)}" data-card-field="front" value="${esc(c.front)}" placeholder="올해 기억에 남는 사건"></label><label>부제 <span>선택</span><textarea data-card-id="${esc(c.id)}" data-card-field="subtitle" placeholder="사건을 조금 더 설명하고 싶다면">${esc(c.subtitle)}</textarea></label><label>뒷면 · 교훈 <span>선택</span><textarea data-card-id="${esc(c.id)}" data-card-field="back" placeholder="이 사건에서 얻은 교훈 하나는?">${esc(c.back)}</textarea></label></div>${designPicker(c)}<button class="surface-toggle" data-action="text-bg" data-id="${esc(c.id)}" aria-pressed="${c.textBg}">글자 배경 ${c.textBg?'켜짐':'꺼짐'}</button><div class="lesson-action"><span>같은 사건에서 교훈이 더 떠올랐나요?</span><button class="duplicate-card" data-action="duplicate-lesson"><b aria-hidden="true">▣＋</b><span>사건 복사해 새 교훈 쓰기</span></button></div></div>`;
  }
  function memoryView(){const filled=state.cards.filter(c=>c.back.trim()).length;return `<section class="main-panel stage"><div class="stage-head"><h1 class="heading serif">기억 카드를 씁니다</h1><p class="subhead">제목에 사건을, 뒷면에 교훈 하나를 적어 주세요. 같은 사건에서 다른 교훈이 떠오르면 카드를 복사해 기록할 수 있어요.</p></div>${editCard()}<div class="hand-zone"><div class="hand-heading"><span>카드 ${state.cards.length}장 · 뒷면 ${filled}장</span><button class="sample-link" data-action="samples">예시로 체험하기</button></div><div class="hand-strip">${state.cards.map(c=>smallCard(c,'edit',c.id===state.activeId?'active':'')).join('')}<button class="add-tile" data-action="add"><b>＋</b><span>새 카드</span></button></div></div>${footer(0,2,'드래프트')}</section>`}
  function draftView(){const available=state.cards.filter(c=>c.front.trim());return `<section class="main-panel stage"><div class="stage-head"><h1 class="heading serif">세 장만 남깁니다</h1><p class="subhead">올해 간직할 세 장을 고르세요. 고르지 않은 카드도 아래에서 다시 살펴보거나 선택을 바꿀 수 있어요.</p></div><div class="draft-slots">${Array.from({length:3},(_,i)=>{const c=chosen()[i];return `<div class="draft-slot ${c?'filled':''}" data-slot="${i}">${c?smallCard(c,'deselect',`slot-card color-${i}`):`<span>${i+1}</span>`}</div>`}).join('')}</div><div class="draft-hand">${available.filter(c=>!state.selectedIds.includes(c.id)).map(c=>smallCard(c,'select','fan-card')).join('')}</div><p class="draft-help">카드를 누르거나 빈칸으로 끌어 옮기세요 · 선택한 카드를 누르면 돌아갑니다</p>${footer(1,4,'시작 카드',state.selectedIds.length!==3)}</section>`}
  function graveyardView(){
    const discarded=state.cards.filter(c=>c.front.trim()&&!state.selectedIds.includes(c.id));
    return `<section class="main-panel stage"><div class="stage-head"><h1 class="heading serif">보관한 카드를 한 번 더 봅니다</h1><p class="subhead">보관박스의 카드가 더 마음에 남는다면 교체하세요. 선택하지 않은 기억도 올해의 일부입니다.</p></div><div class="grave-selected ${replacing?'choosing-swap':''}">${chosen().map((c,i)=>`<div class="memory-card grave-card ${state.theme==='cream'?'cream':''} ${skin(c)} ${replacing?'swap-target':''}" style="${cardStyle(c)}--tilt:0deg" ${replacing?`data-action="swap" data-index="${i}" tabindex="0" role="button" aria-label="${i+1}번 카드와 교체"`:''}><span class="card-meta">배움 ${i+1} · ${c.month?c.month+'월':'시기 미정'}</span><span class="card-title">${preview(c.back||'아직 적지 않은 배움')}</span><span class="card-bottom">${preview(c.front)}</span>${detailButton(c)}</div>`).join('')}</div><div class="grave-head"><span>보관박스 · ${discarded.length}장</span><span>${replacing?'위의 세 장 중 바꿀 카드를 고르세요':'아까운 카드를 눌러 꺼내 보세요'}</span></div><div class="grave-grid">${discarded.map(c=>smallCard(c,'replace',replacing===c.id?'candidate-active':'')).join('')||'<p class="stage-note">모든 기억을 품에 담았습니다.</p>'}</div>${replacing?'<button class="text-btn inverse swap-cancel" data-action="cancel-swap">교체 취소</button>':''}${footer(2,4,'시작 카드')}</section>`;
  }
  function nextCardView(c,i){const flipped=promiseFlipped.has(c.id);return `<div class="next-editor"><div class="promise-card promise-scene flip-scene ${panelOff(c)} ${skin(c)} ${flipped?'flipped':''}" style="${cardStyle(c)}"><div class="flip-inner"><section class="flip-face front" ${flipped?'inert':''}><span class="card-meta">시작 ${i+1}</span><div class="next-front ${c.subtitle.trim()?'':'title-only'}"><strong>${esc(c.title||'제목을 적어 주세요')}</strong>${c.subtitle.trim()?`<span>${esc(c.subtitle)}</span>`:''}</div><button class="corner-icon flip" data-action="flip-next" data-id="${esc(c.id)}" aria-label="뒷면 보기">↻</button></section><section class="flip-face back" ${flipped?'':'inert'}><span class="card-meta">뒷면 · 자유 기록</span><div class="next-detail">${esc(c.detail||'덧붙일 내용을 적어 주세요')}</div><button class="corner-icon flip" data-action="flip-next" data-id="${esc(c.id)}" aria-label="앞면 보기">↻</button></section></div></div><div class="next-fields"><label>제목 <span>필수</span><input data-next-id="${esc(c.id)}" data-next-field="title" value="${esc(c.title)}" placeholder="내년의 시작을 한 문장으로"></label><label>부제 <span>선택</span><textarea data-next-id="${esc(c.id)}" data-next-field="subtitle" placeholder="조금 더 설명하고 싶다면">${esc(c.subtitle)}</textarea></label><label>뒷면 <span>선택</span><textarea data-next-id="${esc(c.id)}" data-next-field="detail" placeholder="실행 방법이나 첫 행동을 적어 보세요">${esc(c.detail)}</textarea></label><div class="next-fields-actions"><button type="button" class="sample-link" data-action="next-design" data-id="${esc(c.id)}">디자인 바꾸기 · ${esc(designOf(c)?.name||'기존 색지')}</button><button class="surface-toggle" data-action="text-bg" data-id="${esc(c.id)}" aria-pressed="${c.textBg}">글자 배경 ${c.textBg?'켜짐':'꺼짐'}</button></div></div></div>`}
  function startingView(){const done=state.nextCards.filter(c=>c.title.trim()).length;return `<section class="main-panel stage"><div class="stage-head"><h1 class="heading serif">올해의 배움을 내년의 시작으로</h1><p class="subhead">간직한 세 장을 돌아보며, 새해에 시작할 일을 세 장에 적어 보세요.</p></div><h2 class="starting-title serif">올해 고른 세 장</h2><div class="starting-chosen sealed-grid">${chosen().map(resultCard).join('')}</div><h2 class="starting-title serif">내년의 시작 카드</h2><div class="next-grid">${state.nextCards.map(nextCardView).join('')}${state.nextCards.length<3?`<button class="next-add" data-action="add-next">＋<span>시작 카드 추가</span></button>`:''}</div><div class="seal-actions"><p>제목 세 개를 적으면 결과물을 만들 수 있어요.</p><button class="secondary-btn light" data-action="backup">내 기록 백업</button></div><div class="stage-footer"><button class="text-btn inverse" data-action="step" data-step="2">← 세 장 고르기</button><button class="primary-btn" data-action="seal" ${done!==3?'disabled':''}>카드 확정하기 · ${done} / 3</button></div></section>`}
  function resultCard(c,i){
    const back=resultFlipped.has(c.id);
    const face=(side)=>`<div class="flip-face ${side}" ${(back?'back':'front')===side?'':'inert'}><span class="card-title">${preview(side==='front'?c.front:(c.back||'아직 적지 않은 교훈'))}</span>${side==='front'&&c.subtitle?`<span class="card-subtitle">${preview(c.subtitle)}</span>`:''}<span class="card-bottom"><span class="round-flip" aria-hidden="true">↻</span></span></div>`;
    return `<div class="memory-card result-card result-scene flip-scene ${panelOff(c)} ${state.theme==='cream'?'cream':''} ${skin(c)} ${back?'flipped':''}" style="${cardStyle(c)}--tilt:0deg" data-action="flip-result" data-id="${esc(c.id)}" tabindex="0" role="button" aria-label="${i+1}번 카드 뒤집기"><div class="flip-inner">${face('front')}${face('back')}</div>${detailButton(c)}</div>`;
  }
  const sources=`본 사이트는 <a href="https://www.stdy.blog/a-fulfilling-time-to-look-back-on-the-year-together" target="_blank" rel="noopener noreferrer">배휘동님의 글</a>과 <a href="https://docs.google.com/document/u/0/d/1Uq1XI58nSjd0JBSibM9a3csXfktxKR7v3d3eKG9S4_M/pub" target="_blank" rel="noopener noreferrer">김창준님의 글</a>을 활용해서 만들었습니다.`;
  function resultNextCard(c,i){const back=promiseFlipped.has(c.id);const face=side=>`<div class="flip-face ${side}" ${(back?'back':'front')===side?'':'inert'}><span class="card-meta">시작 ${i+1}</span>${side==='front'?`<div class="next-front ${c.subtitle.trim()?'':'title-only'}"><strong>${preview(c.title)}</strong>${c.subtitle.trim()?`<span>${preview(c.subtitle)}</span>`:''}</div>`:`<div class="next-detail">${preview(c.detail||'기록 없음')}</div>`}<span class="card-bottom"><span class="round-flip" aria-hidden="true">↻</span></span></div>`;return `<div class="memory-card result-card result-scene flip-scene ${panelOff(c)} ${skin(c)} ${back?'flipped':''}" style="${cardStyle(c)}--tilt:0deg" data-action="flip-next" data-id="${esc(c.id)}" tabindex="0" role="button" aria-label="${i+1}번 시작 카드 뒤집기"><div class="flip-inner">${face('front')}${face('back')}</div>${detailButton(c)}</div>`}
  function resultView(){return `<section class="main-panel stage"><div class="stage-head"><h1 class="heading serif">간직할 교훈과 새해의 시작</h1><p class="subhead">올해와 내년의 카드를 살펴보고 저장하세요.</p></div><h2 class="starting-title serif">올해의 교훈 카드</h2><div class="sealed-grid">${chosen().map(resultCard).join('')}</div><div class="result-promises"><h2 class="starting-title serif">내년의 시작 카드</h2><div class="sealed-grid">${state.nextCards.map(resultNextCard).join('')}</div></div><fieldset class="card-size-picker print-size-picker"><legend>인쇄할 카드 크기</legend><p>앞뒷면을 90도 눕혀 같은 A4 가로 페이지에 인쇄합니다. 배율 100%를 선택하세요. 140 × 105mm는 여백을 5mm 이하로 설정해야 실물 크기로 출력됩니다.</p><div class="card-size-options">${Object.entries(CARD_SIZES).map(([key,size])=>`<label class="card-size-option ${state.printSize===key?'chosen':''}"><input type="radio" name="print-size" value="${key}" ${state.printSize===key?'checked':''}><span class="size-silhouette" style="aspect-ratio:${size.short}/${size.long}" aria-hidden="true"></span><span>${size.label}</span></label>`).join('')}</div></fieldset><div class="export-controls"><button class="primary-btn" data-action="print-cards">인쇄하기</button><button class="secondary-btn light" data-action="html">HTML로 저장</button></div><div class="stage-footer"><button class="text-btn inverse" data-action="unseal">← 시작 카드 수정하기</button></div></section>`}
  function settingsView(){return `<div class="settings-backdrop" data-action="close-settings"><div class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title" tabindex="-1">
    <div class="settings-header"><h2 id="settings-title">설정</h2><button class="settings-close" type="button" data-action="close-settings" aria-label="설정 닫기">×</button></div>
    <section class="settings-group"><h3>단계별 타이머</h3><p>권장 시간을 고르거나 각 단계를 직접 조정하세요. 단계가 바뀌면 해당 시간으로 초기화됩니다.</p>
      <div class="setting-choice" role="group" aria-label="권장 시간 선택">
        <button data-action="timer-preset" data-preset="first" class="${state.timerPreset==='first'?'active':''}">처음이에요</button>
        <button data-action="timer-preset" data-preset="experienced" class="${state.timerPreset==='experienced'?'active':''}">익숙해요</button>
      </div>
      <div class="timer-setting-list">${[1,2,4].map(i=>`<label class="timer-setting-row"><span>${STEPS[i]}</span><span class="timer-setting-input"><input type="number" min="1" max="240" step="1" inputmode="numeric" data-timer-step="${i}" value="${state.timerMinutes[i]}" aria-label="${STEPS[i]} 타이머 시간"><span>분</span></span></label>`).join('')}</div>
      <p class="timer-setting-note">현재 단계의 시간을 수정하면 타이머가 초기화됩니다.</p>
    </section>
    <section class="settings-group"><h3>기록 보관</h3><div class="button-row"><button class="secondary-btn" data-action="backup">JSON 내보내기</button><button class="secondary-btn" data-action="xlsx">XLSX 내보내기</button><button class="secondary-btn" data-action="import">JSON 불러오기</button><input id="import-file" type="file" accept="application/json,.json" hidden></div><p>JSON은 복원용 원본입니다. XLSX는 카드와 시간을 표로 정리해 봅니다.</p></section>
  </div></div>`}
  function detailView(){const c=state.cards.find(c=>c.id===detailId)||state.nextCards.find(c=>c.id===detailId);if(!c)return '';const next='title' in c;return `<div class="settings-backdrop" data-action="close-detail"><div class="settings-panel detail-panel" role="dialog" aria-modal="true" aria-label="카드 전체 내용"><button class="settings-close detail-close" data-action="close-detail" aria-label="자세히 보기 닫기">×</button>${next?`<h2>제목</h2><p>${esc(c.title)}</p>${c.subtitle?`<h2>부제</h2><p>${esc(c.subtitle)}</p>`:''}<h2>뒷면</h2><p>${esc(c.detail||'기록 없음')}</p>`:`<h2>제목</h2><p>${esc(c.front)}</p>${c.subtitle?`<h2>부제</h2><p>${esc(c.subtitle)}</p>`:''}<h2>교훈</h2><p>${esc(c.back||'아직 적지 않았어요')}</p>`}</div></div>`}
  function designView(){const c=state.nextCards.find(card=>card.id===designTargetId);if(!c)return '';const designs=[...designsFor(state.orientation),{id:'plain',name:'기존 색지',color:c.plainColor}];return `<div class="settings-backdrop design-backdrop" data-action="close-design"><div class="settings-panel design-panel" role="dialog" aria-modal="true" aria-labelledby="design-title" tabindex="-1"><div class="settings-header"><h2 id="design-title">카드 디자인 고르기</h2><button class="settings-close" data-action="close-design" aria-label="디자인 선택 닫기">×</button></div><p>이 시작 카드에 적용할 디자인을 선택하세요.</p><div class="design-modal-grid">${designs.map(d=>`<button class="design-modal-choice ${c.design===d.id?'active':''}" data-action="choose-next-design" data-design="${d.id}" aria-pressed="${c.design===d.id}" style="--card-color:${d.color};--card-art:${d.id==='plain'?'none':`url('card-art/${d.id}.svg')`}"><span class="design-modal-art" aria-hidden="true"></span><strong>${d.name}</strong></button>`).join('')}</div></div></div>`}
  function render(){const focused=document.activeElement;const action=focused?.dataset?.action;const attrs=['id','month','design','preset'].map(k=>[k,focused?.dataset?.[k]]).filter(([,v])=>v!==undefined);const timerStep=focused?.dataset?.timerStep;$('#app').innerHTML=showWelcome?shuffleView():state.sealed?resultView():[shuffleView,memoryView,draftView,graveyardView,startingView][state.step]();$('#dialog-root').innerHTML=settingsOpen?settingsView():designTargetId?designView():detailId?detailView():'';document.documentElement.style.setProperty('--card-ratio',state.orientation==='landscape'?'5/3':'3/5');document.documentElement.dataset.orientation=state.orientation;updateTimerUI();mountIntroAnimations();save();if(action){const target=[...document.querySelectorAll('[data-action]')].find(e=>e.dataset.action===action&&attrs.every(([k,v])=>e.dataset[k]===v));target?.focus({preventScroll:true})}else if(timerStep!==undefined)document.querySelector(`[data-timer-step="${timerStep}"]`)?.focus({preventScroll:true})}
  function addCard(){const previous=active();const c=cleanCard({month:previous?.month||state.month,design:randomDesign(state.cards).id,tilt:Math.round(Math.random()*6-3)});state.cards.push(c);state.activeId=c.id;state.side='front';render();const area=$(`[data-card-id="${c.id}"][data-card-field="front"]`);area?.focus()}
  function sampleCards(){if(state.cards.some(c=>c.front.trim())&&!confirm('예시 카드 6장을 현재 카드에 추가할까요?'))return;const data=[[3,'첫 이직','두려움보다 호기심이 컸다'],[5,'혼자 떠난 제주','쉬는 것도 실력이다'],[7,'프로젝트 무산','끝낼 줄 아는 것도 용기'],[9,'매일 30분 달리기','작은 반복이 나를 바꾼다'],[11,'오랜 친구와 화해','먼저 연락하는 사람이 되자'],[12,'독서 모임 1년','']];if(state.cards.length===1&&!state.cards[0].front.trim())state.cards=[];data.forEach(([month,front,back],i)=>state.cards.push(cleanCard({month,front,back,design:randomDesign(state.cards).id,tilt:Math.round(Math.random()*6-3)})));state.activeId=state.cards[0].id;render();toast('예시 카드가 들어왔어요. 자유롭게 고쳐 쓰세요.')}
  function moveToSlot(cid,slotIndex){
    if(state.selectedIds.includes(cid))return;
    if(slotIndex<0)slotIndex=state.selectedIds.length;
    if(slotIndex>2||state.selectedIds[slotIndex])return toast('빈칸을 골라 주세요.');
    state.selectedIds.splice(slotIndex,0,cid);
    render();
  }
  function fly(source,target,onDone,fromPoint){
    if(!source||!target||matchMedia('(prefers-reduced-motion: reduce)').matches){onDone();return}
    isMoving=true;
    const from=source.getBoundingClientRect(),to=target.getBoundingClientRect();
    const left=fromPoint?fromPoint.x-from.width/2:from.left;
    const top=fromPoint?fromPoint.y-from.height/2:from.top;
    const clone=source.cloneNode(true);
    clone.removeAttribute('data-action');
    clone.classList.add('transfer-ghost');
    Object.assign(clone.style,{position:'fixed',left:`${left}px`,top:`${top}px`,width:`${from.width}px`,height:`${from.height}px`,margin:'0',transform:'none'});
    document.body.append(clone);
    source.style.visibility='hidden';
    const animation=clone.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${to.left-left}px,${to.top-top}px) scale(${to.width/from.width},${to.height/from.height})`,opacity:.95}],{duration:520,easing:'cubic-bezier(.2,.75,.22,1)',fill:'forwards'});
    animation.finished.catch(()=>{}).then(()=>{clone.remove();source.style.visibility='';isMoving=false;onDone()});
  }
  function animateSelection(cid,slotIndex=-1,fromPoint=null){
    if(isMoving||state.selectedIds.includes(cid))return;
    if(state.selectedIds.length>=3)return toast('세 장을 모두 골랐어요. 한 장을 빼고 다시 골라 주세요.');
    if(slotIndex<0)slotIndex=state.selectedIds.length;
    if(state.selectedIds[slotIndex])return toast('빈칸으로 옮겨 주세요.');
    const source=document.querySelector(`.draft-hand [data-id="${CSS.escape(cid)}"]`);
    const target=$(`.draft-slot[data-slot="${slotIndex}"]`);
    fly(source,target,()=>moveToSlot(cid,slotIndex),fromPoint);
  }
  function animateDeselection(cid){
    if(isMoving)return;
    const source=document.querySelector(`.draft-slot [data-id="${CSS.escape(cid)}"]`);
    const hand=$('.draft-hand');
    const placeholder=document.createElement('div');
    placeholder.className='draft-return-placeholder';
    hand.append(placeholder);
    fly(source,placeholder,()=>{placeholder.remove();state.selectedIds=state.selectedIds.filter(x=>x!==cid);render()});
  }
  function animateSwap(index){
    if(!replacing||isMoving)return;
    const source=document.querySelector(`.grave-grid [data-id="${CSS.escape(replacing)}"]`);
    const target=$(`.grave-selected [data-index="${index}"]`);
    const replacement=replacing;
    fly(source,target,()=>{state.selectedIds[index]=replacement;replacing=false;render();toast('올해의 세 장을 다시 골랐어요.')});
  }
  function flipCard(root,back,fieldSelector){
    root.classList.toggle('flipped',back);
    root.querySelector('.flip-face.front')?.toggleAttribute('inert',back);
    root.querySelector('.flip-face.back')?.toggleAttribute('inert',!back);
    if(fieldSelector)setTimeout(()=>root.isConnected&&root.querySelector(fieldSelector)?.focus({preventScroll:true}),650);
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
  function exportXLSX(){download(window.createRecordsXlsx(state,STEPS),`기년회-${state.year}-기록.xlsx`);toast('카드 기록과 시간 설정을 XLSX로 저장했어요.')}
  const artCache=new Map();
  function artData(design){
    if(!design||design==='plain')return Promise.resolve(null);
    if(!artCache.has(design))artCache.set(design,fetch(`card-art/${design}.svg`).then(response=>{if(!response.ok)throw new Error('카드 이미지 로드 실패');return response.text()}).then(svg=>`data:image/svg+xml;base64,${btoa(String.fromCharCode(...new TextEncoder().encode(svg)))}`));
    return artCache.get(design);
  }
  function printableSheets(cards,next,art){
    const size=printDimensions(),all=[...cards,...next],perPage=size.height>130?1:2;
    const paper=(c,i,face)=>{const isNext=i>=cards.length,words=isNext?(face==='front'?c.title+(c.subtitle?'\n'+c.subtitle:''):c.detail):(face==='front'?c.front+(c.subtitle?'\n'+c.subtitle:''):c.back);const {surface,ink}=textSurface(c);return `<article class="paper-card" style="--print-color:${state.theme==='cream'&&c.design==='plain'?'#fffaf0':c.color};--print-panel:${panelOff(c)?'transparent':surface};--print-ink:${ink};--max-lines:${size.height<90?5:size.height<115?7:9}">${art[i]?`<img class="paper-art" src="${art[i]}" alt="">`:''}<div class="paper-content"><small>${isNext?state.year+1:state.year} · ${i%3+1}번 · ${face==='front'?'앞면':'뒷면'}</small><strong>${esc(words)}</strong><span>${isNext?'시작 카드':face==='front'?'사건':'교훈'}</span></div></article>`};
    const pages=[];
    for(let start=0;start<all.length;start+=perPage){
      const pairs=all.slice(start,start+perPage).map((card,index)=>{const i=start+index;return `<div class="print-pair"><div class="print-slot">${paper(card,i,'front')}</div><div class="print-slot">${paper(card,i,'back')}</div></div>`}).join('');
      pages.push(`<section class="print-sheet" style="--paper-width:${size.width}mm;--paper-height:${size.height}mm;--page-width:${size.height>130?287:277}mm;--page-height:${size.height>130?200:190}mm" aria-label="카드 앞뒷면 ${Math.floor(start/perPage)+1}쪽">${pairs}</section>`);
    }
    return pages.join('');
  }
  async function exportHTML(){
    await artColorReady;const cards=chosen(),next=state.nextCards,all=[...cards,...next],art=await Promise.all(all.map(c=>artData(c.design))),size=printDimensions();
    const item=(c,i)=>{const {surface,ink}=textSurface(c),front=i<3?c.front:c.title,back=i<3?c.back:c.detail;return `<button class="interactive-card" type="button" onclick="this.classList.toggle('flipped')" aria-label="${i<3?'올해':'내년'} ${i%3+1}번 카드 뒤집기" style="--color:${c.color};--art:${art[i]?`url(${art[i]})`:'none'};--panel:${panelOff(c)?'transparent':surface};--ink:${ink}"><span class="inner"><span class="face"><strong>${esc(front)}</strong>${c.subtitle?`<span class="subtitle">${esc(c.subtitle)}</span>`:''}</span><span class="face back"><strong>${esc(back||'기록 없음')}</strong></span></span></button>`};
    const css=`*{box-sizing:border-box}body{margin:0;background:#203d34;color:#f5ead2;font:16px/1.5 system-ui,sans-serif}header{max-width:1000px;margin:auto;padding:32px 20px 4px}h1,h2{font-family:Georgia,serif}.gallery{max-width:1000px;margin:0 auto;padding:0 20px 80px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.interactive-card{position:relative;width:100%;aspect-ratio:${size.width}/${size.height};padding:0;border:0;background:none;cursor:pointer;perspective:1000px;text-align:center;color:var(--ink)}.inner{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .6s}.flipped .inner{transform:rotateY(180deg)}.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:12px;padding:22px;background-color:var(--color);background-image:var(--art);background-size:cover;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;box-shadow:0 12px 25px #081e1680}.face.back{transform:rotateY(180deg)}.face strong,.subtitle{max-width:100%;max-height:75%;overflow:auto;overflow-wrap:anywhere;white-space:pre-wrap;background:var(--panel);color:var(--ink);padding:9px;border-radius:8px}.face strong{font:700 20px/1.5 Georgia,serif}.face .subtitle{font-size:15px}.print-sheet{display:none}@media(max-width:700px){.grid{grid-template-columns:1fr;max-width:440px;margin:auto}}@media(prefers-reduced-motion:reduce){.inner{transition:none}}@page{size:A4 portrait;margin:10mm}@media print{body{background:#fff;color:#234}.gallery,body>header{display:none}.print-sheet{display:block;width:190mm;height:270mm;break-after:page}.print-sheet:last-child{break-after:auto}.print-heading h1{font-size:17pt;margin:0 0 2mm}.print-heading p,.print-guide{font-size:9pt;margin:0}.paper-row{display:flex;flex-direction:column;align-items:center;gap:5mm;margin:8mm auto 0}.paper-card{position:relative;width:${size.width}mm;height:${size.height}mm;flex:none;border:1px dashed #536a60;border-radius:2mm;overflow:hidden;background:var(--print-color);print-color-adjust:exact;-webkit-print-color-adjust:exact}.paper-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.paper-content{position:absolute;inset:5mm 4mm;display:flex;flex-direction:column;padding:3mm;background:var(--print-panel);color:var(--print-ink);border-radius:1mm;overflow:hidden;overflow-wrap:anywhere;white-space:pre-wrap}.paper-content small,.paper-content span{font-size:8pt}.paper-content strong{font:700 12pt/1.5 Georgia,serif;word-break:keep-all;margin:auto 0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--max-lines);line-clamp:var(--max-lines);overflow:hidden}.paper-content span{text-align:right}.print-guide{margin-top:5mm}}`;
    const printCss=`@page{size:A4 landscape;margin:${size.height>130?5:10}mm}@media print{.print-sheet{display:flex;width:var(--page-width);height:var(--page-height);align-items:center;justify-content:center;flex-direction:column;gap:5mm;break-after:page;page-break-after:always}.print-sheet:last-child{break-after:auto;page-break-after:auto}.print-pair{display:flex;gap:5mm;break-inside:avoid}.print-slot{position:relative;width:var(--paper-height);height:var(--paper-width);flex:0 0 var(--paper-height)}.print-pair .paper-card{position:absolute;left:var(--paper-height);top:0;width:var(--paper-width);height:var(--paper-height);transform-origin:top left;transform:rotate(90deg);border:1px dashed #536a60;border-radius:2mm;box-sizing:border-box;overflow:hidden;background:var(--print-color);print-color-adjust:exact;-webkit-print-color-adjust:exact}.paper-content strong{color:var(--print-ink)}.paper-content{background:var(--print-panel);color:var(--print-ink)}}`;
    const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>기년회 ${state.year}</title><style>${css}${printCss}</style></head><body><header><h1>간직할 교훈과 새해의 시작</h1><p>카드를 눌러 앞뒷면을 확인하세요.</p></header><main class="gallery"><h2>올해의 교훈 카드</h2><div class="grid">${cards.map(item).join('')}</div><h2>내년의 시작 카드</h2><div class="grid">${next.map((c,i)=>item(c,i+3)).join('')}</div></main>${printableSheets(cards,next,art)}</body></html>`;
    download(new Blob([html],{type:'text/html;charset=utf-8'}),`기년회-${state.year}-뒤집는카드.html`);toast('카드를 뒤집어 볼 수 있는 HTML을 저장했어요.');
  }
  async function printResult(){
    await artColorReady;const cards=chosen(),next=state.nextCards,art=await Promise.all([...cards,...next].map(c=>artData(c.design))),size=printDimensions();
    let root=$('#print-root');if(!root){root=document.createElement('div');root.id='print-root';document.body.append(root)}
    let pageStyle=$('#print-page-style');if(!pageStyle){pageStyle=document.createElement('style');pageStyle.id='print-page-style';document.head.append(pageStyle)}
    pageStyle.textContent=`@page{size:A4 landscape;margin:${size.height>130?5:10}mm}`;
    root.innerHTML=printableSheets(cards,next,art);
    document.body.classList.add('printing-cards');
    await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode?.()||Promise.resolve()));
    window.print();
  }
  window.addEventListener('afterprint',()=>{document.body.classList.remove('printing-cards');$('#print-root')?.remove();$('#print-page-style')?.remove()});
  document.addEventListener('input',e=>{
    const cardField=e.target.dataset.cardField;if(cardField){const c=state.cards.find(x=>x.id===e.target.dataset.cardId);if(c){c[cardField]=e.target.value;save();const root=e.target.closest('.active-card-wrap');const front=root?.querySelector('.flip-face.front .next-front');if(front){front.querySelector('strong').textContent=c.front||'제목을 적어 주세요';front.querySelector('span')?.remove();if(c.subtitle.trim())front.insertAdjacentHTML('beforeend',`<span>${esc(c.subtitle)}</span>`);front.classList.toggle('title-only',!c.subtitle.trim())}const back=root?.querySelector('.flip-face.back .next-detail');if(back)back.textContent=c.back||'이 사건에서 얻은 교훈 하나를 적어 주세요'}return}
    const nextField=e.target.dataset.nextField;if(nextField){const c=state.nextCards.find(x=>x.id===e.target.dataset.nextId);if(c){c[nextField]=e.target.value;save();const card=e.target.closest('.next-editor');const front=card?.querySelector('.next-front');if(front){front.querySelector('strong').textContent=c.title||'제목을 적어 주세요';front.querySelector('span')?.remove();if(c.subtitle.trim())front.insertAdjacentHTML('beforeend',`<span>${esc(c.subtitle)}</span>`);front.classList.toggle('title-only',!c.subtitle.trim())}const detail=card?.querySelector('.next-detail');if(detail)detail.textContent=c.detail||'덧붙일 내용을 적어 주세요';const done=state.nextCards.filter(x=>x.title.trim()).length;const button=$('[data-action="seal"]');if(button){button.disabled=done!==3;button.textContent=`카드 확정하기 · ${done} / 3`}}return}
    const field=e.target.dataset.field,c=state.cards.find(x=>x.id===e.target.dataset.id);
    if(!c||!['front','back','promise'].includes(field))return;
    c[field]=e.target.value;state.sealed=false;save();
    if(field==='promise'){
      const done=chosen().filter(card=>card.promise.trim()).length;
      const button=document.querySelector('[data-action="seal"]');
      if(button){button.disabled=done!==3;button.textContent=`카드 확정하기 · ${done} / 3`}const status=e.target.closest('.promise-scene')?.querySelector('.promise-status');if(status)status.textContent=c.promise.trim()?'작성 완료':'약속 미작성';
      e.target.closest('.flip-face')?.querySelector('.flip.wiggle')?.classList.toggle('wiggle',!c.promise.trim());
    }
  });
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-timer-step]')){
      const index=Number(e.target.dataset.timerStep),minutes=Number(e.target.value);
      if(index!==0&&(!Number.isInteger(minutes)||minutes<1||minutes>240)){e.target.value=state.timerMinutes[index];toast('시간은 1분에서 240분 사이로 입력해 주세요.');return}
      state.timerMinutes[index]=minutes;state.timerPreset='custom';
      if(index===state.step)resetTimer();
      const scroll=$('.settings-panel')?.scrollTop;
      render();if($('.settings-panel'))$('.settings-panel').scrollTop=scroll;
      return;
    }
    if(e.target.name==='print-size'&&CARD_SIZES[e.target.value]){state.printSize=e.target.value;render();return}
    if(e.target.id!=='import-file'||!e.target.files[0])return;
    e.target.files[0].text().then(text=>{
      let parsed;try{parsed=JSON.parse(text)}catch{return toast('JSON 파일을 읽을 수 없어요.')}
      if(parsed?.version!==1||!Array.isArray(parsed.cards))return toast('이 앱의 백업 파일이 아니에요.');
      if(!confirm('현재 기록을 백업 파일로 바꿀까요?'))return;
      state={...starter(),...parsed,cards:parsed.cards.map(cleanCard),nextCards:Array.isArray(parsed.nextCards)?parsed.nextCards.slice(0,3).map(cleanNext):[]};
      if(!state.nextCards.length&&state.cards.some(c=>c.promise.trim()))state.nextCards=(state.selectedIds||[]).map(cid=>state.cards.find(c=>c.id===cid)).filter(Boolean).map(c=>cleanNext({title:c.promise,design:c.design,plainColor:c.plainColor}));
      state.step=Math.min(4,Math.max(0,Number(state.step)||0));if(state.step===3)state.step=2;state.orientation='portrait';for(const card of [...state.cards,...state.nextCards]){card.design=orientDesign(card.design,'portrait');card.color=designOf(card)?.color||card.plainColor}if(!CARD_SIZES[state.printSize])state.printSize='3x5';
      if(!['first','experienced','custom'].includes(state.timerPreset))state.timerPreset='first';
      if(!Array.isArray(state.timerMinutes)||state.timerMinutes.length!==5)state.timerMinutes=[...(TIMER_PRESETS[state.timerPreset]||TIMER_PRESETS.first)];
      state.timerMinutes=state.timerMinutes.map((n,i)=>i===0?0:Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=240?Number(n):TIMER_PRESETS.first[i]);
      resetTimer(state.step);
      state.activeId=state.cards[0]?.id||null;
      settingsOpen=false;detailId=null;render();toast('백업 기록을 불러왔어요.');
    });
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-action]');
    if(!el||suppressClick){suppressClick=false;return}
    if(el.classList.contains('settings-backdrop')&&e.target!==el)return;
    const action=el.dataset.action,cid=el.dataset.id;
    if(isMoving&&['select','deselect','step','swap','replace'].includes(action))return;
    switch(action){
      case 'settings':settingsOpen=true;render();$('.settings-close')?.focus();break;
      case 'close-settings':settingsOpen=false;render();$('[data-action="settings"]')?.focus();break;
      case 'home':showWelcome=true;render();break;
      case 'resume-record':
        showWelcome=false;
        if(state.step===0){state.step=1;state.maxStep=Math.max(state.maxStep,1);resetTimer(1)}
        render();$('#app').focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'});break;
      case 'new-record':
        if(hasRecord()){
          if(!confirm('현재 기록을 JSON 파일로 백업하고 새 기록을 시작할까요?'))break;
          download(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),`기년회-${state.year}-이전기록.json`);
        }
        state=starter();state.step=1;state.maxStep=1;state.timerMinutes=[...TIMER_PRESETS.first];state.timer={step:1,remainingMs:state.timerMinutes[1]*60000,running:false,endsAt:null,started:false};
        showWelcome=false;resultFlipped.clear();promiseFlipped.clear();deletedCard=null;detailId=null;designTargetId=null;
        render();$('#app').focus({preventScroll:true});window.scrollTo({top:0,behavior:'smooth'});break;
      case 'timer-toggle':
        if(state.timer.running){state.timer.remainingMs=Math.max(0,state.timer.endsAt-Date.now());state.timer.running=false;state.timer.endsAt=null}
        else{if(state.timer.remainingMs<=0)resetTimer();state.timer.started=true;state.timer.running=true;state.timer.endsAt=Date.now()+state.timer.remainingMs}
        save();updateTimerUI();break;
      case 'timer-reset':resetTimer();toast('현재 단계의 타이머를 초기화했어요.');break;
      case 'shuffle':{
        const deck=$('.deck'),gather=!state.shuffled;
        deck.classList.add(gather?'is-gathering':'is-spreading');
        el.disabled=true;
        setTimeout(()=>{
          state.shuffled=gather;save();
          if(!deck.isConnected)return;
          deck.classList.toggle('gathered',gather);
          deck.classList.remove('is-gathering','is-spreading');
          el.disabled=false;
          el.innerHTML=shuffleButton(gather);
          el.setAttribute('aria-label',gather?'카드 다시 펼치기':'카드 섞기');
          el.title=gather?'카드 다시 펼치기':'카드 섞기';
        },matchMedia('(prefers-reduced-motion: reduce)').matches?0:(gather?2320:1850));
        break;
      }
      case 'step':{const n=Number(el.dataset.step);if(n<=state.maxStep||n===state.step+1||(state.step===2&&n===4))nextStep(n);break}
      case 'month':{const c=active();if(c){c.month=Number(el.dataset.month);state.month=c.month;render()}break}
      case 'add':addCard();break;
      case 'duplicate-lesson':{const c=active();if(c){const copy=cleanCard({month:c.month,front:c.front,subtitle:c.subtitle,design:c.design,plainColor:c.plainColor});state.cards.push(copy);state.activeId=copy.id;state.side='back';render();$(`[data-card-field="back"][data-card-id="${copy.id}"]`)?.focus();toast('사건을 복사했어요. 새 교훈을 적어 주세요.')}break}
      case 'detail':detailId=cid;render();$('.detail-close')?.focus();break;
      case 'close-detail':detailId=null;render();break;
      case 'add-next':if(state.nextCards.length<3){const c=cleanNext({design:randomDesign(state.nextCards).id});state.nextCards.push(c);state.activeNextId=c.id;render();$(`[data-next-field="title"][data-next-id="${c.id}"]`)?.focus()}break;
      case 'next-design':designTargetId=cid;render();$('.design-panel .settings-close')?.focus();break;
      case 'close-design':designTargetId=null;render();break;
      case 'choose-next-design':{const c=state.nextCards.find(x=>x.id===designTargetId),design=CARD_DESIGNS.find(x=>x.id===el.dataset.design);if(c&&(design||el.dataset.design==='plain')){c.design=design?.id||'plain';c.color=design?.color||c.plainColor;designTargetId=null;render();$(`[data-action="next-design"][data-id="${CSS.escape(c.id)}"]`)?.focus()}break}
      case 'flip-next':{const back=!promiseFlipped.has(cid);back?promiseFlipped.add(cid):promiseFlipped.delete(cid);flipCard(el.closest('.flip-scene'),back);break}
      case 'samples':sampleCards();break;
      case 'edit':state.activeId=cid;state.side='front';render();break;
      case 'design':{
        const c=active(),design=CARD_DESIGNS.find(item=>item.id===el.dataset.design);
        if(!c||(!design&&el.dataset.design!=='plain'))break;
        c.design=design?.id||'plain';c.color=design?.color||c.plainColor;
        render();break;
      }
      case 'text-bg':{const c=[...state.cards,...state.nextCards].find(x=>x.id===cid);if(c){c.textBg=!c.textBg;render()}break}
      case 'flip-edit':{
        state.side=state.side==='front'?'back':'front';save();
        flipCard(el.closest('.flip-scene'),state.side==='back');
        break;
      }
      case 'delete':
        if(state.cards.length>1){const index=state.cards.findIndex(c=>c.id===state.activeId);deletedCard={card:state.cards[index],index,selectedIds:[...state.selectedIds]};state.cards.splice(index,1);state.selectedIds=state.selectedIds.filter(x=>x!==deletedCard.card.id);state.activeId=state.cards[0]?.id||null;render();$('#undo-delete').hidden=false;$('#undo-delete').focus();toast('카드를 삭제했어요. 실행 취소할 수 있어요.')}
        break;
      case 'undo-delete':if(deletedCard){state.cards.splice(Math.min(deletedCard.index,state.cards.length),0,deletedCard.card);if(deletedCard.selectedIds.includes(deletedCard.card.id)&&state.selectedIds.length<3&&!state.selectedIds.includes(deletedCard.card.id))state.selectedIds.splice(Math.min(deletedCard.selectedIds.indexOf(deletedCard.card.id),state.selectedIds.length),0,deletedCard.card.id);state.activeId=deletedCard.card.id;deletedCard=null;$('#undo-delete').hidden=true;render();toast('카드를 복원했어요.')}break;
      case 'select':animateSelection(cid);break;
      case 'deselect':animateDeselection(cid);break;
      case 'replace':replacing=replacing===cid?false:cid;render();break;
      case 'swap':animateSwap(Number(el.dataset.index));break;
      case 'cancel-swap':replacing=false;render();break;
      case 'flip-promise':{
        const back=!promiseFlipped.has(cid);
        back?promiseFlipped.add(cid):promiseFlipped.delete(cid);
        flipCard(el.closest('.flip-scene'),back,back?'textarea[data-field="promise"]':null);
        break;
      }
      case 'seal':if(state.nextCards.length===3&&state.nextCards.every(c=>c.title.trim())){state.sealed=true;state.timer.running=false;state.timer.endsAt=null;render()}break;
      case 'unseal':state.sealed=false;resetTimer(4);render();break;
      case 'flip-result':{
        const back=!resultFlipped.has(cid);
        back?resultFlipped.add(cid):resultFlipped.delete(cid);
        flipCard(el,back);
        const card=state.cards.find(c=>c.id===cid);el.setAttribute('aria-label',`${state.selectedIds.indexOf(cid)+1}번 카드. ${back?'교훈':'사건'}: ${back?(card.back||'아직 적지 않은 교훈'):card.front}. ${back?'앞면 보기':'뒷면 보기'}`);
        break;
      }
      case 'timer-preset':state.timerPreset=el.dataset.preset;state.experience=state.timerPreset;state.timerMinutes=[...TIMER_PRESETS[state.timerPreset]];resetTimer();render();break;
      case 'html':exportHTML().catch(err=>{console.error(err);toast('HTML 생성에 실패했어요. JSON으로 저장해 주세요.')});break;
      case 'print-cards':printResult().catch(err=>{console.error(err);toast('카드 인쇄 화면을 열지 못했어요.')});break;
      case 'xlsx':try{exportXLSX()}catch(err){console.error(err);toast('XLSX 생성에 실패했어요. JSON으로 저장해 주세요.')}break;
      case 'backup':download(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),`기년회-${state.year}-개인백업.json`);toast('개인 원본 백업을 저장했어요.');break;
      case 'import':$('#import-file')?.click();break;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&designTargetId){e.preventDefault();designTargetId=null;render();return}
    if(e.key==='Escape'&&detailId){detailId=null;render();return}
    if(e.key==='Escape'&&settingsOpen){e.preventDefault();settingsOpen=false;render();$('[data-action="settings"]')?.focus();return}
    if(e.key==='Tab'&&(settingsOpen||detailId||designTargetId)){const panel=$('.settings-panel'),items=[...panel.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type=hidden]),[href]')].filter(x=>x.offsetParent!==null);if(items.length){const i=items.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&(i===items.length-1||i<0)){e.preventDefault();items[0].focus()}}}
    if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"][data-action]')){e.preventDefault();e.target.click()}
  });
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.draft-hand [data-action="select"]');
    if(!el||e.button!==0||isMoving||e.pointerType==='touch')return;
    drag={id:el.dataset.id,startX:e.clientX,startY:e.clientY,source:el,ghost:null};
  });
  document.addEventListener('pointermove',e=>{
    if(!drag)return;
    const distance=Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY);
    if(distance<10&&!drag.ghost)return;
    if(!drag.ghost){drag.ghost=drag.source.cloneNode(true);drag.ghost.classList.add('drag-ghost');document.body.append(drag.ghost);drag.source.style.visibility='hidden'}
    drag.ghost.style.left=`${e.clientX}px`;drag.ghost.style.top=`${e.clientY}px`;
    document.querySelectorAll('.draft-slot').forEach(x=>x.classList.remove('drag-over'));
    document.elementFromPoint(e.clientX,e.clientY)?.closest('.draft-slot')?.classList.add('drag-over');
  });
  document.addEventListener('pointerup',e=>{
    if(!drag)return;
    if(drag.ghost){
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.draft-slot');
      drag.ghost.remove();drag.source.style.visibility='';
      document.querySelectorAll('.draft-slot').forEach(x=>x.classList.remove('drag-over'));
      if(target)animateSelection(drag.id,Number(target.dataset.slot),{x:e.clientX,y:e.clientY});
      suppressClick=true;setTimeout(()=>suppressClick=false,250);
    }
    drag=null;
  });
  document.addEventListener('pointercancel',()=>{if(drag?.ghost){drag.ghost.remove();drag.source.style.visibility=''}drag=null});
  state.timer.running=false;
  render();
  const artColorReady=sampleArtColors();
})();
