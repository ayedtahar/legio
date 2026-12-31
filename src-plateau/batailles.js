/* Champs de bataille. Carte : . plaine, h colline, f forêt, r rivière, g gué.
   Troupes : L cohorte, P vétérans africains, W guerriers, V vélites, A archers, C cavalerie, E éléphants, G général. */
const BATAILLES={
  bibracte:{
    nom:'Bibracte',date:'58 av. J.-C.',niveau:'Pour apprendre',nous:['..VV..V..','CLLLLLL.C','....G....'],eux:['.W..G..W.','CWWWWWWWC','...V.V...'],
    noms:['César','Divico'],peuple:['Rome','Helvètes'],moral:[8,8],camps:[85,4],sol:['#8f9c4c','#a7ad5b'],eux_c:['#1f6470','#123e47','#e6d7a4'],
    texte:'César tient la pente. Les Helvètes montent vers lui en masse, et les Boïens approchent par le flanc gauche.',
    conseil:'Garde la colline, laisse-les s’épuiser, puis descends en ligne. Au tour 4, surveille ta gauche.',
    renforts:[{tour:4,c:1,u:[['guerrier',0,4],['guerrier',0,5]],texte:'Les Boïens et les Tulinges débouchent sur ta gauche !'}],
    carte:['...h.....','.f.....f.','ff.....ff','.........','....f....','.......f.','..hhh....','.hhhhhh..','f.......f','.........'],
  },
  zama:{
    nom:'Zama',date:'202 av. J.-C.',niveau:'Équilibrée',nous:['..V.V.V..','CLL.L.LLC','....G....'],eux:['.PP.G.PP.','CWW.W.WWC','..E.E.E..'],
    noms:['Scipion','Hannibal'],peuple:['Rome','Carthage'],moral:[8,8],camps:[85,4],sol:['#c79f5d','#d8b775'],eux_c:['#3d3a82','#24224f','#f0e2b8'],
    texte:'La plaine est nue. Hannibal lance ses éléphants en tête et garde ses vétérans pour la fin.',
    conseil:'Repousse les éléphants au javelot : ils paniquent dans leurs propres rangs. Gagne ensuite les ailes avec ta cavalerie.',
    carte:['.........','..h......','.........','......h..','.........','.........','..h......','.......h.','.........','.........'],
  },
  pharsale:{
    nom:'Pharsale',date:'48 av. J.-C.',niveau:'Difficile',nous:['....V....','.LLLLL.LL','...LG.C..'],eux:['..LLGLL..','.LLLLL.CC','..A..A.CC'],
    noms:['César','Pompée'],peuple:['César','Pompée'],moral:[7,7],camps:[85,4],sol:['#a9a051','#bdb266'],eux_c:['#22509a','#14305f','#e8e4d4'],
    texte:'L’Énipée couvre ta gauche. Pompée a le nombre, et toute sa cavalerie s’apprête à te tourner par la droite.',
    conseil:'Ta droite décidera de tout : garde des cohortes en réserve face aux cavaliers, comme la quatrième ligne de César.',
    carte:['r......h.','r.....hh.','.r.......','.r.......','.g...f...','.r.......','.r.....h.','r........','r...h....','r........'],
  },
};
