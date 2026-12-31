'use strict'
const $=(selector,base=document)=>base.querySelector(selector);
const all=(selector,base=document)=>[...base.querySelectorAll(selector)];
const shapes={
 book:'<path d="M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14"/>',
 jersey:'<path d="m8 3-5 2c2 4 1 7-1 8l1 8h18l1-8c-2-1-3-4-1-8l-5-2a4 4 0 0 1-8 0Z"/><path d="M10 11h4l-3 6"/>',
 zap:'<path d="M14 2 3 14h8l-1 8 11-13h-8Z"/>',
 share:'<path d="M12 15V2m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2"/>',
 play:'<path d="M5 3.8c0-1 1-1.7 2-1l13.2 8.1a1.25 1.25 0 0 1 0 2.2L7 21.2c-1 .7-2 0-2-1Z" fill="currentColor" stroke="none"/>',
 trophy:'<path d="M6 3h12v6a6 6 0 1 1-12 0V3Zm0 2H2c0 5 2 6 4 6m12-6h4c0 5-2 6-4 6M12 15v5m-5 1h10"/>',
 check:'<path d="m4 13 5 5L20 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M16 5V3H3v13h2"/>',
 video:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
 eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 right:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16" /><circle cx="17" cy="12" r="2" fill="currentColor"/>',
 left:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16" /><circle cx="7" cy="12" r="2" fill="currentColor"/>',
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+shapes[n]+'</svg>';
all('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const main=$('main'),watch=$('#watch'),popup=$('#popup');
const names=['Point guard','Shooting guard','Small forward','Power forward','Center'],abbr=['PG','SG','SF','PF','C'];
const pointers=['Keep your eyes up. Watch who steps toward the ball before you pass.','Cross under the rim and curl to the left. Watch your defender as the ball changes sides.','Cross under the rim and curl to the right. Be ready to catch, cut or screen.','Start at the left elbow. Watch where 1 goes before you move.','Start at the right elbow. Watch where 1 goes before you move.'];
const durations=[33,46,36],replays=[15.5,22,16],sides=['right','left'],ids=['1r','1l','2r','2l','3r','3l'];
const short=['Seal the guard and roll to the rim.','Pass to the big, then cut hard.','Use both screens. Read the help.'];
const quizTimes=[17.2,23.4,24.9,33.5,28.5,30.5];
const questions=plays.flatMap((p,i)=>p.quiz.map(q=>({...q,i})));
const playid=(i,s)=>(i+1)+s[0];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const storageKey='lakers.team.v1';
let stored={};
try{stored=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
let pos=names[stored.pos]?Number(stored.pos):0,side=stored.side==='left'?'left':'right',seen=new Set(ids.filter(id=>stored.seen?.includes(id))),best=Number.isInteger(stored.best)?stored.best:null;
let answers=[],current=0,section='playbook',movie=null,backTo='',tabFocus,afterClose;
function save(){try{localStorage.setItem(storageKey,JSON.stringify({pos,side,seen:[...seen],best}))}catch{}}
function sidesHTML(s,action='side'){
 return `<div class="sides"><span>Start side</span><div class="segment" role="group" aria-label="Starting side">${sides.map(dir=>`<button data-act="${action}" data-value="${dir}" aria-label="Start ${dir}" aria-pressed="${dir===s}">${icon(dir)}${cap(dir)}</button>`).join('')}</div></div>`
}
function bar(n,total=6){
 return `<div class="bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}">${Array.from({length:total},(_,j)=>`<span class="${j<n?'filled':''}"></span>`).join('')}</div>`;
}
const tracked=()=>`<aside class="tracker">${icon('trophy')}<div class="tracklabel"><b>${seen.size===6?'All six clips watched!':'Game prep'}</b><p>${seen.size} of 6 clips watched</p></div>${bar(seen.size)}<a href="#quiz" class="trackscore">${best===null?'IQ quiz · Try it':'Best score · '+best+'/6'}</a></aside><div><button class="textbtn" data-act="reset">Reset progress</button></div>`;
function deck(personal=false){
 return `<section class="playlist"><div class="line"><h2>${personal?'Your plays':'Offensive plays'}</h2>${sidesHTML(side)}</div>
 <div class="deck">${plays.map((p,i)=>{
 const key=playid(i,side)
 return `<button data-act="play" data-value="${i}" class="card ${personal?'bypos':''}" aria-label="Watch option ${i+1}, ${p.name}, start ${side}, ${durations[i]} seconds${seen.has(key)?', watched':''}">
 <span class="still"><img src="media/${key}.jpg" alt=""><span class="flag">Option ${i+1}</span>
 ${seen.has(key)?`<span class="watched">${icon('check')}</span>`:''}
 <span class="playdisc">${icon('play')}</span><span class="stamp">${clock(durations[i])}</span></span>
 <span class="copy"><b>${p.name}</b><span class="blurb">${personal?p.roles[side][pos]:short[i]}</span></span></button>`}).join('')}</div>
 </section>`
}
function home(){
 main.innerHTML=`<div class="wrap"><section class="hero">
 <div class="art" aria-hidden="true"></div><div class="heroCopy"><div class="kicker">Boys basketball · Grades 5–6</div>
 <h1><span>Team</span> <em>Playbook</em></h1><p>Learn the plays. Find your role. Get game ready.</p>
 <div class="actions"><button class="primary" data-act="all">${icon('play')}Watch all<span class="watchtime">3:50</span></button><a href="#quiz" class="outline">${icon('zap')}Take the quiz</a></div></div></section>
 ${deck()}<div id="progress">${tracked()}</div></div>`
}
function kit(j){
 return `<span class="uniform"><svg viewBox="0 0 84 86" aria-hidden="true"><path d="M29 3 15 7c1 16 1 25-10 30l3 44q34 5 68 0l3-44C68 32 68 23 69 7L55 3Q42 20 29 3" fill="currentColor"/><path d="M27 4Q42 28 57 4M19 6q4 26-13 35M65 6q-4 26 13 35M8 76q34 5 68 0" stroke="#031533" opacity=".6" stroke-width="3"/></svg><b>${j+1}</b></span>`
}
function positions(){
 main.innerHTML=`<div class="wrap page"><div class="kicker">Follow your number</div>
 <h1>My <em>position</em></h1><p class="intro">Pick your spot in the play. The blue team is us. Follow your position number, even if your jersey has a different number.</p>
 <div class="jerseys" role="group" aria-label="Choose your position">${names.map((name,j)=>`<button data-act="pos" aria-label="${j+1} ${name}" data-value="${j}" aria-pressed="${pos===j}">${kit(j)}<span class="longname">${name}</span><span class="abbr">${abbr[j]}</span></button>`).join('')}</div>
 <div class="tip" role="status">${icon('eye')}<div><b>${pos+1} · ${names[pos]}</b><br>${pointers[pos]}</div></div>
 ${deck(true)}<div class="actions"><button class="primary" data-act="all">${icon('play')} Watch all six</button><a class="outline" href="#quiz">${icon('zap')} Take the quiz</a></div></div>`
}
const score=()=>answers.filter((v,j)=>v===questions[j].correct).length;
function quiz(){
 const q=questions[current];
 if(!q){
  const n=score()
  main.innerHTML=`<div class="page wrap"><div class="result">${icon('trophy')}<h1>${n===6?'Perfect round!':'Round complete'}<br><em>${n} out of 6</em></h1><p>Best on this device · ${best}/6</p><div class="actions"><button class="primary" data-act="retry">Play again</button><a href="#position" class="outline">My position</a></div>
  ${n===6?`<h3>Ready for practice</h3><p>Now try explaining to a teammate how you know when to pass and when to drive.</p>`:`<h3>Watch these reads again</h3>${answers.map((a,j)=>a===questions[j].correct?'':`<button class="answer" data-act="review" data-value="${j}">${icon('video')} ${['Seal after the switch','Find the open wing','Cut after passing','Go backdoor','Time the second roll','Drive the baseline'][j]}</button>`).join('')}`}
  </div></div>`
  if(n===6)celebrate()
  return
 }
 const i=q.i,done=answers.length>current,ok=answers[current]===q.correct;
 main.innerHTML=`<div class="wrap page quiz">
 <div class="kicker">Question ${current+1} of 6</div><div class="line"><h1>Basketball <em>IQ</em></h1><div class="flex score">${icon('trophy')} ${score()} correct</div></div>${bar(answers.length)}
 <section class="qarea"><div><div class="scene"><img src="media/q${i+1}-${quizTimes[current]}.jpg" alt="Option ${i+1} starting right, blue on offense and red on defense"></div>
 <div class="review"><p>${plays[i].name} · Right</p><button data-act="review" data-value="${current}">${icon('video')} Watch clip</button></div></div>
 <div><h3 class="question" tabindex="-1">${q.q}</h3><div class="answers">${q.answers.map((txt,j)=>{
 const cl=done?(j===q.correct?'good':j===answers[current]?'miss':''):'';
 return `<button class="answer ${cl}" data-act="answer" data-value="${j}" ${done?'disabled':''}><b>${cl?icon(cl==='good'?'check':'x'):'ABC'[j]}</b>${txt}</button>`
 }).join('')}</div>
 ${done?`<div class="feedback" role="status" tabindex="-1"><b class="${ok?'yes':''}">${ok?'Good read!':'Here’s the read'}</b><p>${q.why}</p><button data-act="nextq" class="primary">${current===5?'See my score':'Next question'}</button></div>`:''}
 </div></section></div>`
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let k=0;k<36;k++){
 const item=document.createElement('span');
 item.style.cssText=`position:fixed;pointer-events:none;top:-18px;left:${Math.random()*100}%;width:9px;height:14px;background:${['#ffcb38','#428aff','#58eac3','#fff'][k%4]};z-index:50`;
 document.body.append(item)
 if(!item.animate){item.remove();continue}
 const a=item.animate([{transform:'translateY(0)'},{transform:`translate(${Math.random()*150-75}px,103vh) rotate(${540+Math.random()*660}deg)`}],{duration:1300+800*Math.random(),delay:Math.random()*460})
 a.onfinish=()=>item.remove()
 }
}
function display(){
 if(section==='position')positions();else if(section==='quiz')quiz();else home()
}
function route(){
 const hash=location.hash.slice(1)
 if(watch.open)watch.close()
 if(popup.open)popup.close()
 section=['position','quiz'].includes(hash)?hash:'playbook'
 all('nav a').forEach(a=>{if(a.hash==='#'+section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 display()
 document.title=({position:'My Position',quiz:'Basketball IQ',playbook:'Team Playbook'})[section]+' | Hammondsport Lakers'
 window.scrollTo(0,0)
 main.focus({preventScroll:true})
}
const closeButton='<button data-act="close" class="close" aria-label="Close">'+icon('x')+'</button>';
function note(){
 const {i,s}=movie;
 $('#filmpos').innerHTML=`<div class="chooser" role="group" aria-label="Position number"><strong>My position</strong>${names.map((n,j)=>`<button aria-label="${j+1} ${n}" data-act="filmpos" data-value="${j}" aria-pressed="${pos===j}">${j+1}</button>`).join('')}</div>
 <p id="roleText" aria-live="polite"><strong>${names[pos]} · </strong>${plays[i].roles[s][pos]}</p>`
}
function watchClip(i,s,mode='single',seek=0){
 const num=i*2+sides.indexOf(s),p=plays[i],key=playid(i,s);
 movie={i,s,num,mode,key};
 if(!watch.open){tabFocus=document.activeElement;backTo=section}
 const old=$('video',watch)
 if(old){old.pause();old.onended=old.onerror=old.ontimeupdate=old.onloadedmetadata=null;old.remove()}
 watch.innerHTML=`<div class="dhead"><div><span class="tiny">${mode==='all'?'Clip '+(num+1)+' of 6 · ':''}Option ${i+1}</span>
 <h2 id="watchtitle">${p.name}</h2></div>${sidesHTML(s,'filmside')}${closeButton}</div>
 <div class="player"><video playsinline controls preload="auto" poster="media/${key}.jpg" aria-label="${p.name}, start ${s}" aria-describedby="roleText"></video>
 <p class="fallback" hidden>This browser couldn’t load the clip. <a href="media/${key}.mp4" target="_blank" rel="noopener">Open the video directly</a></p></div>
 <div class="inside">
 <div class="filmcontrols"><button data-act="jump" data-value="${replays[i]}" class="secondary">${icon('play')}Slow replay</button>
 ${mode==='review'?'<button data-act="close" class="primary">Back to quiz</button>':`<button class="textbtn" data-act="speed" aria-label="Change playback speed">Speed 1×</button>${num===5?'<button data-act="toquiz" class="primary">IQ quiz</button>':'<button data-act="nextclip" class="primary">Next clip</button>'}`}
 </div>
 <div class="moments" aria-label="Jump to a play">${p.moments.map(([time,name],j)=>`<button data-act="jump" data-value="${time}"><span>${clock(time)}</span> ${name}</button>`).join('')}</div>
 <div id="filmpos"></div><div id="end"></div></div>`;
 note()
 if(!watch.open)watch.showModal()
 watch.scrollTop=0
 const target=$('video',watch)
 const vid=old||target
 if(old){
   old.poster=target.poster
   old.setAttribute('aria-label',target.getAttribute('aria-label'))
   target.replaceWith(old)
 }
 vid.src='media/'+key+'.mp4'
 vid.playbackRate=1
 let last=-1;
 vid.onerror=()=>{if(vid.hasAttribute('src')&&vid.isConnected) $('.fallback',watch).hidden=false}
 vid.ontimeupdate=()=>{
  if(!vid.isConnected)return
  const j=p.moments.reduce((a,[t],j)=>t<=vid.currentTime+.02?j:a,0)
  if(j!==last){
   last=j
   all('.moments button',watch).forEach((b,n)=>{
    if(n===j){
     b.setAttribute('aria-current','true')
     const row=b.parentElement
     if(row.scrollWidth>row.clientWidth)row.scrollLeft=Math.max(0,b.offsetLeft-row.offsetLeft-16)
    }else b.removeAttribute('aria-current')
   })
  }
 }
 vid.onended=()=>{
  if(!vid.isConnected)return
  seen.add(key);save()
  if(mode==='all'&&num<5){nextClip();return}
  if(mode!=='review'){
    $('#end').innerHTML=`<div class="tip" style="margin-top:14px">${icon('check')} ${seen.size===6?'All six clips watched! Try the IQ quiz.':'Clip complete. '+seen.size+' of 6 watched.'}</div>`
    if(num===5) $('.filmcontrols .primary').textContent='Take the quiz'
  }
 }
 if(seek)vid.onloadedmetadata=()=>{vid.currentTime=seek}
 vid.play().catch(()=>{})
}
function nextClip(){
 let n=movie.num+1
 if(n<6)watchClip(Math.floor(n/2),sides[n%2],movie.mode)
}
watch.addEventListener('close',()=>{
 const v=$('video',watch)
 if(v){v.pause();v.removeAttribute('src');v.load()}
 watch.innerHTML=''
 if(backTo===section&&section!=='quiz'){
  const focus=tabFocus?.dataset
  display()
  if(focus?.act==='play'||focus?.act==='all')$(focus.act==='play'?`[data-act="play"][data-value="${focus.value}"]`:'[data-act="all"]')?.focus({preventScroll:true})
 }
 movie=null
 if(afterClose){const cb=afterClose;afterClose=null;cb()}
})
const terms=[
 ['Screen or pick','Plant both feet and hold still. Your teammate dribbles close to your shoulder while the defender has to go around.'],
 ['Switch','The two defenders trade who they guard. Look for the smaller defender on our big.'],
 ['Seal and roll','After the ball handler passes your shoulder, turn to the hoop. Keep your body between the defender and the ball, then show your hands.'],
 ['Big','Our power forward (4) or center (5).'],
 ['Elbow','One of the two corners where the free throw line meets the side of the painted lane.'],
 ['Short wing','The open spot out to the side of the lane, level with the elbow and inside the three-point line.'],
 ['Weak side','The side of the floor away from the ball. Stay ready for a pass.'],
 ['Kick out','A pass from the ball handler to a teammate who is open on the wing.'],
 ['Baseline','The end line behind the basket. Drive along it while staying in bounds.'],
 ['Backdoor cut','When your defender steps up, cut behind him toward the basket.'],
 ['Box out','When a shot goes up, turn and keep your body between your defender and the basket. Go after the rebound.']
]
function pop(title,content){
 popup.innerHTML=`<div class="dhead"><h2 id="ptitle">${title}</h2>${closeButton}</div><div class="inside">${content}</div>`
 popup.showModal();popup.scrollTop=0
}
const teamURL=location.origin+location.pathname;
function showShare(){
 pop('Share the playbook',`<p>Anyone with the link can watch. Your score and position stay on this device.</p>
 <input type="text" readonly aria-label="Team link" id="url">
 <div class="actions"><button class="primary" data-act="copy">${icon('copy')}Copy link</button>${navigator.share?`<button data-act="native" class="outline">${icon('share')}Send link</button>`:''}</div><p role="status" id="copymsg"></p>`)
 $('#url').value=teamURL
 $('#url').onclick=e=>e.target.select()
}
async function copy(){
 const val=$('#url');let copied=false;
 try{await navigator.clipboard.writeText(val.value);copied=true}catch{
 val.focus();val.select();try{copied=document.execCommand('copy')}catch{}
 }
 if($('#copymsg'))$('#copymsg').textContent=copied?'Link copied.':'Select and copy the link above.'
}
function focusNew(act,value){
 $(`[data-act="${act}"][data-value="${value}"]`)?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(!button||button.disabled)return
 const act=button.dataset.act,v=button.dataset.value,n=Number(v);
 switch(act){
 case 'side':side=v;save();display();focusNew(act,v);break
 case 'pos':pos=n;save();positions();focusNew(act,v);break
 case 'filmpos':pos=n;save();note();focusNew(act,v);break
 case 'play':watchClip(n,side);break
 case 'filmside':if(movie.s!==v)watchClip(movie.i,v,movie.mode);break
 case 'all':watchClip(0,'right','all');break
 case 'nextclip':nextClip();break
 case 'jump':{
  const vid=$('video',watch)
  vid.currentTime=n;
  if(n===replays[movie.i]){vid.playbackRate=1;const s=$('[data-act="speed"]');if(s)s.textContent='Speed 1×'}
  vid.play().catch(()=>{});break
 }
 case 'speed':{
  const vid=$('video',watch)
  vid.playbackRate=vid.playbackRate===1?.75:vid.playbackRate===.75?.5:1
  button.textContent='Speed '+vid.playbackRate+'×';break
 }
 case 'toquiz':afterClose=()=>location.hash='quiz';watch.close();break
 case 'review':watchClip(questions[n].i,'right','review',Math.max(0,quizTimes[n]-1.7));break
 case 'answer':
  if(current!==answers.length)break
  answers.push(n)
  if(answers.length===6){best=Math.max(best||0,score());save()}
  quiz()
  $('.feedback').focus({preventScroll:true})
  $('.feedback').scrollIntoView({block:'nearest'})
  break
 case 'nextq':current++;quiz();window.scrollTo(0,0);$('.question')?.focus({preventScroll:true});break
 case 'retry':answers=[];current=0;quiz();window.scrollTo(0,0);break
 case 'glossary':pop('Basketball terms','<dl>'+terms.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')+'</dl>');break
 case 'share':showShare();break
 case 'native':navigator.share({title:'Hammondsport Lakers | Team Playbook',text:'Watch both sides of each play, find your position and try the IQ quiz.',url:teamURL}).catch(err=>{if(err.name!=='AbortError'&&$('#copymsg'))$('#copymsg').textContent='Copy the link above to share.'});break
 case 'copy':copy();break
 case 'reset':pop('Reset progress?',`<p>This clears watched clips and quiz scores on this device. Your position stays the same.</p><div class="actions"><button class="outline" data-act="close">Cancel</button><button class="primary" data-act="resetnow">Reset progress</button></div>`);break
 case 'resetnow':answers=[];current=0;seen.clear();best=null;save();popup.close();home();break
 case 'close':button.closest('dialog').close();break
 }
})
for(const d of [watch,popup])d.addEventListener('click',e=>{
 if(e.target!==d)return
 const r=d.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
})
window.addEventListener('hashchange',route)
route()
