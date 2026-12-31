/* Tabula — interface, tour de jeu, sauvegarde. */
const $=i=>document.getElementById(i), CLE='legio-tabula-1';
let E, choisi=null, cible=null, passe=[], journal=[], dernier=null, menu=true, duo=false, occupe=false, partie=0, curseur=76, choix='bibracte';
const unite=id=>E.u.find(u=>u.id===id), humain=()=>!occupe&&!E.fini&&!menu&&(duo||E.camp===0);
const attends=ms=>new Promise(r=>setTimeout(r,ms));
const pc=x=>Math.round(x*100)+' %', nb=x=>x.toFixed(1).replace('.',',');
const nom=(t,c)=>t==='general'?BATAILLES[E.b].noms[c]:TYPES[t].nom;
const etat=()=>({E,journal,menu,duo,choix});
function sauver(){try{localStorage.setItem(CLE,JSON.stringify(etat()));}catch{}}

/* ---- plateau ---- */
function monter(){
  const B=BATAILLES[E.b], [x,y,w,h]=VB, r=document.documentElement;
  const st=B.eux_c; r.querySelector('#coul').textContent=`.c1{--e:${st[0]};--o:${st[1]};--k:${st[2]}}`;
  $('plateau').setAttribute('viewBox',VB.join(' '));
  $('plateau').innerHTML=`<defs>${SYMBOLES}<clipPath id="champ"><rect x="${x+14}" y="${y+14}" width="${w-28}" height="${h-28}" rx="6"/></clipPath>
    <linearGradient id="bois" x2="1" y2="1"><stop stop-color="#94602f"/><stop offset="1" stop-color="#5d3617"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#bois)"/><rect x="${x+11}" y="${y+11}" width="${w-22}" height="${h-22}" rx="8" fill="#2f1a0a"/>
    ${[[x+12,y+12],[x+w-12,y+12],[x+12,y+h-12],[x+w-12,y+h-12]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="8" fill="#e0b953" stroke="#6d4a16" stroke-width="2"/>`).join('')}
    <g clip-path="url(#champ)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${B.sol[0]}"/>${terrain(E.b)}</g>
    <g id="cases"></g><polygon id="curseur" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="6 5"/><g id="unites"></g><g id="effets"></g>`;
}
function peindre(){
  const u=unite(choisi), moi=humain(), B=BATAILLES[E.b];
  /* cases atteignables */
  const p=u&&moi&&u.c===E.camp?portee(E,u):new Map();
  $('cases').innerHTML=[...p.keys()].map(i=>{const [x,y]=xy(i), touche=cibles(E,{...u},i).length;
    return `<polygon points="${hexa(i,.92)}" fill="#fff6d8" fill-opacity=".42" stroke="#fff6d8" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="${touche?9:6}" fill="${touche?'#c8281a':'#5a3a14'}"/>`;}).join('');
  $('curseur').setAttribute('points',hexa(curseur,.95));
  /* pièces : on garde les nœuds pour que les déplacements glissent */
  const G=$('unites'), vus=new Set(), tir=u&&moi&&u.c===E.camp?cibles(E,u).map(v=>v.id):[];
  for(const v of [...E.u].sort((a,b)=>a.p-b.p)){
    let g=$('u'+v.id); const [x,y]=xy(v.p), neuf=!g;
    if(neuf){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='u'+v.id;g.dataset.f=-1;G.append(g);}
    vus.add(g.id);
    if(+g.dataset.f!==v.f){g.dataset.f=v.f;g.innerHTML=`<g class="corps"><rect class="anneau" x="-41" y="-17" width="82" height="50" rx="11" fill="none" stroke="#ffe08a" stroke-width="3"/>${piece(v)}</g>`;}
    g.style.transform=`translate(${x}px,${y}px)`;
    const mien=!menu&&v.c===E.camp&&!E.fini, peut=mien&&(portee(E,v).size||cibles(E,v).length);
    g.setAttribute('class','unite c'+v.c+(mien&&!peut?' fini':'')+(peut&&moi?' prete':'')+(v.id===choisi?' choisie':'')+(tir.includes(v.id)?' cible':'')+(v.id===cible?' visee':''));
  }
  [...G.children].forEach(g=>{if(!vus.has(g.id)) g.remove();});
  $('score').innerHTML=[0,1].map(c=>`<div class="camp c${c}${!menu&&E.camp===c?' joue':''}"><b>${B.peuple[c]}</b><span class="moral" role="img" aria-label="Moral ${E.moral[c]} sur ${B.moral[c]}">${[...Array(B.moral[c]).keys()].map(k=>`<i class="${k<E.moral[c]?'':'vide'}"></i>`).join('')}</span></div>`).join('');
  $('panneau').innerHTML=menu?vueMenu():E.fini?vueFin():vueTour(u);
  sauver();
}

/* ---- panneau ---- */
function vueMenu(){
  const B=BATAILLES[choix];
  return `<h2>Choisis ta bataille</h2>${Object.entries(BATAILLES).map(([k,b])=>`<button class="bat" data-a="bat" data-v="${k}" aria-pressed="${k===choix}"><b>${b.nom}</b><span>${b.date} · ${b.niveau}</span></button>`).join('')}
  <p>${B.texte}</p><p>${B.conseil}</p>
  <div class="rang"><button data-a="duo" data-v="0" class="${duo?'':'or'}" aria-pressed="${!duo}">Contre ${B.noms[1]}</button><button data-a="duo" data-v="1" class="${duo?'or':''}" aria-pressed="${duo}">Deux joueurs</button></div>
  <button class="or" data-a="lancer">Livrer bataille</button>`;
}
function vueTour(u){
  const B=BATAILLES[E.b], moi=humain(), v=unite(cible);
  let h=`<div class="rang" style="align-items:center"><h2>Tour ${E.tour}<small style="font-size:16px"> / ${NUIT}</small></h2><div class="ordres" role="img" aria-label="${E.ordres} ordres restants">${[...Array(ORDRES).keys()].map(k=>`<i class="${k<E.ordres?'':'vide'}"></i>`).join('')}&nbsp;${E.ordres} ordre${E.ordres>1?'s':''}</div></div>`;
  if(!moi) h+=`<p>${B.noms[E.camp]} donne ses ordres…</p>`;
  else if(!u) h+=`<p>${duo?`À ${B.noms[E.camp]} de jouer. `:''}Touche une unité cerclée d’or. Un ordre lui permet d’avancer, puis d’attaquer.</p>`;
  if(u&&!(v&&moi)){
    const T=TYPES[u.t], mien=u.c===E.camp&&moi, c=mien?cibles(E,u):[], bouge=mien&&portee(E,u).size;
    h+=`<div class="fiche">${vignette(u.t,u.c)}<h3>${nom(u.t,u.c)}</h3><p>Force ${u.f}/${T.f} · ${T.mv} cases · ${T.d} dé${T.d>1?'s':''}${T.tir?` · tir ${T.tir} dés à ${T.portee} cases`:''}. Blessée sur ${T.seuil}+.<br>${TERRAINS[sol(E,u.p)]}${enLigne(E,u)?', rangs serrés':''}.</p></div>`;
    if(mien) h+=`<p>${c.length?'Touche un ennemi cerclé de rouge pour l’attaquer'+(bouge?', ou une case claire pour avancer.':'.'):bouge?'Touche une case claire. Un point rouge : de là, tu pourras frapper.':'Cette unité ne peut plus rien faire ce tour-ci.'}</p>`;
    else h+=`<p>${T.note}</p>`;
    if(mien&&T.ligne){const g=[0,1].map(d=>planLigne(E,u,d).length);
      h+=`<div class="rang"><button data-a="ligne" data-v="0" ${g[0]<2?'disabled':''}>↖ Avancer en ligne${g[0]>1?` (${g[0]})`:''}</button><button data-a="ligne" data-v="1" ${g[1]<2?'disabled':''}>Avancer en ligne${g[1]>1?` (${g[1]})`:''} ↗</button></div>`.replace(/↖|↗/g,x=>u.c?{'↖':'↙','↗':'↘'}[x]:x);
      if(g[0]>1||g[1]>1) h+=`<p>Toute la ligne avance d’un pas pour deux ordres.</p>`;}
    if(mien&&peutReformer(E,u)) h+=`<button data-a="reformer">Reformer les rangs (+1 force, une seule fois)</button>`;
  }
  if(u&&v&&moi){
    const x=prevoir(E,u,v);
    if(x) h+=`<div class="combat"><h3>${nom(u.t,u.c)} contre ${nom(v.t,v.c)}</h3><ul><li><span>${x.tir?'Tir':'Au contact'}</span><span>${x.base} dé${x.base>1?'s':''}</span></li>${x.mods.map(([t,n])=>`<li><span>${t}</span><span>${n>0?'+':'−'}${Math.abs(n)}</span></li>`).join('')}<li><b>Total, blesse sur ${x.seuil}+</b><b>${x.n} dé${x.n>1?'s':''}</b></li></ul>
      <div class="prev"><div><b>${nb(x.perte)}</b><span>pertes infligées</span></div><div><b>${pc(x.mort+x.repousse)}</b><span>repoussée ou détruite</span></div><div><b>${nb(x.riposte)}</b><span>pertes subies</span></div></div>
      ${x.encercle?'<p>Sans issue : si elle doit reculer, elle perd un homme de plus.</p>':''}<button class="or" data-a="attaquer">Attaquer</button></div>`;
  }else if(dernier) h+=vueCombat(dernier);
  if(moi) h+=`<div class="rang"><button data-a="annuler" ${passe.length?'':'disabled'}>Annuler</button><button data-a="fin" class="${E.ordres?'':'or'}">Finir le tour</button></div>`;
  return h+`<ul class="journal">${journal.slice(0,6).map(t=>`<li>${t}</li>`).join('')}</ul>`;
}
const vueCombat=e=>`<div class="combat"><h3>${nom(e.nu,e.cu)} contre ${nom(e.nv,1-e.cu)}</h3><div class="des">${e.jet.l.map(n=>faceDe(n,n>=e.jet.s)).join('')}</div>${e.riposte?`<p>Riposte</p><div class="des">${e.riposte.l.map(n=>faceDe(n,n>=e.riposte.s)).join('')}</div>`:''}<p>${phrase(e)}</p></div>`;
function vueFin(){
  const B=BATAILLES[E.b], g=E.fini.g, q=E.fini.cause==='nuit';
  const titre=g<0?'Nul ne l’emporte':duo?`${B.noms[g]} est vainqueur`:g?'Défaite':'Victoire';
  const suite=Object.keys(BATAILLES)[Object.keys(BATAILLES).indexOf(E.b)+1];
  return `<h2 style="font-size:36px">${titre}</h2><p>${q?'La nuit sépare les armées.':`${B.peuple[1-g]} : le moral cède au tour ${E.tour}, l’armée se débande.`}</p>
  <div class="combat"><ul>${[0,1].map(c=>`<li><span>${B.peuple[c]}, pertes</span><b>${E.pertes[c]}</b></li><li><span>${B.peuple[c]}, unités debout</span><b>${E.u.filter(u=>u.c===c).length}</b></li>`).join('')}</ul></div>
  ${!g&&!duo&&suite?`<button class="or" data-a="suivante" data-v="${suite}">Bataille suivante : ${BATAILLES[suite].nom}</button>`:''}
  <button data-a="lancer" class="${!g&&!duo&&suite?'':'or'}">Rejouer ${B.nom}</button><button data-a="menu">Choisir une autre bataille</button>`;
}
function phrase(e){
  const p=n=>`${n} perte${n>1?'s':''}`;
  let s=`${BATAILLES[E.b].peuple[e.cu]}, ${nom(e.nu,e.cu)} : ${e.tir?'tir':'assaut'}, ${e.perte?p(e.perte):'aucune perte'}`;
  if(e.mort) s+=`, ${nom(e.nv,1-e.cu)} hors de combat`; else if(e.recul>=0) s+=', l’ennemi recule'; else if(e.encercle) s+=', et nulle part où fuir';
  if(e.panique) s+='. Les éléphants paniquent';
  if(e.riposte) s+=`. Riposte : ${e.subi?p(e.subi):'sans effet'}${e.tombe?', l’assaillant est anéanti':''}`;
  return s+'.';
}

/* ---- actions ---- */
function noter(t){journal.unshift(t);journal.length=Math.min(journal.length,12);}
function memoriser(){passe.push(JSON.stringify(E));}
async function annoncer(t,ms=1300){const a=$('annonce');a.textContent=t;a.classList.add('vu');await attends(ms);a.classList.remove('vu');}
function montrerCombat(e){
  dernier=e; noter(phrase(e)); 
  for(const [i,n] of e.degats){
    const [x,y]=xy(i), t=document.createElementNS('http://www.w3.org/2000/svg','text');
    t.setAttribute('class','perte');t.setAttribute('x',x);t.setAttribute('y',y-12);t.textContent=n?'−'+n:'0';$('effets').append(t);setTimeout(()=>t.remove(),1250);
  }
  peindre();
  for(const id of [e.u,e.v]){const c=$('u'+id)?.firstElementChild;if(c){c.classList.add('choc');setTimeout(()=>c.classList.remove('choc'),340);}}
}
function lancer(k){partie++;occupe=false;choix=k;E=nouvelle(k);choisi=cible=dernier=null;passe=[];journal=[];menu=false;monter();peindre();
  annoncer(`${BATAILLES[k].nom}, ${BATAILLES[k].date}`,1500);if(innerWidth<=900) scrollTo(0,0);}
function toucher(i){
  curseur=i; if(menu||E.fini) return;
  const v=sur(E,i), u=unite(choisi);
  if(!humain()) return;
  if(u&&u.c===E.camp){
    if(v&&v.c!==u.c&&cibles(E,u).includes(v)){if(cible===v.id) return attaque(); cible=v.id; return peindre();}
    if(!v&&portee(E,u).has(i)){memoriser();deplacer(E,u,i);dernier=null;cible=null;if(!cibles(E,u).length) choisi=null;return peindre();}
  }
  cible=null; choisi=v&&v.id!==choisi?v.id:null; if(v) dernier=null; peindre();
}
function attaque(){
  const u=unite(choisi), v=unite(cible); if(!humain()||!u||!v) return;
  passe=[]; const e=attaquer(E,u,v); choisi=cible=null; montrerCombat(e); if(E.fini) finir();
}
function finir(){annoncer(E.fini.g<0?'La nuit tombe':`${BATAILLES[E.b].peuple[1-E.fini.g]} en déroute`,1800);}
async function passerTour(){
  if(!humain()) return;
  choisi=cible=dernier=null; passe=[]; changer(); await suite();
}
function changer(){
  const ev=finTour(E), B=BATAILLES[E.b];
  if(ev.pillage>=0){noter(`Le camp de ${B.noms[ev.pillage]} est au pillage : un point de moral perdu.`);}
  if(ev.renforts){noter(ev.renforts);annoncer(ev.renforts,2300);}
  peindre(); if(E.fini) finir();
}
async function suite(){
  if(E.fini||menu) return;
  if(duo) return annoncer(`À ${BATAILLES[E.b].noms[E.camp]}`,900);
  if(E.camp!==1) return;
  const n=partie; occupe=true; peindre(); await attends(550);
  while(n===partie&&!E.fini){
    const e=jouerIA(E); if(!e) break;
    if(e.combat){montrerCombat(e.combat);await attends(1250);}
    else{if(e.k==='ligne') noter(`${BATAILLES[E.b].noms[1]} fait avancer toute sa ligne.`);peindre();await attends(520);}
  }
  if(n!==partie) return;
  occupe=false; if(E.fini){peindre();return finir();}
  changer();
}
const ACTIONS={
  bat:k=>{choix=k;E=nouvelle(k);monter();peindre();}, duo:v=>{duo=v==='1';peindre();},
  lancer:()=>lancer(menu?choix:E.b), suivante:lancer, menu:ouvrirMenu, attaquer:attaque, fin:passerTour,
  annuler:()=>{if(!humain()||!passe.length) return;E=JSON.parse(passe.pop());choisi=cible=null;peindre();},
  ligne:d=>{const u=unite(choisi);if(!humain()||!u) return;const av=JSON.stringify(E);if(avancerLigne(E,u,+d)){passe.push(av);dernier=null;}peindre();},
  reformer:()=>{const u=unite(choisi);if(!humain()||!u) return;memoriser();reformer(E,u);choisi=null;peindre();},
};
function ouvrirMenu(){partie++;occupe=false;menu=true;choisi=cible=dernier=null;passe=[];choix=E.b;E=nouvelle(choix);journal=[];monter();peindre();}

/* ---- événements ---- */
$('panneau').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){const {a,v}=b.dataset;ACTIONS[a](v);$('panneau').querySelector(`[data-a="${a}"]${v?`[data-v="${v}"]`:''}`)?.focus({preventScroll:true});}});
$('plateau').addEventListener('click',e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('plateau').getScreenCTM().inverse()); let m=-1,d=R*R;
  for(let i=0;i<CASES;i++){const [x,y]=xy(i),q=(x-p.x)**2+(y-p.y)**2;if(q<d){d=q;m=i;}} if(m>=0) toucher(m);
});
$('plateau').addEventListener('keydown',e=>{
  const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(D){const j=caseDe(col(curseur)+D[0],rang(curseur)+D[1]);if(j>=0) curseur=j;$('curseur').setAttribute('points',hexa(curseur,.95));}
  else if(e.key==='Enter'||e.key===' ') toucher(curseur); else return; e.preventDefault();
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&choisi!==null&&!$('regles').open){choisi=cible=null;peindre();}});
$('b-menu').onclick=ouvrirMenu; $('b-regles').onclick=()=>$('regles').showModal(); $('r-fermer').onclick=()=>$('regles').close();
$('retour').hidden=!(location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$|github\.io$/.test(location.hostname));
$('r-corps').innerHTML=`<p>Brise le moral adverse avant le sien. Chaque unité détruite coûte un point, le général deux. Finir son tour sur le camp ennemi en coûte un aussi. Au tour ${NUIT}, la nuit tombe : l’armée la moins entamée l’emporte.</p>
<h3>Donner des ordres</h3><ul><li>${ORDRES} ordres par tour. Un ordre : une unité avance, puis attaque.</li><li>« Avancer en ligne » fait marcher ensemble toute l’infanterie lourde qui se touche, pour deux ordres. Une unité de la ligne peut ensuite attaquer pour un ordre de plus.</li><li>Une unité s’arrête au contact de l’ennemi, en forêt et dans la rivière. On traverse ses propres troupes.</li></ul>
<h3>Combattre</h3><ul><li>On jette les dés de l’attaquant ; ceux qui atteignent le seuil de la cible lui coûtent un homme.</li><li>Deux pertes d’un coup : la cible recule et ne riposte pas. Si elle ne peut pas reculer, une perte de plus.</li><li>Sinon elle riposte, avec un dé de moins. On ne riposte pas à un tir.</li></ul>
<h3>Manœuvrer</h3><ul><li><b>Prise en étau</b> : +1 dé par autre unité amie au contact de la cible, deux au plus.</li><li><b>Rangs serrés</b> : une cohorte entre deux voisines ôte 1 dé à l’assaillant, 2 s’il est monté.</li><li><b>Colline, forêt</b> : −1 dé contre qui s’y tient. <b>Rivière</b> : −1 dé pour qui attaque depuis l’eau.</li><li><b>Général</b> : +1 dé à ses voisins. <b>Élan</b> : +1 dé aux guerriers, cavaliers et éléphants après leur course.</li></ul>
<h3>Les pièces</h3><div class="pieces">${Object.entries(TYPES).map(([t,T])=>`<div class="fiche">${vignette(t,/punique|guerrier|archer|elephant/.test(t)?1:0)}<h3>${T.nom}</h3><p>${T.note}</p></div>`).join('')}</div>`;

/* ---- reprise ---- */
function demarrer(d){
  if(!d?.E) try{d=JSON.parse(localStorage.getItem(CLE));}catch{}
  if(d?.E&&BATAILLES[d.E.b]) ({E,journal,menu,duo,choix}=d); else E=nouvelle(choix);
  monter(); peindre(); suite();
}
const chaud=self.claude?.hot; chaud?.snapshot?.(etat);
if(chaud?.ready) chaud.ready(demarrer); else demarrer(chaud?.data);
