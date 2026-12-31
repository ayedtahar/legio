/* Tabula — règles pures : aucun accès à la page, testables sous node.
   Camp 0 en bas du plateau (il avance vers le haut), camp 1 en haut. */
const COLS=9, RANGS=10, CASES=COLS*RANGS, ORDRES=4, NUIT=24;

/* d : dés au contact · tir/portee : dés et distance de tir · seuil : le dé qui blesse CETTE unité
   ligne : peut avancer en ligne · serre : profite des rangs serrés · elan : +1 dé après s'être déplacée */
const TYPES={
  legion:  {nom:'Cohorte',pl:'Infanterie lourde',f:4,mv:2,d:3,seuil:5,ligne:1,serre:1,note:'Lente et solide. Imprenable de face quand ses voisines la couvrent.'},
  punique: {nom:'Vétérans africains',pl:'Infanterie lourde',f:4,mv:2,d:3,seuil:5,ligne:1,serre:1,note:'Les hommes d’Hannibal. Ils tiennent leurs rangs comme une légion.'},
  guerrier:{nom:'Guerriers',pl:'Infanterie de choc',f:4,mv:2,d:3,seuil:4,ligne:1,elan:1,note:'Terribles quand ils chargent, fragiles quand on les attend.'},
  velite:  {nom:'Vélites',pl:'Infanterie légère',f:3,mv:3,d:1,tir:2,portee:2,seuil:4,note:'Harcèlent à deux cases, puis se replient derrière la ligne.'},
  archer:  {nom:'Archers',pl:'Tireurs',f:3,mv:2,d:1,tir:2,portee:3,seuil:4,note:'Tirent à trois cases. Perdus dès qu’on les touche.'},
  cavalerie:{nom:'Cavalerie',pl:'Montée',f:3,mv:4,d:3,seuil:5,elan:1,monte:1,note:'Contourne et frappe le flanc. S’use contre des rangs serrés.'},
  elephant:{nom:'Éléphants',pl:'Montée',f:3,mv:3,d:4,seuil:4,elan:1,monte:1,note:'Repoussés, ils paniquent et blessent toutes les unités voisines.'},
  general: {nom:'Général',pl:'Commandement',f:2,mv:4,d:1,seuil:5,note:'+1 dé aux unités voisines. Sa perte coûte deux points de moral.'},
};
const TERRAINS={'.':'Plaine',h:'Colline',f:'Forêt',r:'Rivière',g:'Gué'};

const col=i=>i%COLS, rang=i=>Math.floor(i/COLS), caseDe=(c,r)=>c<0||r<0||c>=COLS||r>=RANGS?-1:r*COLS+c;
/* gauche, droite, haut-gauche, haut-droite, bas-gauche, bas-droite */
const VOIS=[...Array(CASES).keys()].map(i=>{
  const c=col(i),r=rang(i),k=r%2;
  return [[c-1,r],[c+1,r],[c-1+k,r-1],[c+k,r-1],[c-1+k,r+1],[c+k,r+1]].map(p=>caseDe(...p));
});
const voisins=i=>VOIS[i].filter(j=>j>=0);
const cube=i=>{const r=rang(i),q=col(i)-(r-(r&1))/2;return [q,r];};
const dist=(a,b)=>{const [q,r]=cube(a),[s,t]=cube(b);return (Math.abs(q-s)+Math.abs(r-t)+Math.abs(q+r-s-t))/2;};

const LETTRES={L:'legion',P:'punique',W:'guerrier',V:'velite',A:'archer',C:'cavalerie',E:'elephant',G:'general'};
function nouvelle(k){
  const B=BATAILLES[k], E={b:k,tour:1,camp:0,ordres:ORDRES,u:[],moral:[...B.moral],pertes:[0,0],fini:null,n:0};
  [B.eux,B.nous].forEach((l,s)=>l.forEach((ligne,r)=>[...ligne].forEach((x,c)=>{
    if(LETTRES[x]) poser(E,LETTRES[x],s?0:1,caseDe(c,s?RANGS-l.length+r:r));
  })));
  return E;
}
function poser(E,t,c,p){E.u.push({id:E.n++,t,c,p,f:TYPES[t].f,m:0,a:0,o:0,r:0});}
const sol=(E,i)=>BATAILLES[E.b].carte[rang(i)][col(i)];
const sur=(E,i)=>E.u.find(u=>u.p===i);
const auContact=(E,i,c)=>voisins(i).some(j=>{const v=sur(E,j);return v&&v.c!==c;});
const cout=(E,u)=>u.o?0:1;

