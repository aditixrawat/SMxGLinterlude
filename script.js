(function(){
var IMG=function(n){return 'assets/sm-clean/'+n+'.png'};
var PRICE='INR 0000.00';
var W=['UK3','UK4','UK5','UK6','UK7','UK8'],M=['UK6','UK7','UK8','UK9','UK10','UK11'];
var PRODUCTS=[
 {id:'lasya',name:'LASYA',type:'Ballerina',g:'WOMEN',colours:[['Cherry Patent','#6E1F2A','lasya-cherry-patent'],['Butter Yellow Satin','#ECE99B','lasya-butter'],['Champagne Gold','#D8C3A0','lasya-champagne'],['Black Patent','#1C1A1B','lasya-black-patent']]},
 {id:'aanya',name:'AANYA',type:'Ballerina Mule',g:'WOMEN',colours:[['Champagne Gold','#D8C3A0','aanya-champagne'],['Cream','#D8CFC6','aanya-chalk']]},
 {id:'nivaan-w',name:'NIVAAN-W',type:'Mule',g:'WOMEN',colours:[['Cherry','#6E1F2A','nivaan-w-cherry'],['Taupe','#9F8973','nivaan-w-chalk-taupe']]},
 {id:'nivaan-m',name:'NIVAAN-M',type:'Mule',g:'MEN',colours:[['Brown','#5A3A2C','nivaan-m-brown'],['Beige','#A38F7B','nivaan-m-taupe']]},
 {id:'reyan-m',name:'REYAN-M',type:'Collapsible Sneaker',g:'MEN',colours:[['Beige','#CFC6B4','reyan-m-chalk'],['Brown','#5A3A2C','reyan-m-brown'],['Olive','#5B5A3E','reyan-m-olive']]},
 {id:'reyan-w',name:'REYAN-W',type:'Collapsible Sneaker',g:'WOMEN',colours:[['Cherry','#6E1F2A','reyan-w-cherry'],['Clay','#C08D74','reyan-w-clay']]}
];
var CRAFT=[
 {n:'01',t:'Jutti inspired',d:'Hand-stitched, jutti inspired toe box.',src:'https://cdn.shopify.com/s/files/1/0693/2385/0012/files/simple-studio-1796343897114-i9pzm.jpg?v=1796343900',origin:'50% 50%',zoom:1},
 {n:'02',t:'Jamdani Panelwork',d:'Sheer side panels layered with intricate jamdani threadwork',src:'https://cdn.shopify.com/s/files/1/0693/2385/0012/files/simple-other-1796344878836-f6t8p.jpg?v=1796344882',origin:'70% 100%',zoom:1.25},
 {n:'03',t:'Jharokha Pattern work',d:'Cut Jharokha work on the side panels',src:'https://cdn.shopify.com/s/files/1/0693/2385/0012/files/simple-studio-1796344689731-3idfv.jpg?v=1796344693',origin:'100% 50%',zoom:1.09}
];
var FAQS=[
 {q:'How do I care for them?',a:'Wipe with a cloth or soft brush to remove dust. Air-dry naturally; avoid heat exposure. Store with paper stuffing to maintain shape. Keep away from water and excessive moisture.'},
 {q:'What is inside?',a:'Ortholite cushioned footbed and smooth leather lining across the collection.'},
 {q:'How do I find my size?',a:'All styles are in UK sizes. Open the size chart from the collection bar or the size picker to match your foot length.'}
];
var CHART={
 WOMEN:[['UK3','36','5','22.5'],['UK4','37','6','23.3'],['UK5','38','7','24.1'],['UK6','39','8','24.9'],['UK7','40','9','25.7'],['UK8','41','10','26.5']],
 MEN:[['UK6','40','7','24.9'],['UK7','41','8','25.7'],['UK8','42','9','26.5'],['UK9','43','10','27.3'],['UK10','44','11','28.2'],['UK11','45','12','29.0']]
};
/* pricing, colour names and product names: from the Final SM<>SKU sheet */
var SHEET={
 'nivaan-m-brown':{c:'Chocolate',p:'₹10,999',n:'Gully Labs X Steve Madden - NIVAAN ( Chocolate )'},
 'nivaan-m-taupe':{c:'Beige',p:'₹10,999',n:'Gully Labs X Steve Madden - NIVAAN ( Beige )'},
 'nivaan-w-chalk-taupe':{c:'Taupe',p:'₹10,999',n:'Gully Labs X Steve Madden - NIVAAN For Women ( Taupe )'},
 'nivaan-w-cherry':{c:'Burgundy',p:'₹10,999',n:'Gully Labs X Steve Madden - NIVAAN For Women ( Burgundy )'},
 'reyan-w-cherry':{c:'Burgundy',p:'₹11,999',n:'Gully Labs X Steve Madden - REYAN For Women ( Burgundy )'},
 'reyan-w-clay':{c:'Clay',p:'₹11,999',n:'Gully Labs X Steve Madden - REYAN For Women ( Clay )'},
 'reyan-m-brown':{c:'Chocolate',p:'₹11,999',n:'Gully Labs X Steve Madden - REYAN ( Chocolate )'},
 'reyan-m-chalk':{c:'Beige',p:'₹11,999',n:'Gully Labs X Steve Madden - REYAN ( Beige )'},
 'reyan-m-olive':{c:'Dark Olive',p:'₹11,999',n:'Gully Labs X Steve Madden - REYAN ( Dark Olive )'},
 'lasya-champagne':{c:'Champagne',p:'₹9,999',n:'Gully Labs X Steve Madden - LASYA For Women ( Champagne )'},
 'lasya-butter':{c:'Yellow',p:'₹9,999',n:'Gully Labs X Steve Madden - LASYA For Women ( Yellow )'},
 'lasya-black-patent':{c:'Black Crinkle',p:'₹9,999',n:'Gully Labs X Steve Madden - LASYA For Women ( Black Crinkle )'},
 'lasya-cherry-patent':{c:'Burgundy',p:'₹9,999',n:'Gully Labs X Steve Madden - LASYA For Women ( Burgundy )'},
 'aanya-chalk':{c:'Cream',p:'₹10,999',n:'Gully Labs X Steve Madden - AANYA For Women ( Black )'},
 'aanya-champagne':{c:'Champagne',p:'₹10,999',n:'Gully Labs X Steve Madden - AANYA For Women ( Champagne )'}
};
var VARIANTS=[];PRODUCTS.forEach(function(p){p.colours.forEach(function(c){var d=SHEET[c[2]]||{};VARIANTS.push({key:p.id+'-'+c[2],pid:p.id,name:p.name,type:p.type,g:p.g,colour:d.c||c[0],hex:c[1],file:c[2],price:d.p||PRICE,full:(d.n||p.name).replace(/\s*\([^)]*\)\s*$/,''),ecom:true})})});
var $=function(id){return document.getElementById(id)};
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
var tab='ALL',chartG='WOMEN',quick=null,cart=0,toastT;

/* header / anchors */
document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;e.preventDefault();window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-100,behavior:'smooth'})})});

