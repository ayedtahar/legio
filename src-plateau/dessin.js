/* Le plateau et ses pièces, tracés en SVG. Une pièce : un bloc de bois peint qui porte ses hommes. */
const R=50, W=R*Math.sqrt(3), VB=[-24,-46,W*(COLS+.5)+48,R*1.5*(RANGS-1)+2*R+76];
const xy=i=>[W*(col(i)+.5+(rang(i)%2)/2),R*1.5*rang(i)+R];
const HEXA=[...Array(6).keys()].map(k=>{const a=Math.PI/3*k+Math.PI/6;return [Math.cos(a),Math.sin(a)];});
const hexa=(i,k=1)=>{const [x,y]=xy(i);return HEXA.map(([a,b])=>`${(x+a*R*k).toFixed(1)},${(y+b*R*k).toFixed(1)}`).join(' ');};
const hasard=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};

/* Hommes : pieds en 0,0 ; --e écu, --o ombre de l'écu, --k accent */
const SYMBOLES=`
<g id="s-tete"><circle cy="-31" r="5" fill="#d9a477"/><path d="M-6-31a6 7 0 0 1 12 0l1 4h-3l-1-3h-6l-1 3h-3z" fill="#c9a03f"/><path d="M0-38a6 7 0 0 1 6 7l1 4h-3l-1-3h-3z" fill="#8f6c22"/></g>
<g id="s-jambes"><path d="M-5-10l-1 10h4l2-9 2 9h4l-1-10z" fill="#c08a60"/><path d="M-6-2h5v3h-6zM2-2h5l1 3h-6z" fill="#4a2d18"/></g>
<g id="s-legion"><path d="M10 0V-44" stroke="#5b3d20" stroke-width="2"/><path d="M10-52l2.500 8h-5z" fill="#d6d3c6"/><use href="#s-jambes"/><path d="M-7-26h14l1 17h-16z" fill="#8f2a22"/><path d="M-7-26h14v8h-14z" fill="#a9a79c"/><path d="M-7-22h14" stroke="#75736a"/><use href="#s-tete"/><path d="M-1-38q-6-8 1-10 9 0 8 10-4-5-9 0z" fill="var(--k)"/><rect x="-10" y="-26" width="16" height="22" rx="3.500" fill="var(--e)"/><path d="M-2-26h4.500a3.500 3.500 0 0 1 3.500 3.500v15a3.500 3.500 0 0 1-3.500 3.500h-4.500z" fill="var(--o)"/><rect x="-10" y="-26" width="16" height="22" rx="3.500" fill="none" stroke="#e0b953" stroke-width="1.300"/><path d="M-2-24v18M-8-15h12" stroke="#e0b953" stroke-width="1.200"/><circle cx="-2" cy="-15" r="3" fill="#f0d27c"/></g>
<g id="s-punique"><path d="M10 0V-50" stroke="#5b3d20" stroke-width="2"/><path d="M10-57l2.500 8h-5z" fill="#d6d3c6"/><use href="#s-jambes"/><path d="M-7-26h14l1 17h-16z" fill="#e5dcc3"/><path d="M1-26h6l1 17h-7z" fill="#bfb393"/><use href="#s-tete"/><path d="M-3-37l3-9 3 9z" fill="#c9a03f"/><circle cx="-2" cy="-15" r="10" fill="var(--e)"/><path d="M-2-25a10 10 0 0 1 0 20z" fill="var(--o)"/><circle cx="-2" cy="-15" r="10" fill="none" stroke="var(--k)" stroke-width="1.500"/><path d="M-6-16a4 4 0 0 0 8 0 5 5 0 0 1-8 0z" fill="var(--k)"/><circle cx="-2" cy="-19" r="1.600" fill="var(--k)"/></g>
<g id="s-guerrier"><path d="M10-14L15-44l2.500-4 1 5-5 30z" fill="#d6d3c6"/><path d="M8-14h7" stroke="#8a6a2a" stroke-width="2"/><path d="M-6-11l-1 11h5l2-8 2 8h5l-1-11z" fill="var(--o)"/><path d="M-7-26h14l-1 16h-12z" fill="#dca67c"/><path d="M1-26h6l4 12-3 1z" fill="#c48a60"/><circle cy="-31" r="5.500" fill="#dca67c"/><path d="M-6-29q-2-11 6-11t6 11q-2-5-6-5t-6 5z" fill="#b5642a"/><path d="M-4-28q4-2 8 0l1 4-5-2-5 2z" fill="#b5642a"/><ellipse cx="-3" cy="-14" rx="7" ry="12" fill="var(--e)"/><path d="M-3-26a7 12 0 0 1 0 24z" fill="var(--o)"/><path d="M-3-25v22" stroke="var(--k)" stroke-width="1.800"/><ellipse cx="-3" cy="-14" rx="2.400" ry="4" fill="#c9a03f"/></g>
<g id="s-velite"><path d="M4-34L18-6M9-38L22-12" stroke="#5b3d20" stroke-width="1.600"/><use href="#s-jambes"/><path d="M-6-26h12l1 16h-14z" fill="#e2d6b6"/><path d="M1-26h5l1 16h-6z" fill="#bcae89"/><circle cy="-31" r="5" fill="#d9a477"/><path d="M-6-29q-1-9 0-12l3 3h6l3-3q1 3 0 12l-3-4h-6z" fill="#7b6a52"/><circle cx="-4" cy="-16" r="7.500" fill="var(--e)"/><path d="M-4-23.500a7.500 7.500 0 0 1 0 15z" fill="var(--o)"/><circle cx="-4" cy="-16" r="2.200" fill="#f0d27c"/></g>
<g id="s-archer"><use href="#s-jambes"/><path d="M-6-26h12l1 17h-14z" fill="var(--e)"/><path d="M1-26h5l1 17h-6z" fill="var(--o)"/><circle cy="-31" r="5" fill="#d9a477"/><path d="M-6-31q0-9 6-10 6 1 6 10z" fill="var(--k)"/><path d="M-10-38q-11 16 0 32" fill="none" stroke="#5b3d20" stroke-width="2.200"/><path d="M-10-38L2-22-10-6" fill="none" stroke="#efe7d0" stroke-width=".8"/><path d="M2-22h-19" stroke="#3c2812" stroke-width="1.500"/></g>
<g id="s-cheval"><path d="M-13-13l-2 13h3l3-11zM-7-12l1 12h3l0-12zM8-12l-1 12h3l3-12zM13-13l4 12h3l-3-14z" fill="var(--rf,#4b2e1a)"/><path d="M-15-22q10-4 27-1l6-13 5-2 6 8-2 4-6-2q-1 12-7 16-13 4-24 1-7-1-5-11z" fill="var(--r,#6f4426)"/><path d="M13-24l6-13 3-1-3 13-4 8z" fill="var(--rf,#4b2e1a)"/><path d="M-15-21q-7 3-5 14 4-3 6-9z" fill="var(--rf,#4b2e1a)"/><circle cx="24" cy="-32" r="1" fill="#17100a"/></g>
<g id="s-cavalerie"><path d="M-4-52L16-16" stroke="#5b3d20" stroke-width="1.800"/><use href="#s-cheval"/><path d="M-7-26h13v-14h-13z" fill="#a9a79c"/><path d="M-4-25l1 14h5l2-14z" fill="var(--o)"/><g transform="translate(0,-14)"><use href="#s-tete"/></g><ellipse cx="-3" cy="-29" rx="6" ry="9" fill="var(--e)"/><path d="M-3-38a6 9 0 0 1 0 18z" fill="var(--o)"/><circle cx="-3" cy="-29" r="2" fill="#f0d27c"/></g>
<g id="s-elephant"><path d="M-24-20l1 20h9l1-16zM-9-18l1 18h8l1-18zM8-18l0 18h9l2-20z" fill="#5f5a55"/><path d="M-28-28q0-19 24-19 14 0 18 5 14-2 16 11l1 20q1 7 6 6l1 4q-12 2-12-10l-1-8q-5 8-14 4-16 4-31 0-9-4-8-13z" fill="#8c857d"/><path d="M-28-28q0 9 8 13 16 4 31 0 7 3 11-1l1-8q-20 8-51-4z" fill="#726b64"/><path d="M6-41q12-1 11 10t-9 12q-8-9-2-22z" fill="#a19a91"/><path d="M22-17q7 6 13 0-4 10-13 6z" fill="#f2ead6"/><circle cx="23" cy="-32" r="1.500" fill="#17100a"/><path d="M-20-46h22v12q-11 5-22 0z" fill="var(--e)"/><path d="M-20-37q11 5 22 0" stroke="var(--k)" stroke-width="2" fill="none"/><path d="M-18-62h18v17h-18z" fill="#7d5730"/><path d="M-9-62h9v17h-9z" fill="#5f4022"/><path d="M-19-63h20M-19-54h20" stroke="#c9a03f" stroke-width="2"/><circle cx="-13" cy="-68" r="4" fill="#d9a477"/><path d="M-17-69a4 5 0 0 1 8 0z" fill="#c9a03f"/><circle cx="-4" cy="-68" r="4" fill="#d9a477"/><path d="M-8-69a4 5 0 0 1 8 0z" fill="#c9a03f"/></g>
<g id="s-general" style="--r:#eee6d4;--rf:#c9bea4"><path d="M-19 0V-60" stroke="#8a6a2a" stroke-width="2.500"/><path d="M-30-56h22v20l-11 5-11-5z" fill="var(--e)" stroke="#e0b953" stroke-width="1.500"/><path d="M-19-72q-4 4-11 2 3 7 11 7t11-7q-7 2-11-2z" fill="#f0d27c"/><use href="#s-cheval"/><path d="M-7-42q-12 12-13 27 9 3 15-3z" fill="var(--e)"/><path d="M-7-26h13v-15h-13z" fill="#d4ab48"/><path d="M0-41h6v15h-6z" fill="#a07c2c"/><path d="M-4-25l1 14h5l2-14z" fill="#8f2a22"/><path d="M5-37L18-48" stroke="#d9a477" stroke-width="3.500" stroke-linecap="round"/><path d="M17-47l8-12" stroke="#e8e6dc" stroke-width="2"/><g transform="translate(0,-15)"><use href="#s-tete"/><path d="M-8-31q-3-15 8-15 10 0 8 14-6-9-16 1z" fill="var(--k)"/></g></g>`;
const RANGEE={4:[[-14,-7],[13,-7],[-11,8],[16,8]],3:[[2,-9],[-14,7],[16,7]],2:[[-12,3],[14,3]],1:[[1,2]]};

