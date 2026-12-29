const qs=(s,n=document)=>n.querySelector(s), qa=(s,n=document)=>Array.from(n.querySelectorAll(s));
function breakText(p){
 const txt=p.textContent;
 if(txt.length<340)return;
 let depth=0,st=0,stops=[],sep=[];
 for(let i=0;i<txt.length-1;i++){
   let c=txt[i];
   if('([«'.includes(c))depth++;
   if(')]»'.includes(c))depth=Math.max(0,depth-1);
   if(depth>0||!(/\s/.test(txt[i+1])))continue;
   if(c==';'||(c=='.'&&!/(?:\s(?:гг?|им|г\.г|др|руб|авг|н[а-я]{2}|эт|стр|тыс|млрд|etc|апр|дек|окт|февр|сент|мес|июн|янв|млн|мин|т\.е|[А-ЯA-Z]))\.$/.test(txt.slice(Math.max(0,i-12),i+1))&&/^[А-ЯЁA-Z0-9«(]/.test(txt.slice(i+2,i+3)))){
    if(i-st>=155&&txt.length-i>95){stops.push(i+2);sep.push(c);st=i+2;}
   }
 }
 if(!stops.length)return;
 let walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[],offset=0;
 while(walker.nextNode()){const n=walker.currentNode;nodes.push([n,offset]);offset+=n.length}
 function pt(x){let [n,y]=nodes.find(([n,y])=>y+n.length>=x);return [n,x-y]}
 st=0;let parts=[];
 for (const [j,x] of stops.concat([txt.length]).entries()){
    const rng=new Range();rng.setStart(...pt(st));rng.setEnd(...pt(x));
    const q=document.createElement('p');q.className='piece p';
    q.append(rng.cloneContents());
    if(sep[j]===';'){
      let w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT),tail=null;
      while(w.nextNode())if(w.currentNode.data.trim())tail=w.currentNode;
      if(tail)tail.data=tail.data.replace(/;\s*$/,'.');
    }
    if(j&&sep[j-1]===';'){
      let w=document.createTreeWalker(q,NodeFilter.SHOW_TEXT);
      while(w.nextNode()){if(w.currentNode.data.trim()){w.currentNode.data=w.currentNode.data.replace(/^(\s*)([а-яё])/,(_,s,l)=>s+l.toUpperCase());break}}
    }
    parts.push(q);st=x;
 }
 if(parts.length&&parts.every(el=>el.textContent.trim().length>0))p.replaceWith(...parts);
}
qa('.extra .piece.p:not(.vis)').forEach(breakText);
const panel=qs('#finder'),box=qs('#input'),res=qs('#results'),stat=qs('#stat');
const normal=s=>s.toLowerCase().replace(/ё/g,'е').replace(/\s/g,' ');
let docs=[],prev,nav=qa('.sidenav a'),chapters=qa('main section, main article');
function putSearch(){
 if(!docs.length)for(const ch of chapters){
  if(ch.id==='toc')continue;
  const ismore=ch.id.startsWith('d');
  for(const el of qa('h1,h2,.lead,.mainfinding p,.vignettes a,.openingnote,figcaption,.subtitle,.fn,.measure:not(.axis),.keylist>div,.twins,.moment,tbody tr,.take,dl>div,.piece,.refs',ch)){
    const s=el.innerText.replace(/\s+/g,' ').trim();
    if(s)docs.push([ch,el,s,normal(s),ismore]);
  }
 }
 if(!panel.open)panel.showModal();
 box.focus();box.select();
}
function renderHits(){
 let q=normal(box.value.trim());res.replaceChildren();
 if(!q){stat.textContent='Введите слово или число';return;}
 let hits=docs.filter(d=>d[3].includes(q));
 stat.textContent=hits.length?'Найдено совпадений — '+hits.length:'Совпадений нет. Попробуйте другое слово.';
 for(const [ch,el,s,key,more] of hits){
  const pos=key.indexOf(q);let i=Math.max(0,pos-60),end=Math.min(s.length,pos+q.length+95);
  const a=document.createElement('a'),b=document.createElement('b'),m=document.createElement('mark');
  b.innerText=(more?'Подробно · ':'')+ch.dataset.name;
  a.href='#'+ch.id;m.innerText=s.slice(pos,pos+q.length);
  a.append(b,(i?'…':'')+s.slice(i,pos),m,s.slice(pos+q.length,end)+(end<s.length?'…':''));
  a.onclick=e=>{e.preventDefault();panel.close();history.pushState(null,'','#'+ch.id);
    el.scrollIntoView({block:'center'});el.classList.add('lit');setTimeout(()=>el.classList.remove('lit'),3200)};
  res.append(a)
 }
 res.scrollTop=0;
}
qs('#jump').onchange=e=>{let v=e.target.value;if(v)location.hash=v;e.target.selectedIndex=0};
qs('#closepanel').onclick=()=>panel.close();qs('#searchbutton').onclick=putSearch;
box.oninput=renderHits;box.onkeydown=e=>{if(e.key==='Enter'&&res.firstChild)res.firstChild.click()};
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
window.addEventListener('keydown',e=>{if(e.key==='/'&&!panel.open&&e.target.tagName!=='INPUT'){e.preventDefault();putSearch()}});
function activate(){
 let active=chapters.filter(c=>c.getBoundingClientRect().top<=141).at(-1)||chapters[0];
 let id=active.id;if(id==='toc')id='home';if(id.startsWith('words'))id='words1';if(id[0]==='d')id='t'+id.slice(1);
 if(id===prev)return;
 prev=id;nav.forEach(n=>n.classList.toggle('active',n.hash==='#'+id));
}
addEventListener('scroll',activate,{passive:true});activate();
if(!matchMedia('print').matches){
 const dict={};
 for (let box of qa('dl>div')){
  let k=qs('dt',box).innerText, v=qs('dd',box).innerText;
  for(let word of k.match(/[A-Za-zА-ЯЁ]{2,}/g)||[]){if(word==='ИИ'||word==='SD'&&k.length<3||word.length>10)continue;dict[word]=[k,v]}
 }
 for(const [k,v] of Object.entries({
  'РКИ':'Людей распределяют по группам случайно, чтобы оценить эффект конкретного изменения.',
  'ML':'Машинное обучение. По примерам программа учится находить закономерности и делать прогнозы.',
  'BIS':'В исследованиях экономики — Банк международных расчётов. В экспортном контроле США — Бюро промышленности и безопасности.',
  'H1':'Первая половина года, с января по июнь.','H2':'Вторая половина года, с июля по декабрь.',
  'GPAI':'Модель общего назначения. Её можно применять для самых разных задач.',
  'PR':'Предложение внести изменения в код. Его могут принять, вернуть автору на доработку или отклонить.',
  'LLM':'Большая языковая модель, программа для понимания и создания текста.',
  'NBER':'Национальное бюро экономических исследований США. Публикует в том числе предварительные версии научных работ.',
  'GenAI':'Генеративный искусственный интеллект. По запросу создаёт текст, изображения и другие материалы.',
  'EUDAMED':'Европейская база данных о медицинских изделиях.',
  'Q1':'Первый квартал.','Q2':'Второй квартал.','Q3':'Третий квартал.','Q4':'Четвёртый квартал.',
  'ДИ':'Доверительный интервал показывает неопределённость оценки.',
  'BDC':'Инвестиционная компания, которая вкладывает деньги в предприятия, в том числе выдаёт им займы.',
  'R&D':'Исследования и разработка новых продуктов.',
  'NRR':'Доля регулярной выручки, которую компания сохраняет от прежних клиентов с учётом их дополнительных покупок и отказов.',
  'АПК':'Агропромышленный комплекс. Сельское хозяйство и связанные с ним предприятия.',
  'НДС':'Налог на добавленную стоимость.',
  'АСУ':'Автоматизированная система управления.',
  'PJM':'Оператор энергосистемы в восточной части США.',
  'MCP':'Единый способ подключения модели к данным и внешним инструментам.',
  'NBFI':'Небанковские финансовые организации, например фонды и страховые компании.'
 }))dict[k]=[k,v];
 const re=new RegExp('(?<![А-Яа-яЁёA-Za-z0-9])('+Object.keys(dict).filter(k=>k.length>1).join('|')+')(?![А-Яа-яЁёA-Za-z0-9])','gu');
 for(const par of qa('.extra p')){
   let wr=document.createTreeWalker(par,NodeFilter.SHOW_TEXT),ed=[],seen=new Set();
   while(wr.nextNode())if(!wr.currentNode.parentElement.closest('a'))ed.push(wr.currentNode);
   for(const node of ed){
    const t=node.data;let last=0,fragment=document.createDocumentFragment();
    for(let m of t.matchAll(re)){
      const term=m[0];if(seen.has(term))continue;seen.add(term);
      let el=document.createElement('span');el.setAttribute('class','term');el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',term+'. '+dict[term][1]);el.innerText=term;
      fragment.append(t.slice(last,m.index),el);last=m.index+term.length;
    }
    if(last){fragment.append(t.slice(last));node.replaceWith(fragment)}
   }
 }
 let tip=null;
 function dismiss(){if(tip){tip.remove();tip=null}}
 function explain(el){
  dismiss();const rec=dict[el.innerText];if(!rec)return;
  tip=document.createElement('div');tip.className='explainer';tip.setAttribute('role','tooltip');
  let strong=document.createElement('b');strong.innerText=rec[0];tip.append(strong,rec[1]);document.body.append(tip);
  let r=el.getBoundingClientRect();const top=r.bottom+8;
  tip.style.left=Math.max(14,Math.min(innerWidth-tip.offsetWidth-14,r.left))+'px';
  tip.style.top=(top+tip.offsetHeight>innerHeight-12?r.top-8-tip.offsetHeight:top)+'px';
 }
 document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.matches('.term'))explain(e.target)});
 document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.matches('.term'))dismiss()});
 document.addEventListener('focusin',e=>e.target.matches('.term')?explain(e.target):dismiss());
 document.addEventListener('focusout',dismiss);
 document.addEventListener('click',e=>e.target.matches('.term')?explain(e.target):dismiss());
 document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss();if(e.target.matches('.term')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();explain(e.target)}});
 window.addEventListener('scroll',dismiss,{passive:true});
}