/* shop */
function renderTabs(){var w=$('tabs');w.innerHTML='';[['ALL','All'],['WOMEN','Women'],['MEN','Men']].forEach(function(t){var b=el('button','tab'+(tab===t[0]?' on':''),t[1]);b.onclick=function(){tab=t[0];renderTabs();renderGrid()};w.appendChild(b)})}
/* silhouette buttons: tap one to browse that style, tap again to see all */
var SILS=[['lasya','Lasya · Ballerina','ribbon-flat'],['nivaan','Nivaan · Mule','sneaker-mule'],['reyan','Reyan · Sneaker','crochet-sneaker'],['aanya','Aanya · Ballerina Mule','slingback-flat']],sil=null;
function renderSil(){var w=$('sils');w.innerHTML='';SILS.forEach(function(s){var b=el('button','sil__b'+(sil===s[0]?' on':''),'<span class="sil__ic" style="--ic:url(assets/silhouettes/'+s[2]+'.svg)"></span>');b.setAttribute('aria-label',s[1]);b.setAttribute('aria-pressed',sil===s[0]?'true':'false');b.title=s[1];b.onclick=function(){sil=sil===s[0]?null:s[0];renderSil();renderGrid()};w.appendChild(b)})}
/* empty silhouette for the chosen gender: say so, then lead straight to the next silhouette that has pairs */
function nextSil(){var i=0;SILS.forEach(function(s,n){if(s[0]===sil)i=n});for(var k=1;k<=SILS.length;k++){var s=SILS[(i+k)%SILS.length];if(s[0]!==sil&&VARIANTS.some(function(v){return(tab==='ALL'||v.g===tab)&&v.pid.split('-')[0]===s[0]}))return s}return null}
function emptyState(){var men=tab==='MEN',w=men?'men':'women',nx=nextSil(),d=el('div','grid__empty');
 d.innerHTML='<p class="grid__empty-t">'+(men?'The girls got here first.':'The boys got here first.')+'</p><p class="grid__empty-d">No '+w+'\u2019s pairs in this silhouette yet. Find your next favourite in other styles.</p><div class="grid__empty-a"></div>';
 var a=d.querySelector('.grid__empty-a');
 if(nx){var b=el('button','empty__cta','<span class="sil__ic" style="--ic:url(assets/silhouettes/'+nx[2]+'.svg)"></span><span>Shop '+w+'\u2019s '+nx[1].replace(' \u00b7 ',' ')+'</span><b aria-hidden="true">\u2192</b>');b.onclick=function(){sil=nx[0];renderSil();renderGrid()};a.appendChild(b)}
 var all=el('button','link','See all '+w+'\u2019s styles');all.onclick=function(){sil=null;renderSil();renderGrid()};a.appendChild(all);
 return d}