function piece(u){
  const T=TYPES[u.t], gros=u.t==='elephant'||u.t==='general', n=gros?1:u.f;
  const k={cavalerie:.82,elephant:.88,general:.9}[u.t]||.98;
  const pts=gros?[[u.t==='general'?3:-2,7]]:RANGEE[n];
  return `<ellipse cx="4" cy="27" rx="42" ry="13" fill="#1c1208" opacity=".38"/>
  <path d="M-36 6h72v16q0 6-6 6h-60q-6 0-6-6z" fill="var(--o)"/><rect x="-36" y="-12" width="72" height="31" rx="7" fill="var(--e)"/>
  <rect x="-33" y="-9.500" width="66" height="26" rx="5" fill="none" stroke="var(--k)" stroke-width="1.300" opacity=".75"/>
  ${pts.map(([x,y])=>`<ellipse cx="${x+2}" cy="${y+1}" rx="${gros?26:u.t==='cavalerie'?15:9}" ry="3.500" fill="#1c1208" opacity=".4"/><use href="#s-${u.t}" transform="translate(${x},${y}) scale(${u.c&&T.monte?-k:k},${k})"/>`).join('')}
  ${[...Array(T.f).keys()].map(j=>`<circle cx="${(j-(T.f-1)/2)*11}" cy="23.500" r="3.200" fill="${j<u.f?'#ffe9a8':'#0d0805'}" stroke="#0d0805" stroke-width=".8"/>`).join('')}`;
}

