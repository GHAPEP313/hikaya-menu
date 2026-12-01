(function(){
const IC={
starters:'<path d="M8 30h32c0 8-7 14-16 14S8 38 8 30z"/><path d="M14 24c2-6 6-8 10-8s8 2 10 8M24 16v-5"/>',
grill:'<path d="M8 40L40 8"/><rect x="14" y="20" width="9" height="9" rx="2" transform="rotate(-45 18 24)"/><rect x="24" y="12" width="9" height="9" rx="2" transform="rotate(-45 28 16)"/><rect x="8" y="28" width="9" height="9" rx="2" transform="rotate(-45 12 32)"/>',
chicken:'<path d="M30 8c8 0 12 6 10 12s-8 10-14 12l-8 8-6-6 8-8c2-6 6-18 10-18z"/><circle cx="12" cy="38" r="3"/>',
burgers:'<path d="M8 22c0-8 7-12 16-12s16 4 16 12z"/><path d="M8 28h32M8 34h32"/><path d="M10 34c0 6 6 8 14 8s14-2 14-8"/>',
desserts:'<path d="M8 38h32L36 20H12z"/><path d="M18 20c0-6 3-9 6-9s6 3 6 9"/><circle cx="24" cy="8" r="2"/>',
drinks:'<path d="M12 12h24l-3 30H15z"/><path d="M12 20h24M28 12l4-6"/>',
other:'<circle cx="24" cy="24" r="14"/><path d="M24 14v10l7 4"/>'};
const svg=(id,s)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="#b5391f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${IC[id]||IC.other}</svg>`;
const UI={search:{ar:'ابحث عن طبق…',en:'Search a dish…'},empty:{ar:'ما لقينا طبق بهالاسم.',en:'No dishes match your search.'},
badge:{hot:{ar:'حار',en:'Spicy'},new:{ar:'جديد',en:'New'},veg:{ar:'نباتي',en:'Vegetarian'},top:{ar:'الأكثر طلباً',en:'Popular'}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s);
const ICV={list:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',grid:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>'};
let view=localStorage.getItem('view')||(innerWidth>=700?'grid':'list');
let lang=localStorage.getItem('lang')||'ar',cfg={},cats=[];
function parse(txt){
  txt.split(/\r?\n/).forEach(raw=>{
    const l=raw.trim();if(!l||l[0]==='#')return;
    if(l.startsWith('==')){const p=l.slice(2).split('|').map(x=>x.trim());cats.push({id:'c'+cats.length,n:{ar:p[0],en:p[1]||p[0]},s:{ar:p[2]||'',en:p[3]||p[2]||''},ic:p[4]||'other',items:[]});return}
    if(l.includes('|')&&cats.length){const p=l.split('|').map(x=>x.trim());
      cats[cats.length-1].items.push({n:{ar:p[0],en:p[1]||p[0]},d:{ar:p[2]||'',en:p[3]||p[2]||''},p:parseFloat(p[4]),b:(p[5]||'').split(',').map(x=>x.trim()).filter(Boolean)});return}
    const m=l.match(/^(\w+):\s*(.*)$/);if(m)cfg[m[1]]=m[2];
  });
}
const c=(k)=>cfg[k+'_'+lang]||cfg[k+'_ar']||'';
function render(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.title=c('name');$('#name').textContent=c('name');$('#tag').textContent=c('tag');
  $('#hours').textContent=c('hours');$('#addr').textContent=c('addr');$('#phone').textContent=cfg.phone||'';
  $('#tel').href='tel:'+(cfg.phone||'').replace(/\s/g,'');$('#foot').textContent=c('footer');
  $('#q').placeholder=UI.search[lang];$('#arlink').textContent=lang==='ar'?'شوف المنيو على الطاولة (AR)':'View the menu on your table (AR)';$('#lang').textContent=lang==='ar'?'EN':'ع';
  const cur=cfg.currency||'$',q=$('#q').value.trim().toLowerCase();let html='',nav='',n=0;
  cats.forEach((k,ci)=>{
    const items=k.items.filter(i=>!q||(i.n[lang]+' '+i.d[lang]).toLowerCase().includes(q));if(!items.length)return;n+=items.length;
    nav+=`<a href="#${k.id}" data-id="${k.id}">${esc(k.n[lang])}</a>`;
    html+=`<section id="${k.id}"><h2><i>${svg(k.ic,30)}</i>${esc(k.n[lang])}</h2><p class="sub">${esc(k.s[lang])}</p><div class="grid">`+items.map(i=>
     `<article class="item" tabindex="0" role="button" data-k="${ci}" data-n="${k.items.indexOf(i)}"><div class="ph">${svg(k.ic,44)}</div><div class="body"><div class="top"><span class="nm">${esc(i.n[lang])}</span>${i.p>0?`<span class="pr">${esc(cur)}${i.p.toFixed(2)}</span>`:''}</div><p class="ds">${esc(i.d[lang])}</p>${i.b.length?`<div class="badges">${i.b.filter(b=>UI.badge[b]).map(b=>`<span class="b ${b}">${UI.badge[b][lang]}</span>`).join('')}</div>`:''}</div></article>`).join('')+'</div></section>';
  });
  $('#menu').innerHTML=html;$('#menu').className='v-'+view;$('#view').innerHTML=ICV[view==='list'?'grid':'list'];$('#view').title=$('#view').ariaLabel=view==='list'?(lang==='ar'?'عرض بجانب بعض':'Side by side'):(lang==='ar'?'عرض تحت بعض':'Stacked');$('#cats').innerHTML=nav;$('#empty').hidden=n>0;$('#empty').textContent=UI.empty[lang];spy();
}
let io;function spy(){const links=[...document.querySelectorAll('#cats a')];io&&io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle('on',l.dataset.id===e.target.id));const a=document.querySelector('#cats a.on');a&&a.scrollIntoView({inline:'center',block:'nearest'})}}),{rootMargin:'-80px 0px -70% 0px'});
  document.querySelectorAll('main section').forEach(s=>io.observe(s));}
