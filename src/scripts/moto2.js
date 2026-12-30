/* Schémas des compléments et des séances 3 à 12 de la mécanique moto (sections « mt-… »). */
(function(){
  var $=function(id){return document.getElementById(id)};
  var nf=function(x,d){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:d==null?2:d}).format(x)};
  var sg=function(x){x=Math.round(x);return (x>0?'+':x<0?'−':'')+nf(Math.abs(x),0)+' %'};
  var txt=function(id,s){var e=$(id);if(e)e.textContent=s};
  var at=function(id,o){var e=$(id);for(var k in o)e.setAttribute(k,o[k])};
  var val=function(id){return +$(id).value};

  // groupe de boutons : appelle f(indice) au clic et au départ
  function seg(id,f){
    var g=$(id);if(!g)return;
    var bs=[].slice.call(g.querySelectorAll('button'));
    function choose(b){
      bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      f(+b.dataset.i);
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

  /* ---------- Séance 1 : cadres ---------- */
  seg('mtCd',function(i){txt('mtCdT',[
    'Berceau : des tubes passent sous le moteur et le portent, comme un panier. Hérité du vélo, simple et facile à réparer. Il existe en simple ou en double.',
    'Double longeron : deux grosses poutres relient la direction au bras oscillant, de chaque côté du moteur. Très rigide, il s’est répandu dans les années 1980 avec les pneus radiaux.',
    'Treillis : de petits tubes soudés en triangles. Chaque tube est seulement tiré ou poussé, jamais plié : l’ensemble est léger pour sa rigidité. KTM en a fait sa signature.',
    'Coque : une grosse pièce creuse remplace les tubes et sert aussi de boîte à air. Elle économise du poids et de la place. La Ducati Panigale en est un exemple.'][i])});

  /* ---------- Séance 2 : intervalles entre les explosions ---------- */
  seg('mtFr',function(i){
    var m=[[[0],'un intervalle : 720°','Une seule poussée pour deux tours. Le volant moteur doit garder l’élan tout seul.'],
      [[0,360],'intervalles : 360° et 360°','Les deux pistons montent ensemble et explosent à tour de rôle. Le rythme est régulier, mais les deux masses s’arrêtent en même temps : ça secoue.'],
      [[0,180],'intervalles : 180° et 540°','Un piston monte quand l’autre descend : les grosses secousses se compensent. En échange, les explosions sont très inégales.'],
      [[0,270],'intervalles : 270° et 450°','Quand un piston est arrêté en haut ou en bas, l’autre est presque à sa vitesse maximale. Le vilebrequin tourne plus régulièrement, et le bruit rappelle un V à 90°. Exemple : la Yamaha MT-07.'],
      [[0,240,480],'intervalles : 240° partout','Trois poussées régulières. Un balancement d’un bout à l’autre du moteur reste à corriger.'],
      [[0,180,360,540],'intervalles : 180° partout','Quatre poussées qui se suivent sans trou : c’est le plus doux des moteurs de ce tableau.']][i];
    $('mtFrG').innerHTML=m[0].map(function(a){return '<rect class="mo-pow" x="'+(20+a*300/720)+'" y="26" width="75" height="32" rx="3"/>'}).join('');
    txt('mtFrI',m[1]);txt('mtFrT',m[2]);
  });

  /* ---------- Séance 3 : boîte séquentielle ---------- */
  (function(){
    if(!$('mtBx'))return;
    var ordre=[1,0,2,3,4,5,6],p=1,X=[38,82,146,190,254,298],
      haut=[13,16,19,21,23,24],bas=[29,26,23,21,19,18];
    function draw(){
      var r=ordre[p],g='',f='',b='';
      X.forEach(function(x,i){
        var on=r===i+1,c=on?'var(--power)':'var(--metal)';
        g+='<rect x="'+(x-10)+'" y="'+(48-haut[i])+'" width="20" height="'+2*haut[i]+'" rx="3" fill="'+c+'" stroke="var(--metal-edge)"/>'+
          '<rect x="'+(x-10)+'" y="'+(108-bas[i])+'" width="20" height="'+2*bas[i]+'" rx="3" fill="'+c+'" stroke="var(--metal-edge)"/>'+
          '<text class="t tb" x="'+x+'" y="112" text-anchor="middle"'+(on?' style="fill:var(--on-power)"':'')+'>'+(i+1)+'</text>';
      });
      [0,1,2].forEach(function(k){
        var m=(X[2*k]+X[2*k+1])/2,d=r===2*k+1?-7:r===2*k+2?7:0;
        f+='<rect x="'+(m+d-5)+'" y="98" width="10" height="20" rx="2" fill="'+(d?'var(--compress)':'var(--surface2)')+'" stroke="var(--ink)" stroke-width="1.5"/>'+
          '<path d="M'+(m+d)+' 118 V160" stroke="'+(d?'var(--compress)':'var(--metal-edge)')+'" stroke-width="4" stroke-linecap="round"/>';
      });
      ordre.forEach(function(n,k){
        var on=k===p;
        b+='<rect x="'+(23+k*42)+'" y="164" width="42" height="28" fill="'+(on?'var(--compress)':'var(--surface2)')+'" stroke="var(--metal-edge)"/>'+
          '<text class="t tb" x="'+(44+k*42)+'" y="182" text-anchor="middle"'+(on?' style="fill:var(--on-compress)"':'')+'>'+(n||'N')+'</text>';
      });
      $('mtBxG').innerHTML=g;$('mtBxF').innerHTML=f;$('mtBxB').innerHTML=b;
      $('mtBxM').disabled=p===0;$('mtBxP').disabled=p===6;
      txt('mtBxT',r===0?'Point mort : aucune fourchette n’est poussée. Tous les pignons tournent dans le vide, rien n’arrive à la roue.':
        'Rapport '+r+' : une fourchette a glissé vers la paire '+r+' et l’a verrouillée. '+
        (r===1?'Petit pignon en haut, grand en bas : beaucoup de force, peu de vitesse.':r===6?'Grand pignon en haut, petit en bas : de la vitesse, peu de force.':'Les cinq autres paires tournent dans le vide.'));
    }
    $('mtBxP').addEventListener('click',function(){if(p<6)p++;draw()});
    $('mtBxM').addEventListener('click',function(){if(p>0)p--;draw()});
    draw();
  })();

  /* ---------- Séance 5 : démultiplication finale ---------- */
  sliders(['mtChP','mtChC'],function(){
    var a=val('mtChP'),c=val('mtChC'),r=c/a,r0=48/14,v=(r0/r-1)*100,f=(r/r0-1)*100;
    txt('mtChPo',a+' dents');txt('mtChCo',c+' dents');
    txt('mtChR1',nf(r,2));txt('mtChR2',sg(v));txt('mtChR3',sg(f));
    txt('mtChT',Math.abs(v)<0.5?'C’est le montage d’origine de la MT-125 de 2015, ou presque.':
      v>0?'On dit que la moto « tire plus long » : le moteur tourne moins vite à la même allure, mais les reprises et les côtes sont plus molles.':
      'On dit que la moto « tire plus court » : elle démarre plus fort, mais le moteur tourne plus vite à la même allure.');
  });

  /* ---------- Séance 6 : transfert de charge ---------- */
  sliders(['mtFbA'],function(){
    var a=val('mtFbA'),f=Math.min(1,0.5+a*0.6/1.36),r=1-f;
    txt('mtFbAo',a?nf(a,2)+' g':'aucun');
    at('mtFbF',{width:230*f});at('mtFbR',{width:230*r});
    txt('mtFb1',nf(f*100,0)+' %');txt('mtFb2',nf(r*100,0)+' %');
    txt('mtFbT',a===0?'À vitesse constante, le poids est partagé à peu près en deux.':
      r<=0?'La roue arrière quitte le sol. Freiner plus fort ferait passer la moto par-dessus l’avant.':
      r<0.2?'La roue arrière est presque délestée. Son frein ne sert plus à grand-chose et la bloque facilement.':
      r<0.35?'Freinage appuyé : l’avant porte l’essentiel et fait l’essentiel du travail.':
      'Freinage léger : les deux freins sont utiles.');
  });

  /* ---------- Séance 7 : affaissement ---------- */
  sliders(['mtSgA','mtSgB','mtSgC'],function(){
    var a=val('mtSgA'),b=val('mtSgB'),c=val('mtSgC'),s=a-b,p=a-c;
    txt('mtSgAo',a+' mm');txt('mtSgBo',b+' mm');txt('mtSgCo',c+' mm');
    txt('mtSg1',nf(s,0)+' mm');txt('mtSg2',nf(p,0)+' mm');
    txt('mtSgT',s<0||c>b?'Mesures impossibles : la moto ne peut que s’enfoncer. On doit avoir A plus grand que B, et B plus grand que C.':
      p<25?'La moto ne s’enfonce pas assez avec toi : on diminue la précharge.':
      p>35?'La moto s’enfonce trop avec toi : on augmente la précharge.':
      s<5?'Bon avec le pilote, mais presque rien à vide : le ressort est sans doute trop mou pour toi, et la précharge le compense.':
      s>15?'Bon avec le pilote, mais trop à vide : le ressort est sans doute trop dur pour toi.':
      'Les deux valeurs sont dans la bonne zone : le ressort et la précharge te conviennent.');
  });

  /* ---------- Séance 8 : chasse ---------- */
  sliders(['mtGeA','mtGeD'],function(){
    var R=296,k=0.25,cx=190,cy=122,sol=196,A=val('mtGeA'),d=val('mtGeD'),t=A*Math.PI/180,
      c=(R*Math.sin(t)-d)/Math.cos(t),xs=cx+c*k,y0=20,xh=xs-(sol-y0)*Math.tan(t);
    txt('mtGeAo',nf(A,1)+'°');txt('mtGeDo',d+' mm');txt('mtGe1',nf(c,0)+' mm');
    at('mtGeV',{x1:cx,x2:cx});at('mtGeL',{x1:xh,y1:y0,x2:xs,y2:sol});
    // la fourche est parallèle à l'axe, décalée du déport
    at('mtGeF',{x1:cx-(cy-34)*Math.tan(t),y1:34,x2:cx,y2:cy});
    at('mtGeC',{x1:cx,x2:xs});at('mtGeN',{x:(cx+xs)/2});
    txt('mtGeT',c<70?'Chasse courte : direction très vive, mais la moto devient nerveuse à grande vitesse.':
      c<=110?'Chasse courante sur une moto de route : un compromis entre vivacité et stabilité.':
      'Chasse longue, comme sur un custom : très stable en ligne droite, lourde à basse vitesse.');
  });

  /* ---------- Séance 8 : inclinaison ---------- */
  sliders(['mtInV','mtInR'],function(){
    var v=val('mtInV'),r=val('mtInR'),g=Math.pow(v/3.6,2)/(9.81*r),a=Math.atan(g)*180/Math.PI;
    txt('mtInVo',v+' km/h');txt('mtInRo',r+' m');txt('mtInA',nf(a,0)+'°');txt('mtInF',nf(g,2)+' g');
    at('mtInG',{transform:'rotate('+Math.min(a,75)+' 170 150)'});
    txt('mtInT',a<20?'Virage tranquille, avec beaucoup de marge.':a<35?'Virage appuyé. Une grande partie de la marge reste disponible sur route sèche et propre.':
      a<=48?'Zone de pilotage sportif : la marge est mince, et une route mouillée ou un gravillon suffit à la supprimer.':
      'Au-delà de ce que permet un bon pneu de route sur sol sec. La vraie moto glisserait ou frotterait avant : il fallait ralentir avant le virage.');
  });

  /* ---------- Séance 9 : marquage ---------- */
  seg('mtPn',function(i){txt('mtPnT',[
    '130 : la largeur du pneu, en millimètres.',
    '70 : la hauteur du flanc, en pourcentage de la largeur. Ici, 70 % de 130 mm font 91 mm.',
    'Tiret : carcasse diagonale. Un pneu radial porte la lettre R à cette place.',
    '17 : le diamètre de la jante, en pouces.',
    'M/C : « motorcycle ». Le pneu est fait pour une moto, pas pour une voiture.',
    '62 : l’indice de charge. 62 veut dire 265 kg au maximum sur ce pneu.',
    'H : l’indice de vitesse. H veut dire 210 km/h au maximum.'][i])});

  /* ---------- Séance 10 : tension de charge ---------- */
  sliders(['mtCg'],function(){
    var u=val('mtCg');
    txt('mtCgo',nf(u,1)+' V');
    txt('mtCgT',u<13?'La batterie ne se recharge pas : elle se vide en roulant. Pistes : connecteur oxydé, stator, régulateur.':
      u<13.5?'Un peu faible. Recommence avec une batterie bien chargée et les phares éteints si c’est possible.':
      u<=14.7?'Charge normale.':
      u<16?'Trop élevé. Vérifie avec un autre multimètre, puis fais contrôler le régulateur.':
      'Dangereux : le régulateur ne limite plus rien. Batterie, ampoules et calculateur peuvent griller. On ne roule plus.');
  });

  /* ---------- Séance 10 : sécurités de démarrage ---------- */
  (function(){
    var e=[1,0,0];
    function maj(){
      var pm=e[0]===0,tire=e[1]===1,rep=e[2]===0;
      txt('mtBqT',pm?'Elle démarre : au point mort, la moto ne peut pas partir toute seule.'+(rep?'':' Mais si tu passes la première béquille dépliée, le moteur se coupe.'):
        !rep?'Elle ne démarre pas : béquille dépliée avec une vitesse engagée. Si le moteur tournait déjà, il se couperait.':
        tire?'Elle démarre : l’embrayage tiré sépare le moteur de la roue, et la béquille est repliée.':
        'Elle ne démarre pas : le démarreur ferait bondir la moto. Tire l’embrayage.');
    }
    [0,1,2].forEach(function(k){seg('mtBq'+(k+1),function(i){e[k]=i;if($('mtBqT'))maj()})});
  })();

  /* ---------- Séance 12 : panne de démarrage ---------- */
  seg('mtDm',function(i){txt('mtDmT',[
    'Rien, pas même un clic : le courant n’arrive pas ou une sécurité bloque. Coupe-circuit, point mort, béquille, embrayage, puis fusible principal et cosses de la batterie. Tableau de bord éteint : commence par la batterie.',
    'Le relais travaille, mais le démarreur ne reçoit pas assez de courant. Le plus souvent, c’est la batterie faible ou une cosse desserrée. Mesure la tension, puis recharge.',
    'Batterie fatiguée ou froide. Si elle est bien chargée, pense à une masse oxydée ou à une huile trop épaisse pour le froid.',
    'La batterie est hors de cause. Il manque de l’essence ou l’étincelle. Écoute la pompe à essence au contact : un court bourdonnement est bon signe. Puis regarde la bougie. N’insiste pas plus de quelques secondes à la fois.',
    'Elle reçoit de quoi démarrer, pas de quoi tenir. Ralenti trop bas, gicleur de ralenti bouché, prise d’air. Si elle cale en passant la première, regarde le contacteur de béquille.'][i])});
})();
