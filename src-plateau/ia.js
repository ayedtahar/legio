/* L'adversaire : à chaque ordre, il pèse tous les coups possibles et joue le meilleur. */
function valeurCase(E,u,p){
  const T=TYPES[u.t], ennemis=E.u.filter(v=>v.c!==u.c), amis=E.u.filter(v=>v.c===u.c&&v!==u), s=sol(E,p);
  const dMin=Math.min(...ennemis.map(v=>dist(p,v.p))), camp=BATAILLES[E.b].camps[1-u.c];
  const cote=voisins(p).map(j=>sur(E,j)).filter(v=>v&&v!==u), pres=cote.filter(v=>v.c!==u.c).length, lies=cote.length-pres;
  let n=(s==='h'?2:s==='r'?-4:s==='f'?(T.monte?-2:1):0);
  if(u.t==='general') return n-Math.abs(dMin-3)*2-pres*12+Math.min(3,lies)*3;
  const faible=u.f<=T.f/2;
  if(T.portee) n-=Math.abs(dMin-T.portee)*2+pres*5;
  else if(faible) n+=Math.min(dMin,4)*1.5-pres*3;
  else n-=dMin*2.2+Math.max(0,pres-1)*3;
  if(T.ligne) n+=Math.min(3,lies)*1.3;
  /* ne pas entrer seul dans la portée de charge adverse */
  if(!pres&&dMin<=3){const a=E.u.filter(v=>v.c!==u.c&&dist(p,v.p)<=TYPES[v.t].mv+1).length, b=amis.filter(v=>dist(p,v.p)<=2).length; n-=Math.max(0,a-b)*2+2.5;}
  if(T.monte&&!faible) n-=Math.min(...ennemis.map(v=>dist(p,v.p)+(TYPES[v.t].serre?2:0)));
  if(p===camp) n+=14; else n-=dist(p,camp)*.25;
  const garde=BATAILLES[E.b].camps[u.c];
  if(p===garde&&ennemis.some(v=>dist(v.p,garde)<=3)) n+=5;
  return n;
}
function valeurCoup(E,u,v,o){
  const x=prevoir(E,u,v,o), g=v.t==='general';
  return x.perte*9+x.mort*(g?45:22)+x.repousse*5-x.riposte*(u.t==='general'?30:u.f<=1?14:6.5)+1;
}
function choisirIA(E){
  let mieux=null; const voir=(s,c)=>{if(!mieux||s>mieux.s) mieux={s,...c};};
  for(const u of E.u.filter(x=>x.c===E.camp)){
    const ici=valeurCase(E,u,u.p), prix=cout(E,u)*.4;
    for(const v of cibles(E,u)) voir(valeurCoup(E,u,v)-prix,{k:'attaque',u:u.id,v:v.id});
    for(const [p,m] of portee(E,u)){
      const pos=valeurCase(E,u,p)-ici; let coup=0;
      for(const v of cibles(E,u,p)) coup=Math.max(coup,valeurCoup(E,u,v,{de:p,m}));
      voir(pos+coup*.97-prix,{k:'marche',u:u.id,p});
    }
    if(peutReformer(E,u)) voir((TYPES[u.t].f-u.f)*3-1,{k:'reforme',u:u.id});
    if(TYPES[u.t].ligne) for(const d of [0,1]){
      const plan=planLigne(E,u,d); if(plan.length<3) continue;
      let s=0; for(const [id,j] of plan){const x=E.u.find(y=>y.id===id);s+=valeurCase(E,x,j)-valeurCase(E,x,x.p);}
      voir(s/2,{k:'ligne',u:u.id,d});
    }
  }
  return mieux&&mieux.s>.3?mieux:null;
}
/* joue un coup ; renvoie l'événement, ou null quand le tour est fini */
function jouerIA(E,alea){
  const c=choisirIA(E); if(!c) return null;
  const u=E.u.find(x=>x.id===c.u);
  if(c.k==='attaque') return {...c,combat:attaquer(E,u,E.u.find(x=>x.id===c.v),alea)};
  ({marche:()=>deplacer(E,u,c.p),reforme:()=>reformer(E,u),ligne:()=>avancerLigne(E,u,c.d)})[c.k]();
  return c;
}