function renderGrid(){var g=$('grid');g.innerHTML='';var list=VARIANTS.filter(function(v){return(tab==='ALL'||v.g===tab)&&(!sil||v.pid.split('-')[0]===sil)});
 if(!list.length)g.appendChild(emptyState());
 list.forEach(function(v){
 var a=el('article','card');
 a.innerHTML='<div class="card__img'+(v.ecom?' ecom':'')+'">'+(v.ecom?'<div class="slides"><div class="slide s1"><img src="assets/ecom/'+v.file+'-1.jpg" alt="'+v.full+', '+v.colour+'" loading="lazy" width="1000" height="1000"></div><div class="slide s2"><img src="assets/ecom/'+v.file+'-2.jpg" alt="" loading="lazy" width="1000" height="1000"></div></div><div class="zones" aria-hidden="true"><span class="zl"></span><span class="zr"></span></div><div class="dots" aria-hidden="true"><i class="d1"></i><i class="d2"></i></div>':'<img src="'+IMG(v.file)+'" alt="'+v.full+', '+v.colour+'" loading="lazy">')+'<div class="pills" role="group" aria-label="Quick add, select a size"></div></div><div class="card__info"><div class="card__n">'+v.full+'</div><div class="card__p">'+v.price+'</div><div class="card__r"><div class="card__c"><span class="dot" style="background:'+v.hex+'"></span>'+v.colour+'</div><button class="add" aria-label="Add '+v.full.replace(/"/g,'')+', '+v.colour+', to bag">Add</button></div></div>';
 var pl=a.querySelector('.pills');(v.g==='MEN'?M:W).forEach(function(z){var p=el('button','pill',z.replace('UK',''));p.setAttribute('aria-label','Add size '+z+' to bag');p.onclick=function(e){e.stopPropagation();addToBag(v,z)};pl.appendChild(p)});
 var ci=a.querySelector('.card__img'),ab=a.querySelector('.add');
 ab.onclick=function(e){e.stopPropagation();var on=!ci.classList.contains('size-active');document.querySelectorAll('.card__img.size-active').forEach(function(x){x.classList.remove('size-active')});ci.classList.toggle('size-active',on);ab.setAttribute('aria-expanded',on);if(on){pl.classList.remove('nudge');void pl.offsetWidth;pl.classList.add('nudge');try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}};g.appendChild(a)})}
renderTabs();renderSil();renderGrid();

/* craft */
CRAFT.forEach(function(c){var a=el('article','cc');a.innerHTML='<div class="cc__img'+(c.src?' photo':'')+'"><img src="'+(c.src||IMG(c.img))+'" alt="'+c.t+'" loading="lazy" style="object-position:'+c.origin+';transform:scale('+c.zoom+');transform-origin:'+c.origin+'"></div><div class="cc__t"><div class="cc__n">'+c.n+' / 03</div><div class="cc__h">'+c.t+'</div><div class="cc__d">'+c.d+'</div></div>';$('craft').appendChild(a)});

/* lookbook: a tile uses its entry in LOOK_SRC when it has one, otherwise assets/lookbook/look-N.jpg (look 3 is assets/lookbook/look-3.jpg) */
var LOOK_SRC={1:'https://cdn.shopify.com/s/files/1/0693/2385/0012/files/simple-other-1796360356838-7dplx.jpg?v=1796360',2:'https://cdn.shopify.com/s/files/1/0693/2385/0012/files/simple-other-1796360796917-nerra.jpg?v=1796360800',4:'https://cdn.shopify.com/s/files/1/0693/2385/0012/files/simple-other-1796361915649-gsy37.jpg?v=1796361919'};
/* a soft blur over a spot on a tile (x, y, size as % of the tile): e.g. to hide a watermark; none needed right now */
var LOOK_BLUR={};
[1,2,3,4].forEach(function(i){var t=el('div','look__t');var bl=LOOK_BLUR[i];if(bl){t.classList.add('blur-spot');t.style.setProperty('--bx',bl.x+'%');t.style.setProperty('--by',bl.y+'%');t.style.setProperty('--bs',bl.s+'%')}var im=new Image();im.alt='Look 0'+i;im.onload=function(){t.appendChild(im)};im.src=LOOK_SRC[i]||'assets/lookbook/look-'+i+'.jpg';$('look').appendChild(t)});

/* faq */
FAQS.forEach(function(f,i){var d=el('div','fq'+(i===0?' open':''));d.innerHTML='<button><span>'+f.q+'</span><b>'+(i===0?'−':'+')+'</b></button><p>'+f.a+'</p>';d.querySelector('button').onclick=function(){var o=d.classList.contains('open');document.querySelectorAll('.fq').forEach(function(x){x.classList.remove('open');x.querySelector('b').textContent='+'});if(!o){d.classList.add('open');d.querySelector('b').textContent='−'}};$('faq').appendChild(d)});

/* quick add */
function openQuick(v){quick=v;$('qName').textContent=v.full;$('qMeta').textContent=v.colour+' · '+v.price;var s=$('sizes');s.innerHTML='';(v.g==='MEN'?M:W).forEach(function(z){var b=el('button','',z);b.onclick=function(){closeQuick();addToBag(v,z)};s.appendChild(b)});$('sheet').classList.add('on');$('qScrim').classList.add('on')}
document.addEventListener('click',function(e){if(!e.target.closest||e.target.closest('.pills'))return;document.querySelectorAll('.card__img.size-active').forEach(function(x){x.classList.remove('size-active')})});
function addToBag(v,z){cart++;var bg=$('bag');bg.textContent=cart;bg.classList.add('on');toast('Added '+v.full+' · '+v.colour+', '+z)}
function closeQuick(){$('sheet').classList.remove('on');$('qScrim').classList.remove('on')}
$('qClose').onclick=closeQuick;$('qScrim').onclick=closeQuick;
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},2400)}