const sheet=document.createElement('div');sheet.id='sheet';sheet.hidden=true;document.body.appendChild(sheet);
function openItem(el){const k=cats[+el.dataset.k],i=k.items[+el.dataset.n];if(!i)return;const cur=cfg.currency||'$';
  sheet.innerHTML=`<div class="sh-bg"></div><div class="sh-card" role="dialog" aria-modal="true"><button class="sh-x" type="button" aria-label="${lang==='ar'?'إغلاق':'Close'}">×</button><div class="sh-ph">${svg(k.ic,84)}</div><div class="sh-body"><h3>${esc(i.n[lang])}</h3>${i.p>0?`<div class="sh-pr">${esc(cur)}${i.p.toFixed(2)}</div>`:''}<p>${esc(i.d[lang])}</p>${i.b.filter(b=>UI.badge[b]).length?`<div class="badges">${i.b.filter(b=>UI.badge[b]).map(b=>`<span class="b ${b}">${UI.badge[b][lang]}</span>`).join('')}</div>`:''}<button class="sh-close" type="button">${lang==='ar'?'إغلاق':'Close'}</button></div></div>`;
  sheet.hidden=false;document.body.classList.add('lock');sheet.querySelector('.sh-close').focus();}
function closeItem(){sheet.hidden=true;document.body.classList.remove('lock')}
sheet.addEventListener('click',e=>{if(e.target.closest('.sh-x,.sh-close')||e.target.classList.contains('sh-bg'))closeItem()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeItem()});
$('#menu').addEventListener('click',e=>{const a=e.target.closest('.item');a&&openItem(a)});
$('#menu').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const a=e.target.closest('.item');if(a){e.preventDefault();openItem(a)}}});
fetch('menu.txt?v='+Date.now()).then(r=>r.text()).then(t=>{parse(t);
  $('#lang').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);render()};$('#view').onclick=()=>{view=view==='list'?'grid':'list';localStorage.setItem('view',view);render()};$('#q').oninput=render;render();
}).catch(()=>{$('#empty').hidden=false;$('#empty').textContent='Menu failed to load.'});
})();