/* cases atteignables → distance parcourue */
function portee(E,u){
  const vu=new Map();
  if(u.m||u.a||E.ordres<cout(E,u)) return vu;
  const mv=TYPES[u.t].mv; let front=[[u.p,0]]; const fait=new Set([u.p]);
  while(front.length){
    const suite=[];
    for(const [i,d] of front) for(const j of voisins(i)){
      if(fait.has(j)) continue;
      const x=sur(E,j); if(x&&x.c!==u.c) continue;
      fait.add(j); if(!x) vu.set(j,d+1);
      const s=sol(E,j);
      if(d+1<mv&&s!=='f'&&s!=='r'&&!auContact(E,j,u.c)) suite.push([j,d+1]);
    }
    front=suite;
  }
  return vu;
}
const enLigne=(E,u,p=u.p)=>TYPES[u.t].serre&&!'rf'.includes(sol(E,p))&&
  voisins(p).filter(j=>{const v=sur(E,j);return v&&v!==u&&v.c===u.c&&TYPES[v.t].serre;}).length>=2;

/* dés jetés par u contre v ; de/m permettent d'évaluer un coup pas encore joué */
function des(E,u,v,o={}){
  const T=TYPES[u.t], de=o.de??u.p, m=o.m??u.m, D=dist(de,v.p), tir=D>1, mods=[];
  if(tir&&!(T.portee>=D)) return null;
  const plus=(t,n)=>mods.push([t,n]);
  if(o.riposte) plus('Riposte',-1);
  if(u.f<=TYPES[u.t].f/2) plus('Affaiblie',-1);
  if(u.t!=='general'&&voisins(de).some(j=>{const g=sur(E,j);return g&&g.c===u.c&&g.t==='general';})) plus('Général voisin',1);
  if(!tir){
    if(!o.riposte){
      const s=voisins(v.p).filter(j=>{const w=sur(E,j);return w&&w!==u&&w.c===u.c;}).length;
      if(s) plus('Prise en étau',Math.min(2,s));
      if(T.elan&&m>=(T.monte?2:1)) plus('Élan',1);
    }
    if(sol(E,de)==='r') plus('Les pieds dans l’eau',-1);
    if(enLigne(E,v)) plus('Rangs serrés',T.monte?-2:-1);
    if(T.monte&&sol(E,v.p)==='f') plus('Monture en forêt',-1);
  }
  const s=sol(E,v.p);
  if(s==='h'&&sol(E,de)!=='h') plus('Il tient la colline',-1);
  if(s==='f') plus('Couvert des arbres',-1);
  const base=tir?T.tir:T.d;
  return {tir,base,mods,n:Math.max(1,base+mods.reduce((a,x)=>a+x[1],0)),seuil:TYPES[v.t].seuil};
}
const binome=(n,p)=>{let t=[1];for(let i=0;i<n;i++){const s=Array(t.length+1).fill(0);t.forEach((x,k)=>{s[k]+=x*(1-p);s[k+1]+=x*p;});t=s;}return t;};
function prevoir(E,u,v,o={}){
  const D=des(E,u,v,o); if(!D) return null;
  const loi=binome(D.n,(7-D.seuil)/6), recul=caseRecul(E,v)>=0;
  let perte=0,mort=0,repousse=0;
  loi.forEach((p,k)=>{
    let x=k; if(k>=2&&k<v.f&&!recul) x++;
    perte+=p*Math.min(v.f,x); if(x>=v.f) mort+=p; else if(k>=2) repousse+=p;
  });
  let riposte=0;
  if(!D.tir){
    const R=des(E,{...v,p:v.p},{...u,p:o.de??u.p},{riposte:1});
    riposte=R.n*(7-R.seuil)/6*(1-mort-repousse);
  }
  return {...D,perte,mort,repousse,riposte,encercle:!recul};
}
function caseRecul(E,v){
  const s=v.c?-1:1, r=rang(v.p);
  const l=voisins(v.p).filter(j=>!sur(E,j)).map(j=>[(rang(j)-r)*s*3-(auContact(E,j,v.c)?1:0)-(sol(E,j)==='r'?1:0),j]).filter(x=>x[0]>-3);
  return l.length?l.sort((a,b)=>b[0]-a[0])[0][1]:-1;
}
function blesser(E,v,n){
  const x=Math.min(v.f,n); v.f-=x; E.pertes[v.c]+=x;
  if(v.f>0) return x;
  E.u.splice(E.u.indexOf(v),1);
  E.moral[v.c]=Math.max(0,E.moral[v.c]-(v.t==='general'?2:1));
  return x;
}
function verdict(E){
  if(E.fini) return;
  for(const c of [1-E.camp,E.camp]) if(E.moral[c]<=0||!E.u.some(u=>u.c===c)){E.fini={g:1-c,cause:'deroute'};return;}
}
const cibles=(E,u,de=u.p)=>u.a||E.ordres<cout(E,u)?[]:E.u.filter(v=>v.c!==u.c&&(dist(de,v.p)===1||TYPES[u.t].portee>=dist(de,v.p)));

