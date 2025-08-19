
async function loadContent(){
  const r = await fetch('content/content.json',{cache:'no-store'});
  return r.ok ? await r.json() : null;
}
function el(t,a={},c=[]){const n=document.createElement(t);
  Object.entries(a).forEach(([k,v])=>{
    if(k==='class')n.className=v;
    else if(k.startsWith('on')&&typeof v==='function')n.addEventListener(k.slice(2),v);
    else if(k==='html')n.innerHTML=v;
    else n.setAttribute(k,v);
  });
  c.forEach(x=>n.appendChild(typeof x==='string'?document.createTextNode(x):x));
  return n;
}
function header(site){return el('header',{class:'site',id:'top'},[
  el('nav',{class:'nav wrap'},[
    el('a',{class:'brand',href:'#top'},[el('span',{class:'brand__logo','aria-hidden':'true'},['RA']), el('span',{},[site.title])]),
    el('ul',{},[
      el('li',{},[el('a',{href:'#projects'},['Work'])]),
      el('li',{},[el('a',{href:'#research'},['Research'])]),
      el('li',{},[el('a',{href:'#about'},['About'])]),
      el('li',{},[el('a',{href:'#contact'},['Contact'])])
    ])
  ])
]);}
function hero(h){return el('section',{class:'hero'},[
  el('div',{class:'wrap'},[
    el('span',{class:'eyebrow'},['Portfolio']),
    el('h1',{},[h.headline]),
    el('p',{},[h.subhead]),
    el('div',{class:'cta'},[
      el('a',{class:'btn',href:h.cta_primary.href},[h.cta_primary.label]),
      el('a',{class:'btn btn--ghost',href:h.cta_secondary.href},[h.cta_secondary.label])
    ]),
    el('div',{class:'hero__media'},[el('img',{src:h.image,alt:'Hero image'})])
  ])
]);}
function filters(list){
  const w = el('div',{class:'filters'});
  (list||[]).forEach((f,i)=> w.appendChild(el('button',{
    class:'filter','aria-pressed': i===0?'true':'false', onClick:(e)=>{
      w.querySelectorAll('.filter').forEach(b=>b.setAttribute('aria-pressed','false'));
      e.currentTarget.setAttribute('aria-pressed','true');
      const label = e.currentTarget.textContent.trim();
      document.querySelectorAll('[data-card]').forEach(card=>{
        card.style.display = (label==='All' || (card.dataset.tags||'').includes(label)) ? '' : 'none';
      });
    }
  },[f])));
  return w;
}
function gallery(sec){
  const head = el('div',{class:'section__head'},[ el('h2',{},[sec.title]), el('p',{},[sec.intro]), filters(sec.filters) ]);
  const grid = el('div',{class:'grid'});
  (sec.items||[]).forEach(item=>{
    const card = el('article',{class:'card','data-card':'','data-tags': (item.tags||[]).join(' ')},[
      el('div',{class:'card__media'},[ el('img',{src:item.image,alt:item.title}) ]),
      el('div',{class:'card__body'},[
        el('div',{class:'card__title'},[item.title]),
        el('div',{class:'card__desc'},[item.summary]),
        el('div',{class:'card__tags'}, (item.tags||[]).map(t=> el('span',{class:'pill'},[t])))
      ])
    ]);
    card.addEventListener('click', ()=> openModal(item));
    grid.appendChild(card);
  });
  return el('section',{class:'section',id:sec.id},[ el('div',{class:'wrap'},[ head, grid ]) ]);
}
function split(sec){
  return el('section',{class:'section',id:sec.id},[
    el('div',{class:'wrap split'},[
      el('img',{src:sec.image,alt:sec.title}),
      el('div',{},[ el('h2',{},[sec.title]), ...(sec.body||[]).map(p=> el('p',{},[p])) ])
    ])
  ]);
}
function contact(site,sec){
  const useNetlify = (sec.provider||'').toLowerCase()==='netlify';
  const form = useNetlify ? el('form',{class:'contact',name:'contact',method:'POST','data-netlify':'true'},[
    el('input',{type:'hidden',name:'form-name',value:'contact'}),
    el('label',{},['Name', el('input',{name:'name',class:'input',required:true})]),
    el('label',{},['Email', el('input',{name:'email',type:'email',class:'input',required:true})]),
    el('label',{},['Message', el('textarea',{name:'message',rows:'6',class:'input',required:true})]),
    el('button',{class:'submit',type:'submit'},['Send'])
  ]) : el('p',{},['Prefer email? ', el('a',{href:`mailto:${site.email}`},[site.email])]);
  const social = el('ul',{}, (site.social||[]).map(s=> el('li',{},[ el('a',{href:s.url,target:'_blank',rel:'noopener'},[s.label]) ])));
  return el('section',{class:'section',id:sec.id},[ el('div',{class:'wrap'},[
    el('div',{class:'section__head'},[ el('h2',{},[sec.title]), el('p',{},[sec.intro||'']) ]),
    el('div',{class:'contact'},[ form ]),
    el('div',{class:'wrap',style:'margin-top:1.2rem'},[ social ])
  ]) ]);
}
let modalEl=null;
function ensureModal(){
  if (modalEl) return modalEl;
  modalEl = el('div',{id:'modal',style:'position:fixed; inset:0; display:none; background:rgba(0,0,0,.7); z-index:50'},[
    el('div',{style:'max-width:980px; margin:5vh auto; background:#0f1114; color:#fff; border:1px solid #23262a'},[
      el('div',{id:'modal-body',style:'padding:18px'}),
      el('div',{style:'display:flex; justify-content:flex-end; padding:12px; border-top:1px solid #23262a'},[
        el('button',{id:'modal-close',class:'btn'},['Close'])
      ])
    ])
  ]);
  document.body.appendChild(modalEl);
  modalEl.querySelector('#modal-close').addEventListener('click', ()=> modalEl.style.display='none');
  modalEl.addEventListener('click', (e)=>{ if (e.target===modalEl) modalEl.style.display='none'; });
  return modalEl;
}
function openModal(item){
  const m = ensureModal();
  const body = m.querySelector('#modal-body');
  body.innerHTML = '';
  body.appendChild(el('h3',{},[item.title]));
  body.appendChild(el('p',{},[item.summary]));
  if (item.link) body.appendChild(el('p',{},[el('a',{href:item.link,target:'_blank',rel:'noopener'},['Open link'])]));
  if (item.detail && item.detail.images) (item.detail.images).forEach(src=> body.appendChild(el('img',{src,alt:item.title})));
  if (item.detail && item.detail.text) body.appendChild(el('p',{},[item.detail.text]));
  m.style.display='block';
}
function footer(site){ return el('footer',{},[ el('div',{class:'wrap'},[ el('p',{},[`© ${new Date().getFullYear()} ${site.title} — ${site.location||''}`]) ]) ]); }
(async function init(){
  const data = await loadContent(); if (!data) return;
  document.title = `${data.site.title} — Portfolio`;
  const root = document.getElementById('app');
  root.appendChild(header(data.site));
  root.appendChild(hero(data.hero));
  for (const sec of data.sections){
    if (sec.type==='gallery') root.appendChild(gallery(sec));
    else if (sec.type==='split') root.appendChild(split(sec));
    else if (sec.type==='contact') root.appendChild(contact(data.site, sec));
  }
  root.appendChild(footer(data.site));
})();
