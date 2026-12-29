/* Schémas des compléments et des séances 10 à 15 de la mécanique auto (sections « au-… »). */
(function(){
  var $=function(id){return document.getElementById(id)};
  var nf=function(x,d){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:d==null?2:d}).format(x)};
  var sg=function(x,d){return (x>0?'+':'')+nf(x,d)};
  var txt=function(id,s){var e=$(id);if(e)e.textContent=s};

  // groupe de boutons : appelle f(bouton) au clic et au départ
  function seg(id,f){
    var g=$(id);if(!g)return;
    var bs=[].slice.call(g.querySelectorAll('button'));
    function choose(b){
      bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      f(b);
    }
    bs.forEach(function(b){b.addEventListener('click',function(){choose(b)})});
    choose(bs.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0]||bs[0]);
  }
  // curseurs : recalcule f() à chaque mouvement
  function sliders(ids,f){
    if(!ids.every($))return;
    ids.forEach(function(i){$(i).addEventListener('input',f)});
    f();
  }
  var val=function(id){return +$(id).value};

  /* ---------- Séance 1 : cylindrée et taux de compression ---------- */
  var nb=4;
  function engine(){
    if(!$('cyA'))return;
    var d=val('cyA')/10,c=val('cyC')/10,v=val('cyV'),u=Math.PI*d*d/4*c,r=(u+v)/v;
    txt('cyAo',nf(d*10,0)+' mm');txt('cyCo',nf(c*10,0)+' mm');txt('cyVo',nf(v,0)+' cm³');
    txt('cyR1',nf(u,0)+' cm³');txt('cyR2',nf(u*nb,0)+' cm³');txt('cyR3',nf(r,1)+' : 1');
    txt('cyTxt',r<8?'Taux faible : le moteur gaspillerait une bonne partie de la chaleur du carburant.':
      r<=14?'Taux courant pour un moteur à essence.':
      r<=23?'Taux courant pour un diesel. Avec de l’essence, le mélange risquerait de s’enflammer tout seul.':
      'Taux trop élevé pour une voiture : les pressions seraient énormes.');
  }
  seg('cyN',function(b){nb=+b.dataset.n;engine()});
  sliders(['cyA','cyC','cyV'],engine);
  sliders(['cpC','cpN'],function(){
    var c=val('cpC'),n=val('cpN'),w=2*Math.PI*n/60,p=c*w/1000,m=$('cpM').children;
    txt('cpCo',nf(c,0)+' N·m');txt('cpNo',nf(n,0)+' tr/min');
    m[0].textContent='ω = 2π × '+nf(n,0)+' ÷ 60 ≈ '+nf(w,0)+' rad/s';
    m[1].textContent='P = '+nf(c,0)+' × '+nf(w,0)+' ≈ '+nf(p,1)+' kW';
    m[2].textContent='soit environ '+nf(p/0.7355,0)+' ch';
  });

  /* ---------- Séance 2 : croisement des soupapes ---------- */
  seg('vvS',function(b){
    var i=+b.dataset.i,o=[4,14,34][i],e=180+o,a=180-o;
    $('vvE').setAttribute('width',e-40);
    $('vvA').setAttribute('x',a);$('vvA').setAttribute('width',320-a);
    $('vvX').setAttribute('x',a);$('vvX').setAttribute('width',2*o);
    txt('vvT',['croisement presque nul','croisement moyen','grand croisement'][i]);
    txt('vvTxt',['Peu de croisement : les gaz brûlés ne reviennent pas dans l’admission, et le ralenti est stable.',
      'Un croisement moyen laisse un peu de gaz brûlé dans le cylindre. La combustion est moins chaude et le moteur aspire avec moins d’effort.',
      'Un grand croisement : les gaz sortent si vite qu’ils aident à aspirer l’air frais. Le cylindre se remplit mieux.'][i]);
  });

  /* ---------- Séance 3 : viscosité ---------- */
  var vi={w:null,h:null};
  function visco(){
    if(!vi.w||!vi.h)return;
    txt('viR1',vi.w[0]+'-'+vi.h[0]);txt('viR2',vi.w[1]+' °C');txt('viR3',vi.h[1]+' mm²/s');
    txt('viTxt',vi.w[2]+' '+vi.h[2]);
  }
  seg('viW',function(b){vi.w=[['0W','−35','Très fluide au froid : l’huile arrive vite partout au démarrage, même par grand froid.'],
    ['5W','−30','Assez fluide pour tous les hivers de France.'],
    ['10W','−25','Convient à des hivers doux.'],
    ['15W','−20','Plutôt pour des moteurs anciens ou des pays chauds.']][+b.dataset.i];visco()});
  seg('viH',function(b){vi.h=[['20','5,6 à 9,3','À chaud, elle reste fine : moins de frottement, donc un peu moins de carburant. Seulement pour les moteurs prévus pour.'],
    ['30','9,3 à 12,5','À chaud, c’est le compromis de beaucoup de voitures récentes.'],
    ['40','12,5 à 16,3','À chaud, son film est plus épais. Il protège mieux à haute température, avec un peu plus de frottement.']][+b.dataset.i];visco()});

  /* ---------- Séance 5 : vitesse réelle ---------- */
  var ratio=0.8;
  function speed(){
    if(!$('vtN')||!$('vtM'))return;
    var n=val('vtN'),s=n/ratio,w=s/4,m=$('vtM').children;
    txt('vtNo',nf(n,0)+' tr/min');txt('vtR1',nf(s,0)+' tr/min');txt('vtR2',nf(w,0)+' tr/min');
    txt('vtR3',nf(w*1.985*60/1000,0)+' km/h');
    m[0].textContent=nf(n,0)+' ÷ '+nf(ratio,2)+' ÷ 4 ≈ '+nf(w,0)+' tours de roue par minute';
    m[1].textContent=nf(w,0)+' × 1,985 m × 60 ÷ 1 000 ≈ '+nf(w*1.985*60/1000,0)+' km/h';
  }
  seg('vtG',function(b){ratio=+b.dataset.r;speed()});
  if($('vtN'))$('vtN').addEventListener('input',speed);

  /* ---------- Séance 6 : ESP ---------- */
  seg('esS',function(b){
    var i=+b.dataset.i,w=['arg','avd'][i];
    [].forEach.call(document.querySelectorAll('#es .esW'),function(r){
      r.style.fill=r.dataset.w===w?'var(--power)':'var(--ink)';
    });
    $('esP').setAttribute('d',i?'M300 246 C300 170 280 120 226 92 C190 74 160 90 150 120':'M300 246 C300 150 285 90 262 14');
    $('esC').setAttribute('transform',i?'translate(272 130) rotate(-58)':'translate(284 140) rotate(-4)');
    txt('esTxt',i?'L’arrière chasse vers l’extérieur : la voiture tourne trop. L’ESP freine la roue avant extérieure, ici l’avant droite. Elle tire la voiture vers l’extérieur et arrête la rotation.':
      'L’avant glisse et la voiture va tout droit : elle ne tourne pas assez. L’ESP freine la roue arrière intérieure, ici l’arrière gauche. Elle fait pivoter la voiture vers l’intérieur du virage.');
  });

  /* ---------- Séance 10 : turbo ---------- */
  sliders(['tuP','tuV'],function(){
    var p=val('tuP'),v=val('tuV');
    txt('tuPo',nf(p,1)+' bar');txt('tuVo',nf(v,1)+' L');
    txt('tuR1',nf(v*(1+p),1)+' L');txt('tuR2','+'+nf(p*100,0)+' %');
  });

  /* ---------- Séance 11 : boîtes ---------- */
  seg('bvS',function(b){
    var d=[
      ['Un convertisseur rempli d’huile relie le moteur à la boîte. Les rapports sont faits de trains d’engrenages toujours en prise, que de petits embrayages et freins internes bloquent ou libèrent.','très douce, robuste','plus lourde, un peu plus gourmande sur les anciennes'],
      ['Deux embrayages et deux arbres : l’un porte les rapports impairs, l’autre les pairs. Le calculateur prépare le rapport suivant à l’avance.','changements très rapides','n’aime pas les manœuvres lentes répétées'],
      ['C’est une boîte manuelle normale. Des vérins actionnent l’embrayage et le levier à ta place.','simple et peu coûteuse','à-coups entre les rapports'],
      ['Une courroie ou une chaîne relie deux poulies dont la largeur change. Il n’y a plus de rapports : la démultiplication varie sans marche.','le moteur reste au meilleur régime','bruit constant à l’accélération, couple limité']
    ][+b.dataset.i];
    txt('bvTxt',d[0]);txt('bvR1',d[1]);txt('bvR2',d[2]);
  });
  (function(){
    if(!$('dk'))return;
    var g=1;
    function draw(){
      var odd=g%2===1,next=g<6?g+1:g-1;
      [].forEach.call(document.querySelectorAll('.dkG'),function(e){
        var k=+e.dataset.g,on=k===g,rd=k===next;
        e.querySelector('rect').setAttribute('style','fill:'+(on?'var(--power)':rd?'var(--compress)':'var(--metal)')+';stroke:var(--metal-edge)');
        e.querySelector('text').setAttribute('style','fill:'+(on?'var(--on-power)':rd?'var(--on-compress)':'var(--ink)'));
      });
      $('dkEA').setAttribute('fill',odd?'var(--power)':'var(--metal)');
      $('dkEB').setAttribute('fill',odd?'var(--metal)':'var(--power)');
      $('dkA').setAttribute('stroke',odd?'var(--power)':'var(--metal-edge)');
      $('dkB').setAttribute('stroke',odd?'var(--metal-edge)':'var(--power)');
      $('dkM').disabled=g===1;$('dkP').disabled=g===6;
      txt('dkTxt','Rapport '+g+' : l’embrayage '+(odd?'A':'B')+' est fermé. Le rapport '+next+' est déjà engagé sur l’autre arbre et attend.');
    }
    $('dkP').addEventListener('click',function(){if(g<6)g++;draw()});
    $('dkM').addEventListener('click',function(){if(g>1)g--;draw()});
    draw();
  })();

  /* ---------- Séance 12 : pneus ---------- */
  seg('pnS',function(b){
    txt('pnTxt',[
      '205 : la largeur du pneu, en millimètres.',
      '55 : la hauteur du flanc, en pourcentage de la largeur. Plus le nombre est petit, plus le flanc est bas : le pneu est plus précis, mais moins confortable et plus fragile face aux trous.',
      'R : structure radiale. Presque tous les pneus de voiture le sont.',
      '16 : le diamètre de la jante, en pouces. Un pouce mesure 25,4 mm.',
      '91 : l’indice de charge. 91 veut dire 615 kg au maximum par pneu.',
      'V : l’indice de vitesse. V veut dire 240 km/h au maximum. T correspond à 190, H à 210, W à 270.',
      'DOT 2325 : la date de fabrication. Ici, la 23e semaine de 2025.',
      '3PMSF : une montagne à trois sommets avec un flocon. Le pneu a réussi un test sur neige.'
    ][+b.dataset.i]);
  });
  seg('prS',function(b){
    var i=+b.dataset.i;
    $('prP').setAttribute('d',[
      'M112 22 C84 50 80 100 98 118 Q180 106 262 118 C280 100 276 50 248 22 H226 C250 50 252 84 240 98 H120 C108 84 110 50 134 22 Z',
      'M112 22 C94 48 94 96 104 118 H256 C266 96 266 48 248 22 H226 C242 48 242 84 234 98 H126 C118 84 118 48 134 22 Z',
      'M112 22 C98 46 98 88 112 108 Q180 130 248 108 C262 88 262 46 248 22 H226 C240 46 238 80 230 94 H130 C122 80 120 46 134 22 Z'][i]);
    $('prC').innerHTML=[[[98,130],[230,262]],[[104,256]],[[144,216]]][i].map(function(s){
      return '<line x1="'+s[0]+'" y1="121" x2="'+s[1]+'" y2="121" stroke="var(--power)" stroke-width="6"/>';
    }).join('');
    txt('prT',['appui sur les bords','appui sur toute la largeur','appui au centre'][i]);
    txt('prTxt',[
      'Sous-gonflé, le pneu s’écrase : ses bords s’usent, il chauffe, et la consommation peut monter de 5 %. À partir de 0,4 bar en moins, il peut s’abîmer à l’intérieur et éclater. C’est le cas le plus dangereux.',
      'À la bonne pression, toute la bande de roulement touche la route : l’usure est régulière et l’adhérence est la meilleure.',
      'Surgonflé, le pneu porte surtout au centre. Il s’use au milieu, adhère moins bien, et la voiture est moins confortable.'][i]);
  });
  sliders(['geA','geB'],function(){
    var a=val('geA'),b=val('geB'),k=4;
    txt('geAo',a?sg(a,1)+'°':'0°');
    txt('geBo',b?(b>0?'pincement ':'ouverture ')+nf(Math.abs(b),1)+'°':'parallèle');
    // carrossage négatif : le haut de la roue part vers l'intérieur
    $('geC1').setAttribute('transform','rotate('+(-a*k)+' 44 172)');
    $('geC2').setAttribute('transform','rotate('+(a*k)+' 136 172)');
    $('geP1').setAttribute('transform','rotate('+(b*k)+' 224 112)');
    $('geP2').setAttribute('transform','rotate('+(-b*k)+' 316 112)');
    function band(l,r,xl,xr,inner){
      [l,r].forEach(function(id){$(id).style.display=inner===null?'none':''});
      if(inner===null)return;
      $(l).setAttribute('x',inner?xl+19:xl);$(r).setAttribute('x',inner?xr:xr+19);
    }
    band('geU1','geU2',31,123,a?a<0:null);
    band('geV1','geV2',211,303,b?b<0:null);
    txt('geT1',a===0?'usure régulière':a<0?'négatif : use le bord intérieur':'positif : use le bord extérieur');
    txt('geT2',b===0?'usure régulière':b>0?'use le bord extérieur':'use le bord intérieur');
  });

  /* ---------- Séance 13 : hybride et électrique ---------- */
  sliders(['rgV'],function(){
    var v=val('rgV'),e=0.5*1500*Math.pow(v/3.6,2)/3.6e6;
    txt('rgVo',nf(v,0)+' km/h');
    txt('rgR1',nf(e*1000,0)+' Wh');txt('rgR2',nf(e*600,0)+' Wh');
    txt('rgR3',nf(e*0.6/15*100000,0)+' m');
  });
  seg('hbS',function(b){
    var i=+b.dataset.i;
    var d=[
      ['M306 128 V74','M222 150 H264','À faible vitesse, le moteur à essence a un mauvais rendement. Il reste éteint, et la batterie alimente seule le moteur électrique.'],
      ['M96 48 H138 M222 48 H264','M180 70 V128','Le moteur à essence travaille à son meilleur régime. Une partie de sa force va aux roues, une autre fait tourner le générateur, qui recharge la batterie si besoin.'],
      ['M96 48 H138 M222 48 H264 M306 128 V74','M222 150 H264','Les deux moteurs poussent ensemble. La batterie se vide pendant ce temps : elle ne sert que de renfort.'],
      ['M306 70 V124','M264 150 H226','Les roues entraînent le moteur électrique, qui devient générateur. Il freine la voiture et recharge la batterie. Les freins classiques complètent si tu freines fort.']
    ][i];
    $('hbF1').setAttribute('d',d[0]);$('hbF2').setAttribute('d',d[1]);txt('hbTxt',d[2]);
  });
  var pw=7.4;
  function charge(){
    if(!$('chE'))return;
    var e=val('chE'),t=Math.round(e/pw*60),h=Math.floor(t/60),m=t%60;
    txt('chEo',nf(e,0)+' kWh');
    txt('chR1',h?h+' h '+(m<10?'0':'')+m:m+' min');
    txt('chR2',nf(e/15*100,0)+' km');
  }
  seg('chP',function(b){pw=+b.dataset.p;charge()});
  if($('chE'))$('chE').addEventListener('input',charge);

  /* ---------- Séance 15 : codes de défaut ---------- */
  seg('obS',function(b){
    var c=b.dataset.c,gen=c[1]==='0';
    txt('obR1',c[0]+' : moteur et transmission');
    txt('obR2',c[1]+' : '+(gen?'commun à toutes les marques':'propre au constructeur'));
    txt('obR3',c[2]+' : '+{1:'air et carburant',2:'air et carburant',3:'allumage',4:'antipollution',5:'vitesse et ralenti',6:'calculateur',7:'transmission'}[c[2]]);
    txt('obTxt',{
      P0301:'Ratés de combustion sur le cylindre 1. Causes possibles : bougie, bobine, injecteur ou manque de compression. Un test simple : échanger la bobine avec celle d’un autre cylindre. Si le code change de cylindre, c’est la bobine.',
      P0171:'Mélange trop pauvre : il y a trop d’air ou pas assez de carburant. Causes possibles : prise d’air, débitmètre sale, filtre à carburant bouché, pompe fatiguée.',
      P0420:'Le catalyseur semble moins efficace. Avant de le changer, on vérifie la sonde aval et l’absence de fuite à l’échappement.',
      P0500:'Le calculateur reçoit mal la vitesse de la voiture. Causes possibles : capteur de vitesse, câblage, connecteur.',
      P1351:'Le deuxième caractère est un 1 : le sens du code dépend de la marque. Il faut une table du constructeur. Une recherche au hasard sur Internet peut donner la définition d’une autre voiture.',
      P0442:'Petite fuite dans le circuit des vapeurs d’essence. La première chose à vérifier est gratuite : le bouchon de réservoir est-il bien fermé ?'
    }[c]);
  });
})();
