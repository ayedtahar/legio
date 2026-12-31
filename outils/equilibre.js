/* node outils/equilibre.js [parties] [bataille] — l'IA joue les deux camps ; vérifie les règles et mesure
   l'équilibre. Sans bataille nommée, les trois se mesurent en même temps, chacune dans son processus. */
const fs=require('fs'),path=require('path'),N=+process.argv[2]||100,SEULE=process.argv[3];
if(!SEULE){
  for(const b of ['bibracte','zama','pharsale'])
    require('child_process').spawn(process.execPath,[__filename,N,b],{stdio:'inherit'}).on('exit',c=>{if(c) process.exitCode=1;});
  return;
}
const src=['regles','batailles','ia'].map(f=>fs.readFileSync(path.join(__dirname,'../src-plateau',f+'.js'),'utf8')).join('\n');
new Function('N','SEULE',src+`
{ const k=SEULE;
  const B=BATAILLES[k]; if(B.carte.length!==RANGS||[...B.carte,...B.nous,...B.eux].some(l=>l.length!==COLS)) throw Error('carte '+k);
  const g=[0,0,0]; let tours=0,nuit=0,combats=0;
  for(let i=0;i<N;i++){
    const E=nouvelle(k); let garde=0;
    while(!E.fini){
      let e; while(!E.fini&&(e=jouerIA(E))){ if(e.combat) combats++;
        if(++garde>5000) throw Error('boucle '+k);
        if(E.ordres<0||new Set(E.u.map(u=>u.p)).size!==E.u.length||E.u.some(u=>u.f<1||u.f>TYPES[u.t].f)) throw Error('état invalide '+JSON.stringify(e)); }
      if(!E.fini) finTour(E);
    }
    g[E.fini.g<0?2:E.fini.g]++; tours+=E.tour; nuit+=E.fini.cause==='nuit';
  }
  console.log(k.padEnd(9),'camp 0 :',(g[0]/N*100).toFixed(0)+' %','· tours',(tours/N).toFixed(1),'· combats',(combats/N).toFixed(0),'· nuit',(nuit/N*100).toFixed(0)+' %');
}`)(N,SEULE);