/* size chart */
function renderChart(){var ct=$('ctabs');ct.innerHTML='';[['WOMEN','Women'],['MEN','Men']].forEach(function(t){var b=el('button',chartG===t[0]?'on':'',t[1]);b.onclick=function(){chartG=t[0];renderChart()};ct.appendChild(b)});
 var h='';['UK','EU','US','Foot (cm)'].forEach(function(x){h+='<span class="h">'+x+'</span>'});CHART[chartG].forEach(function(r){r.forEach(function(x){h+='<span>'+x+'</span>'})});$('ctable').innerHTML=h}
document.querySelectorAll('[data-chart]').forEach(function(b){b.onclick=function(){chartG=quick?quick.g:(tab==='MEN'?'MEN':'WOMEN');renderChart();$('chart').classList.add('on');$('cScrim').classList.add('on')}});
function closeChart(){$('chart').classList.remove('on');$('cScrim').classList.remove('on')}
$('cClose').onclick=closeChart;$('cScrim').onclick=closeChart;
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeChart();closeQuick()}});

/* taxi: scroll-driven wipe + drift */
var taxi=$('taxi'),tImgs=$('taxiImgs'),mum=$('taxiMum'),nyc=$('taxiNyc'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var clamp=function(v){return Math.min(1,Math.max(0,v))};
function onScroll(){var r=taxi.getBoundingClientRect(),vh=innerHeight||800,p=clamp((vh-r.top)/(vh+r.height)),w=clamp((p-.25)/.5)*100;
 if(reduce){w=100;p=.5}
 /* soft blend instead of a hard cut: the boundary b sweeps right to left across the pair; each image fades through a band of 2*F percent around it.
    The New York cab is drawn at scale NK shifted by NX (see .taxi__imgs #taxiNyc in css), so its mask is mapped back into its own coordinates. */
 var F=7,NK=.978,NX=-.1,b=(100+2*F)*(1-w/100)-F,bn=(b-NX)/NK,fn=F/NK;
 var gi='linear-gradient(90deg,#000 '+(b-F)+'%,transparent '+(b+F)+'%)',gn='linear-gradient(90deg,transparent '+(bn-fn)+'%,#000 '+(bn+fn)+'%)';
 tImgs.style.transform='translateX('+((.5-p)*24)+'%)';mum.style.webkitMaskImage=mum.style.maskImage=gi;nyc.style.webkitMaskImage=nyc.style.maskImage=gn}
var raf;addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;onScroll()})},{passive:true});addEventListener('resize',onScroll);onScroll();

/* agency strip: stripe wipe between the two lockup orders */
var ag=$('ag'),step=0,flip=false,tw;
function tween(to){cancelAnimationFrame(tw);var from=step,t0=performance.now();(function f(now){var k=Math.min(1,(now-t0)/420);step=Math.round(from+(to-from)*k);ag.style.setProperty('--ag',step);if(k<1)tw=requestAnimationFrame(f)})(t0)}
if(!reduce)setInterval(function(){flip=!flip;tween(flip?8:0)},3200);
})();