/* ---- actions : elles modifient E ---- */
function ordonner(E,u){if(!u.o){E.ordres--;u.o=1;}}
function deplacer(E,u,p){const d=portee(E,u).get(p); if(!d) return false; ordonner(E,u); u.p=p;u.m=d; return true;}
function attaquer(E,u,v,alea=Math.random){
  const D=des(E,u,v), jet=(n,s)=>{const l=Array.from({length:n},()=>1+Math.floor(alea()*6));return {l,s,k:l.filter(x=>x>=s).length};};
  ordonner(E,u); u.a=1;
  const J=jet(D.n,D.seuil), ev={u:u.id,v:v.id,nu:u.t,nv:v.t,cu:u.c,ou:v.p,de:u.p,tir:D.tir,jet:J,mods:D.mods,perte:0,degats:[]};
  let k=J.k, but=-1;
  if(k>=2&&k<v.f){but=caseRecul(E,v); if(but<0){k++;ev.encercle=true;}}
  ev.perte=blesser(E,v,k); ev.degats.push([v.p,ev.perte]);
  if(v.f<=0) ev.mort=true;
  else if(but>=0){
    v.p=but; ev.recul=but;
    if(v.t==='elephant'){ev.panique=true;for(const j of voisins(but)){const w=sur(E,j);if(w){blesser(E,w,1);ev.degats.push([j,1]);}}}
  }else if(!D.tir){
    const R=des(E,v,u,{riposte:1}), Q=jet(R.n,R.seuil);
    ev.riposte=Q; ev.subi=blesser(E,u,Q.k); ev.degats.push([u.p,ev.subi]); if(u.f<=0) ev.tombe=true;
  }
  verdict(E); return ev;
}
const peutReformer=(E,u)=>!u.r&&!u.m&&!u.a&&u.f<TYPES[u.t].f&&E.ordres>=cout(E,u)&&!auContact(E,u.p,u.c);
function reformer(E,u){if(!peutReformer(E,u)) return false; ordonner(E,u); u.f++;u.r=1;u.a=1;u.m=1; return true;}

/* toute la ligne contiguë avance d'une case, en biais à gauche (0) ou à droite (1), pour deux ordres */
function ligneDe(E,u){
  if(!TYPES[u.t].ligne) return [];
  const l=[u];
  for(const x of l) for(const j of voisins(x.p)){const v=sur(E,j); if(v&&v.c===u.c&&TYPES[v.t].ligne&&!l.includes(v)) l.push(v);}
  return l;
}
function planLigne(E,u,dir){
  if(E.ordres<2) return [];
  const pris=new Set(E.u.map(x=>x.p)), plan=[];
  for(const x of ligneDe(E,u).sort((a,b)=>(rang(a.p)-rang(b.p))*(u.c?-1:1))){
    if(x.m||x.a||x.o||auContact(E,x.p,x.c)) continue;
    const j=VOIS[x.p][(u.c?4:2)+dir];
    if(j<0||pris.has(j)) continue;
    pris.delete(x.p);pris.add(j);plan.push([x.id,j]);
  }
  return plan;
}
function avancerLigne(E,u,dir){
  const plan=planLigne(E,u,dir); if(plan.length<2) return false;
  E.ordres-=2; for(const [id,j] of plan){const x=E.u.find(y=>y.id===id);x.p=j;x.m=1;} return true;
}
function finTour(E){
  const ev={}, B=BATAILLES[E.b], c=E.camp, x=sur(E,B.camps[1-c]);
  if(x&&x.c===c){E.moral[1-c]--;ev.pillage=1-c;verdict(E);}
  if(E.fini) return ev;
  E.camp=1-c; if(!E.camp) E.tour++;
  if(E.tour>NUIT){
    const r=E.moral.map((m,i)=>m/B.moral[i]);
    E.tour=NUIT;E.fini={g:r[0]===r[1]?-1:r[0]>r[1]?0:1,cause:'nuit'};return ev;
  }
  E.ordres=ORDRES; for(const u of E.u) if(u.c===E.camp) u.m=u.a=u.o=0;
  for(const R of B.renforts||[]) if(R.tour===E.tour&&R.c===E.camp){
    for(const [t,co,ra] of R.u){let p=caseDe(co,ra); if(sur(E,p)) p=voisins(p).find(j=>!sur(E,j))??-1; if(p>=0) poser(E,t,R.c,p);}
    ev.renforts=R.texte;
  }
  return ev;
}