function terrain(k){
  const B=BATAILLES[k], al=hasard(k.length*977+B.camps[0]), t=i=>B.carte[rang(i)][col(i)], tout=[...Array(CASES).keys()];
  let s='';
  tout.forEach(i=>{s+=`<polygon points="${hexa(i,1.01)}" fill="${B.sol[al()>.5?1:0]}" fill-opacity="${(.35+al()*.65).toFixed(2)}"/>`;});
  tout.forEach(i=>{const [x,y]=xy(i);for(let j=0;j<3;j++){const a=x+(al()-.5)*66,b=y+(al()-.5)*66;s+=`<path d="M${a.toFixed(0)} ${b.toFixed(0)}l-2-6m2 6l1-8m-1 8l4-5" stroke="#4f5520" stroke-width="1.200" opacity=".45" fill="none"/>`;}});
  /* rivière : chaque case d'eau rejoint ses voisines d'eau, et le bord du plateau s'il est proche */
  const eau=tout.filter(i=>'rg'.includes(t(i))); let d='';
  eau.forEach(i=>{const [x,y]=xy(i); d+=`M${x} ${y}h.1`; voisins(i).filter(j=>j>i&&eau.includes(j)&&!(rang(j)===rang(i)&&voisins(i).some(m=>rang(m)>rang(i)&&eau.includes(m)&&voisins(j).includes(m)))).forEach(j=>{const [a,b]=xy(j);d+=`M${x} ${y}L${a} ${b}`;});
    if(!rang(i)) d+=`M${x} ${y}V-60`; if(rang(i)===RANGS-1) d+=`M${x} ${y}v110`;});
  if(d) s+=[['#7b6f3a',62],['#2f6f86',50],['#4b93a6',34]].map(([c,w])=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join('')
    +eau.map(i=>{const [x,y]=xy(i);return t(i)==='g'?`<path d="M${x-46} ${y-12}h92v26h-92z" fill="#b59c63"/><path d="M${x-40} ${y-4}h22m8 10h26m-10-12h28" stroke="#8a7343" stroke-width="4" stroke-linecap="round"/>`:`<path d="M${x-12} ${y-8}q6-5 12 0t12 0M${x-16} ${y+12}q6-5 12 0t12 0" stroke="#b9dde0" stroke-width="2" fill="none" opacity=".7"/>`;}).join('');
  /* collines : trois courbes de niveau, qui fusionnent entre cases voisines */
  const h=tout.filter(i=>t(i)==='h');
  [[1.0,'#6f6a33',0,7],[.98,'#b7a961',0,0],[.68,'#cbbd75',-6,0],[.36,'#ddd08c',-12,0]].forEach(([m,c,dx,dy])=>{
    h.forEach(i=>{const [x,y]=xy(i);s+=`<circle cx="${x}" cy="${y+dx+dy}" r="${(44*m).toFixed(1)}" fill="${c}"/>`;});
    h.forEach(i=>voisins(i).filter(j=>j>i&&h.includes(j)).forEach(j=>{const [x,y]=xy(i),[a,b]=xy(j);s+=`<path d="M${x} ${y+dx+dy}L${a} ${b+dx+dy}" stroke="${c}" stroke-width="${(66*m).toFixed(1)}"/>`;
      voisins(i).filter(q=>q>j&&h.includes(q)&&voisins(j).includes(q)).forEach(q=>{const [e,f]=xy(q);s+=`<path d="M${x} ${y+dx+dy}L${a} ${b+dx+dy}L${e} ${f+dx+dy}z" fill="${c}"/>`;});}));
  });
  tout.filter(i=>t(i)==='f').forEach(i=>{const [x,y]=xy(i);s+=`<ellipse cx="${x}" cy="${y+6}" rx="42" ry="34" fill="#4c5a26" opacity=".75"/>`;
    [[-20,-12],[14,-16],[-30,10],[0,6],[27,8],[-12,28],[16,28]].forEach(([a,b])=>{const X=x+a,Y=y+b;s+=`<ellipse cx="${X+4}" cy="${Y+3}" rx="13" ry="5" fill="#1c1208" opacity=".35"/><path d="M${X-2} ${Y+2}h4v-9h-4z" fill="#4a2f18"/><circle cx="${X}" cy="${Y-14}" r="13" fill="#36501f"/><path d="M${X-9} ${Y-23}a13 13 0 0 1 16-2q-3 14-16 14z" fill="#5a7a30"/>`;});});
  B.camps.forEach((i,c)=>{const [x,y]=xy(i);s+=`<g class="c${c}"><polygon points="${hexa(i,.88)}" fill="#6b4a28" opacity=".55" stroke="#3a2512" stroke-width="5" stroke-dasharray="7 3"/>${[[-24,-2],[24,-2],[0,14]].map(([a,b])=>`<path d="M${x+a-17} ${y+b+10}l17-26 17 26z" fill="#efe3c4"/><path d="M${x+a} ${y+b-16}l17 26h-11z" fill="#c4b48c"/><path d="M${x+a} ${y+b-16}v-9l9 4-9 4" fill="var(--e)" stroke="#3a2512"/>`).join('')}</g>`;});
  s+=tout.map(i=>`<polygon points="${hexa(i)}" fill="none" stroke="#33260f" stroke-opacity=".32" stroke-width="1.500"/>`).join('');
  return s;
}
const faceDe=(n,ok)=>`<svg viewBox="0 0 30 30" class="de${ok?' ok':''}" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="6"/>${({1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]})[n].map(p=>`<circle cx="${8+(p%3)*7}" cy="${8+Math.floor(p/3)*7}" r="2.600"/>`).join('')}</svg>`;
const vignette=(t,c)=>`<svg class="vign c${c}" viewBox="-46 -62 92 96" aria-hidden="true">${piece({t,c,f:TYPES[t].f})}</svg>`;
