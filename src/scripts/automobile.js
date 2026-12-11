(function(){
  var $=function(id){return document.getElementById(id)};
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nf=function(x,d){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:d==null?2:d}).format(x)};

  /* ---------- Moteur animé ---------- */
  var R=30,L=90,CX=180,CY=230,SPEED=90;
  var ang=430, playing=!RM;
  var PH=[
    {id:'intake',n:'Admission',dir:'↓ le piston descend',e:'consomme un peu',t:'Le piston descend et aspire le mélange d’air et d’essence par la soupape d’admission, qui est ouverte.',bt:'Piston ↓'},
    {id:'compress',n:'Compression',dir:'↑ le piston monte',e:'consomme de l’énergie',t:'Les deux soupapes sont fermées. Le piston monte et comprime le mélange. Le moteur doit pousser, donc il dépense de l’énergie.',bt:'Piston ↑'},
    {id:'power',n:'Combustion-détente',dir:'↓ le piston descend',e:'produit de l’énergie',t:'La bougie enflamme le mélange. Les gaz chauds se dilatent et poussent le piston vers le bas. C’est le seul temps moteur.',bt:'Piston ↓'},
    {id:'exhaust',n:'Échappement',dir:'↑ le piston monte',e:'consomme un peu',t:'Le piston remonte et chasse les gaz brûlés par la soupape d’échappement, qui est ouverte.',bt:'Piston ↑'}
  ];
  var ramp=function(a,s,e,w){w=w||14;return (a<s||a>e)?0:Math.min(1,(a-s)/w,(e-a)/w)};

  // barre des 720°
  (function(){
    var g=$('strip'),h='';
    var labels=['Admission','Compression','Détente','Échappement'];
    for(var i=0;i<4;i++){
      var x=20+80*i, id=PH[i].id;
      h+='<rect x="'+(x+1)+'" y="322" width="78" height="24" rx="3" fill="var(--'+id+')"/>';
      h+='<text class="cell" x="'+(x+40)+'" y="338" text-anchor="middle" fill="var(--on-'+id+')">'+labels[i]+'</text>';
    }
    [0,180,360,540,720].forEach(function(a){
      var x=20+320*a/720;
      h+='<text class="t tm ts" x="'+x+'" y="364" text-anchor="'+(a===0?'start':a===720?'end':'middle')+'">'+a+'°</text>';
    });
    g.innerHTML=h;
  })();

  // boutons de temps
  (function(){
    var h='';
    PH.forEach(function(p,i){
      h+='<button type="button" class="pbtn" data-i="'+i+'" style="--c:var(--'+p.id+')" aria-pressed="false"><span><span class="sw"></span>'+p.n+'</span><small>'+p.bt+' · '+p.e+'</small></button>';
    });
    $('phaseBtns').innerHTML=h;
  })();

  var gas=$('gas'),pist=$('piston'),lastK=-1;
  function drawEngine(){
    var t=ang*Math.PI/180;
    var yp=R*Math.cos(t)+Math.sqrt(L*L-Math.pow(R*Math.sin(t),2));
    var pinY=CY-yp, crown=pinY-28, cx=CX+R*Math.sin(t), cy=CY-R*Math.cos(t);
    pist.setAttribute('transform','translate(0 '+crown.toFixed(2)+')');
    ['rod','rod2'].forEach(function(id){var r=$(id);r.setAttribute('y1',pinY);r.setAttribute('x2',cx);r.setAttribute('y2',cy)});
    $('wp').setAttribute('cy',pinY);
    $('big').setAttribute('cx',cx);$('big').setAttribute('cy',cy);
    $('disc').setAttribute('transform','translate('+CX+' '+CY+') rotate('+ang+')');
    var mx=(CX+cx)/2,my=(pinY+cy)/2;
    $('lblB').setAttribute('transform','translate(0 '+my.toFixed(1)+')');
    $('lnB').setAttribute('x2',mx.toFixed(1));
    var k=Math.floor(ang/180)%4, f=(ang-180*k)/180;
    gas.setAttribute('y',70);gas.setAttribute('height',Math.max(0,crown-70));
    var col=['--intake','--compress','--power','--exhaust'][k];
    var op=[0.22,0.25+0.5*f,0.85-0.5*f,0.45-0.25*f][k];
    gas.style.fill='var('+col+')';gas.style.opacity=op;
    var vi=ramp(ang,0,180),ve=ramp(ang,540,720);
    $('vIn').setAttribute('transform','translate(0 '+(vi*6).toFixed(2)+')');
    $('vEx').setAttribute('transform','translate(0 '+(ve*6).toFixed(2)+')');
    $('pIn').style.opacity=0.18+0.6*vi;$('aIn').style.opacity=vi>0.5?1:0;
    $('pEx').style.opacity=0.18+0.6*ve;$('aEx').style.opacity=ve>0.5?1:0;
    $('spark').style.opacity=Math.max(0,1-Math.abs(ang-362)/14);
    var down=(k===0||k===2);
    var dA=$('dirA');
    dA.setAttribute('d',down?'M270 118 V158 M263 150 L270 158 L277 150':'M270 158 V118 M263 126 L270 118 L277 126');
    dA.style.stroke='var('+col+')';
    var x=20+320*ang/720;
    $('curL').setAttribute('x1',x);$('curL').setAttribute('x2',x);
    $('curT').setAttribute('points',(x-6)+',310 '+(x+6)+',310 '+x+',318');
    var tc=$('tlCur');if(tc){var tx=44+300*ang/720;tc.setAttribute('x1',tx);tc.setAttribute('x2',tx)}
    $('slider').value=Math.round(ang)%720;
    var p=PH[k];
    $('stName').textContent=p.n;
    var tag=$('stTag');tag.textContent=p.e;tag.className='tag'+(k===2?' prod':'');
    $('stMeta').textContent=p.dir+' · tour '+(ang<360?1:2)+' sur 2 · '+Math.round(ang)+'°';
    $('stText').textContent=p.t;
    if(k!==lastK){
      lastK=k;
      document.querySelectorAll('.pbtn').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.i===k))});
    }
  }
  function setPlay(v){playing=v;$('play').textContent=v?'Pause':'Lecture'}
  $('play').addEventListener('click',function(){setPlay(!playing)});
  $('slider').addEventListener('input',function(e){ang=+e.target.value;setPlay(false);drawEngine()});
  $('phaseBtns').addEventListener('click',function(e){
    var b=e.target.closest('.pbtn');if(!b)return;
    ang=+b.dataset.i*180+90;setPlay(false);drawEngine();
  });
  setPlay(playing);

  /* ---------- Frise des 4 cylindres ---------- */
  (function(){
    var rows=[['P','E','I','C'],['E','I','C','P'],['C','P','E','I'],['I','C','P','E']];
    var map={P:['power','DÉT'],E:['exhaust','ÉCH'],I:['intake','ADM'],C:['compress','COMP']};
    var x0=44,cw=75,h='<svg viewBox="0 0 360 236" role="img" aria-label="Frise des quatre temps de chaque cylindre sur 720 degrés : un cylindre différent est en combustion à chaque demi-tour, dans l’ordre 1, 3, 4, 2">';
    [0,180,360,540,720].forEach(function(a){
      h+='<text class="t tm ts" x="'+(x0+cw*a/180)+'" y="14" text-anchor="'+(a===0?'start':a===720?'end':'middle')+'">'+a+'°</text>';
    });
    rows.forEach(function(r,i){
      var y=22+i*38;
      h+='<text class="t tb" x="4" y="'+(y+19)+'">Cyl. '+(i+1)+'</text>';
      r.forEach(function(c,j){
        var m=map[c];
        h+='<rect x="'+(x0+cw*j+1)+'" y="'+y+'" width="'+(cw-2)+'" height="30" rx="3" fill="var(--'+m[0]+')"/>';
        h+='<text class="cell" x="'+(x0+cw*j+cw/2)+'" y="'+(y+19)+'" text-anchor="middle" fill="var(--on-'+m[0]+')">'+m[1]+'</text>';
      });
    });
    h+='<text class="t tb" x="4" y="196" >Qui pousse ?</text>';
    var order=[1,3,4,2];
    order.forEach(function(c,j){
      h+='<rect x="'+(x0+cw*j+1)+'" y="204" width="'+(cw-2)+'" height="26" rx="3" fill="var(--power)"/>';
      h+='<text class="cell" x="'+(x0+cw*j+cw/2)+'" y="221" text-anchor="middle" fill="var(--on-power)">Cyl. '+c+'</text>';
    });
    h+='<line id="tlCur" class="cur" opacity=".55" x1="'+x0+'" y1="18" x2="'+x0+'" y2="234"/>';
    h+='</svg>';
    $('tl').innerHTML=h;
  })();

  /* ---------- Courbes de couple (qualitatif) ---------- */
  (function(){
    var W=[1,-0.08,-0.08,-0.30];
    function strokeT(u){var k=Math.floor(u/180),s=Math.sin(Math.PI*(u%180)/180);return W[k]*s}
    function torque(a,offs){var v=0;offs.forEach(function(p){v+=strokeT(((a-p)%720+720)%720)});return v}
    var x0=36,x1=348,yT=14,yB=124,vmin=-0.45,vmax=1.1;
    var X=function(a){return x0+(x1-x0)*a/720},Y=function(v){return yB-(v-vmin)/(vmax-vmin)*(yB-yT)};
    function chart(el,offs,notes,label){
      var pts=[],a,i;
      for(a=0;a<=720;a+=3)pts.push([a,torque(a,offs)]);
      var mean=0;for(i=0;i<pts.length-1;i++)mean+=pts[i][1];mean/=pts.length-1;
      var line='',up='M'+X(0)+','+Y(mean),dn=up;
      pts.forEach(function(p,j){
        line+=(j?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1);
        up+='L'+X(p[0]).toFixed(1)+','+Y(Math.max(p[1],mean)).toFixed(1);
        dn+='L'+X(p[0]).toFixed(1)+','+Y(Math.min(p[1],mean)).toFixed(1);
      });
      up+='L'+X(720)+','+Y(mean)+'Z';dn+='L'+X(720)+','+Y(mean)+'Z';
      var h='<svg viewBox="0 0 360 150" role="img" aria-label="'+label+'">';
      h+='<line class="axis" x1="'+x0+'" y1="'+Y(0)+'" x2="'+x1+'" y2="'+Y(0)+'"/>';
      h+='<text class="t tm ts" x="4" y="20">couple</text><text class="t tm ts" x="'+(x0-4)+'" y="'+(Y(0)+3)+'" text-anchor="end">0</text>';
      h+='<path d="'+up+'" fill="var(--power)" opacity=".4"/><path d="'+dn+'" fill="var(--exhaust)" opacity=".45"/>';
      h+='<line class="meanl" x1="'+x0+'" y1="'+Y(mean)+'" x2="'+x1+'" y2="'+Y(mean)+'"/>';
      h+='<path class="curve" d="'+line+'"/>';
      [0,180,360,540,720].forEach(function(a){
        h+='<text class="t tm ts" x="'+X(a)+'" y="142" text-anchor="'+(a===0?'start':a===720?'end':'middle')+'">'+a+'°</text>';
      });
      notes.forEach(function(n){h+='<text class="t ts" x="'+n[0]+'" y="'+n[1]+'" text-anchor="'+(n[3]||'middle')+'" fill="var(--ink)">'+n[2]+'</text>'});
      h+='</svg>';
      el.innerHTML=h;
    }
    chart($('tq1'),[0],[[X(200),Y(0.85),'poussée','start'],[X(450),Y(0.5),'3 temps sans poussée :','middle'],[X(450),Y(0.5)+13,'le volant restitue','middle']],
      'Couple d’un monocylindre sur 720 degrés : une grosse bosse pendant la combustion puis un long creux que le volant doit combler');
    chart($('tq4'),[0,180,360,540],[[X(360),Y(0.5)-6,'creux petits : un volant léger suffit','middle']],
      'Couple d’un 4 cylindres sur 720 degrés : quatre petites bosses régulières, le couple reste proche de sa moyenne');
  })();

  /* ---------- Volant et calcul ---------- */
  var M0=8,R0=15,N0=3000;
  var E0=0.5*(M0*Math.pow(R0/100,2))*Math.pow(N0/60*2*Math.PI,2);
  var fwA=0,fwN=N0;
  (function(){var h='';for(var i=0;i<4;i++)h+='<line x1="0" y1="0" x2="0" y2="-60" transform="rotate('+(i*90)+')"/>';$('fwSpokes').innerHTML=h})();
  function ringPath(ro,ri){
    return 'M'+(-ro)+',0 a'+ro+','+ro+' 0 1,0 '+(2*ro)+',0 a'+ro+','+ro+' 0 1,0 '+(-2*ro)+',0 Z M'+(-ri)+',0 a'+ri+','+ri+' 0 1,0 '+(2*ri)+',0 a'+ri+','+ri+' 0 1,0 '+(-2*ri)+',0 Z';
  }
  function calc(){
    var m=+$('sm').value,rc=+$('sr').value,n=+$('sn').value;
    var r=rc/100,J=m*r*r,w=n/60*2*Math.PI,E=0.5*J*w*w;
    $('om').textContent=m+' kg';$('or').textContent=rc+' cm';$('on').textContent=nf(n,0)+' tr/min';
    $('f1').textContent='J = m × R² = '+m+' × '+nf(r,2)+'²';
    $('v1').textContent=nf(J,3)+' kg·m²';
    $('f2').textContent='ω = '+nf(n,0)+' ÷ 60 × 2π';
    $('v2').textContent='≈ '+nf(w,0)+' rad/s';
    $('f3').textContent='E = ½ × '+nf(J,3)+' × '+nf(w,0)+'²';
    $('v3').textContent='≈ '+(E>=1000?nf(E/1000,1)+' kJ':nf(E,0)+' J');
    $('ratio').textContent='×'+nf(E/E0,2);
    var rpx=rc*3,th=3+m*0.6,ri=Math.max(4,rpx-th);
    $('fwRing').setAttribute('d',ringPath(rpx,ri));
    $('fwWeb').setAttribute('r',ri);
    var sp=document.querySelectorAll('#fwSpokes line');for(var i=0;i<sp.length;i++)sp[i].setAttribute('y2',-ri);
    $('fwMark').setAttribute('cy',-(rpx-th/2));
    $('fwDl').setAttribute('x2',180+rpx);$('fwDt').setAttribute('x1',180+rpx);$('fwDt').setAttribute('x2',180+rpx);
    $('fwDx').setAttribute('x',180+Math.max(rpx/2,30));$('fwDx').textContent='R = '+rc+' cm';
    fwN=n;
  }
  ['sm','sr','sn'].forEach(function(id){$(id).addEventListener('input',calc)});
  document.querySelector('.quick').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var v=b.dataset.set;
    $('sm').value=M0;$('sr').value=R0;$('sn').value=N0;
    if(v!=='reset'){var p=v.split(':');({m:'sm',r:'sr',n:'sn'})[p[0]];$(({m:'sm',r:'sr',n:'sn'})[p[0]]).value=p[1]}
    calc();
  });

  /* ---------- Séances 2 et 3 : distribution, jeu aux soupapes, huile ---------- */
  var pgA=$('p-automobile');
  function xVisible(){return !pgA||!pgA.hidden}
  function xSafe(n,fn){try{fn()}catch(e){if(window.console)console.error('cours ['+n+']',e)}}
  function xSpring(x,y1,y2,amp,n){var p=[];for(var i=0;i<=n;i++){var y=y1+(y2-y1)*i/n,dx=(i===0||i===n)?0:(i%2?amp:-amp);p.push((x+dx).toFixed(1)+','+y.toFixed(1))}return p.join(' ')}
  var XH=9,XW=45;
  function xF(d){d=((d%360)+540)%360-180;return Math.abs(d)<XW?(1+Math.cos(Math.PI*d/XW))/2:0}
  function xLobe(r0){var d='';for(var p=-180;p<180;p+=4){var r=r0+XH*xF(p),a=p*Math.PI/180;d+=(d?'L':'M')+(r*Math.sin(a)).toFixed(2)+','+(r*Math.cos(a)).toFixed(2)}return d+'Z'}
  function xSeg(id,fn){var box=$(id);if(!box)return;box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var bs=box.querySelectorAll('button');for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-pressed',String(bs[i]===b));fn(b)})}
  function xTeeth(id,r,n){var e=$(id);if(!e)return;var t=2*Math.PI*r/n;e.setAttribute('stroke-dasharray',(t/2).toFixed(3)+' '+(t/2).toFixed(3))}

  /* --- Distribution : came, soupapes, courroie --- */
  var dv={ang:90,play:!RM,off:0};
  var drawDv=function(){};
  xSafe('distribution',function(){
    if(!$('dv'))return;
    $('dvLobeI').setAttribute('d',xLobe(22));$('dvLobeE').setAttribute('d',xLobe(22));
    xTeeth('dvRA',50,40);xTeeth('dvRB',50,40);xTeeth('dvRC',25,20);
    var W=[{x:105,y:330,r:55},{x:255,y:330,r:55},{x:180,y:452,r:30}];
    function tan(a,b,c){
      var dx=b.x-a.x,dy=b.y-a.y,D=Math.sqrt(dx*dx+dy*dy),ux=dx/D,uy=dy/D,cg=(a.r-b.r)/D,sg=Math.sqrt(1-cg*cg),best=null,bs=-1e9;
      [[cg*ux-sg*uy,cg*uy+sg*ux],[cg*ux+sg*uy,cg*uy-sg*ux]].forEach(function(n){
        var cc=n[0]*a.x+n[1]*a.y+a.r,s=cc-(n[0]*c.x+n[1]*c.y+c.r);
        if(s>bs){bs=s;best=n}
      });
      return {n:best,p1:[a.x+a.r*best[0],a.y+a.r*best[1]],p2:[b.x+b.r*best[0],b.y+b.r*best[1]]};
    }
    function arc(r,na,nb){var a=Math.atan2(na[1],na[0]),b=Math.atan2(nb[1],nb[0]),d=((b-a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return 'A'+r+','+r+' 0 '+(d>Math.PI?1:0)+',1 '}
    function f(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}
    var t1=tan(W[0],W[1],W[2]),t2=tan(W[1],W[2],W[0]),t3=tan(W[2],W[0],W[1]);
    $('dvBelt').setAttribute('d','M'+f(t1.p1)+'L'+f(t1.p2)+arc(W[1].r,t1.n,t2.n)+f(t2.p1)+'L'+f(t2.p2)+arc(W[2].r,t2.n,t3.n)+f(t3.p1)+'L'+f(t3.p2)+arc(W[0].r,t3.n,t1.n)+f(t1.p1)+'Z');
    function setPill(el,name,l,cls){
      el.textContent=name+' : '+(l>0.05?'ouverte, levée '+nf(l,1)+' mm':'fermée');
      el.className='tag'+(l>0.05?' '+cls:'');
    }
    drawDv=function(){
      var a=dv.ang,ac=a/2-dv.off*9;
      $('dvCamI').setAttribute('transform','translate(105 48) rotate('+(ac-45).toFixed(2)+')');
      $('dvCamE').setAttribute('transform','translate(255 48) rotate('+(ac-315).toFixed(2)+')');
      var li=XH*xF(ac-45),le=XH*xF(ac-315);
      $('dvVI').setAttribute('transform','translate(0 '+li.toFixed(2)+')');
      $('dvVE').setAttribute('transform','translate(0 '+le.toFixed(2)+')');
      $('dvSI').setAttribute('points',xSpring(105,88+li,128,9,9));
      $('dvSE').setAttribute('points',xSpring(255,88+le,128,9,9));
      $('dvPI').style.opacity=0.2+0.6*li/XH;
      $('dvPE').style.opacity=0.2+0.6*le/XH;
      var ch=$('dvCh');
      if(li>0.3){ch.style.fill='var(--intake)';ch.style.fillOpacity=0.2}
      else if(le>0.3){ch.style.fill='var(--exhaust)';ch.style.fillOpacity=0.25}
      else{ch.style.fill='none';ch.style.fillOpacity=1}
      $('dvWC').setAttribute('transform','translate(180 452) rotate('+a.toFixed(2)+')');
      $('dvWA').setAttribute('transform','translate(105 330) rotate('+ac.toFixed(2)+')');
      $('dvWB').setAttribute('transform','translate(255 330) rotate('+ac.toFixed(2)+')');
      $('dvBelt').setAttribute('stroke-dashoffset',(-(a*Math.PI/180*25)).toFixed(2));
      var acn=((ac%360)+360)%360;
      $('dvTxt').textContent='Vilebrequin '+Math.round(a)+'° · arbre à cames '+Math.round(acn)+'°';
      setPill($('dvPi'),'Admission',li,'open');
      setPill($('dvPe'),'Échappement',le,'exh');
      $('dvSlider').value=Math.round(a)%720;
    };
    function offTxt(){
      var k=dv.off;
      $('dvOffTxt').textContent=k===0
        ?'Courroie bien calée : les repères sont alignés à 0° et à 720°, et les soupapes s’ouvrent au bon moment.'
        :k+' dent'+(k>1?'s':'')+' de décalage : les repères ne se retrouvent plus, et les soupapes s’ouvrent '+(k*18)+'° de vilebrequin trop tard. Sur un moteur interférent, un grand décalage peut mettre soupapes et pistons en contact.';
    }
    function setPlay(v){dv.play=v;$('dvPlay').textContent=v?'Pause':'Lecture'}
    $('dvPlay').addEventListener('click',function(){setPlay(!dv.play)});
    $('dvSlider').addEventListener('input',function(e){dv.ang=+e.target.value;setPlay(false);drawDv()});
    xSeg('dvOff',function(b){dv.off=+b.dataset.k;offTxt();drawDv()});
    setPlay(dv.play);offTxt();drawDv();
  });
  function xTick(dt){
    if(dv.play&&xVisible()){dv.ang=(dv.ang+90*dt)%720;drawDv()}
  }

  /* --- Jeu aux soupapes --- */
  var jx={g:0.30,hot:false};
  xSafe('jeu',function(){
    if(!$('jx'))return;
    $('jxLobe').setAttribute('d',xLobe(22));
    var S=60,EXP=0.20;
    function chart(gh){
      var X=function(p){return 186+p*2.6},Y=function(v){return 112-v*8},n='',e='';
      for(var p=-60;p<=60;p+=2){
        var fl=XH*xF(p),ef=gh>0?Math.max(0,fl-10*gh):fl+10*(-gh);
        n+=(n?'L':'M')+X(p).toFixed(1)+','+Y(fl).toFixed(1);
        e+=(e?'L':'M')+X(p).toFixed(1)+','+Y(ef).toFixed(1);
      }
      var col=gh<=0?'var(--power)':(gh>0.35?'var(--compress)':'var(--intake)');
      var h='<svg viewBox="0 0 360 150" role="img" aria-label="Levée de la soupape en fonction de l’angle de came, moteur chaud : courbe sans jeu en pointillés, courbe avec le jeu en trait plein">';
      h+='<text class="t tb ts" x="30" y="12" style="fill:var(--ink)">moteur chaud : levée de la soupape</text>';
      h+='<line class="axis" x1="24" y1="112" x2="348" y2="112"/>';
      h+='<path d="'+n+'" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"/>';
      h+='<path d="'+e+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-linejoin="round"/>';
      [-60,0,60].forEach(function(p){h+='<text class="t tm ts" x="'+X(p)+'" y="128" text-anchor="middle">'+(p>0?'+':'')+p+'°</text>'});
      h+='<text class="t tm ts" x="186" y="143" text-anchor="middle">angle de came autour du maximum</text>';
      h+='<text class="t tm ts" x="30" y="26" style="fill:var(--muted)">pointillés : sans jeu · trait plein : avec ce jeu (agrandi ×10)</text>';
      $('jxChart').innerHTML=h+'</svg>';
    }
    function drawJx(){
      var gh=jx.g-(jx.hot?EXP:0),ghHot=jx.g-EXP;
      var top=76+Math.max(0,gh)*S,d=Math.max(0,-gh)*S;
      $('jxStem').setAttribute('y',top);$('jxStem').setAttribute('height',198+d-top);
      $('jxHeat').setAttribute('y',top);$('jxHeat').setAttribute('height',198+d-top);
      $('jxHeat').style.opacity=jx.hot?0.55:0;
      $('jxRet').setAttribute('y',top+8);
      $('jxSp').setAttribute('points',xSpring(180,top+12,150,10,8));
      $('jxHead').setAttribute('transform','translate(0 '+d.toFixed(1)+')');
      var leak=gh<=0.005;
      $('jxDim').style.display=leak?'none':'';
      if(!leak){$('jxDl').setAttribute('y2',top);$('jxDt').setAttribute('y1',top);$('jxDt').setAttribute('y2',top)}
      $('jxDx').setAttribute('y',leak?84:(76+top)/2+4);
      $('jxDx').textContent=leak?'plus de jeu':'jeu '+nf(gh,2)+' mm';
      $('jxCh').style.fill=d>0.5?'var(--power)':'none';$('jxCh').style.fillOpacity=0.25;
      $('jxLeak').textContent=d>0.5?'fuite : ne ferme plus':'';
      var tag=$('jxTag'),tx=$('jxTxt');
      if(gh<=0.005){
        tag.className='tag bad';tag.textContent='La soupape ne ferme plus';
        tx.textContent='La tige s’est allongée de plus que le jeu. La came pousse encore sur elle : la soupape ne se pose plus sur son siège. Résultat : des fuites, une perte de compression, et une soupape qui surchauffe parce qu’elle n’évacue plus sa chaleur vers la culasse.';
      }else if(gh>0.35){
        tag.className='tag warn';tag.textContent='Trop de jeu';
        tx.textContent='La came doit d’abord rattraper l’espace avant de pousser : la soupape s’ouvre plus tard, moins grand et moins longtemps. On entend un cliquetis, c’est le choc de la came sur la tige. Le moteur respire moins et perd un peu de puissance.';
      }else if(!jx.hot&&jx.g<0.1){
        tag.className='tag warn';tag.textContent='À froid, tout semble normal';
        tx.textContent='Il y a un petit jeu, aucun bruit. Pourtant il est trop faible : passe le moteur à chaud pour voir ce qui se passe.';
      }else if(jx.hot){
        tag.className='tag open';tag.textContent='Jeu suffisant';
        tx.textContent='Le jeu a diminué de 0,20 mm mais il en reste : la soupape se referme à fond sur son siège.';
      }else{
        tag.className='tag open';tag.textContent='Jeu correct';
        tx.textContent='À froid, le jeu est confortable. Quand le moteur chauffera, la tige s’allongera et viendra combler une partie de cet espace.';
      }
      chart(ghHot);
    }
    xSeg('jxG',function(b){jx.g=+b.dataset.g;drawJx()});
    xSeg('jxT',function(b){jx.hot=b.dataset.hot==='1';drawJx()});
    drawJx();
  });

  /* --- Circuit d’huile --- */
  var lb={L:0.45,ok:true};
  xSafe('huile',function(){
    if(!$('lb'))return;
    xTeeth('lbTeeth',19,12);
    var FL=['M75 420V380','M75 345V300','M75 240V215H120','M120 215V60','M120 215V330','M120 60H140','M120 190H150','M120 330H140','M240 84V318'];
    var h='';
    FL.forEach(function(d,i){h+='<path class="x-pipe" d="'+d+'"/><path class="x-flow'+(i===FL.length-1?' x-ret':'')+'" d="'+d+'"/>'});
    $('lbFlows').innerHTML=h;
    var fo='';
    for(var i=0;i<18;i++){fo+='<circle cx="'+(44+(i*47)%260)+'" cy="'+(-8+(i*7)%16)+'" r="'+(2+i%3)+'" fill="var(--surface)" fill-opacity=".85" stroke="var(--compress)" stroke-width="1"/>'}
    $('lbFoam').innerHTML=fo;
    function pill(id,txt,cls){var e=$(id);e.textContent=txt;e.className='tag'+(cls?' '+cls:'')}
    function drawLb(){
      var L=lb.L,y=436-96*L;
      $('lbOil').setAttribute('y',y.toFixed(1));$('lbOil').setAttribute('height',(442-y).toFixed(1));
      var fl=L<0.25?0.1+0.9*Math.pow(L/0.25,2):1,foam=L>0.69;
      var fm=foam?1-0.55*Math.min(1,(L-0.69)/0.26):1;
      var p=(lb.ok?1:0.28)*fl*fm,lit=p<0.35;
      $('lbBar').setAttribute('height',(60*p).toFixed(1));$('lbBar').setAttribute('y',(123-60*p).toFixed(1));
      $('lbBar').style.fill=lit?'var(--power)':'var(--intake)';
      $('lbLamp').style.fill=lit?'var(--power)':'var(--surface)';
      var svg=$('lb');
      svg.style.setProperty('--spd',(1.4/Math.max(0.25,p)).toFixed(2)+'s');
      svg.classList.toggle('x-still',p<0.1);
      var fe=$('lbFoam');fe.style.display=foam?'':'none';fe.setAttribute('transform','translate(0 '+y.toFixed(1)+')');
      pill('lbPr',p<0.35?'Pression basse':'Pression bonne',p<0.35?'bad':'open');
      pill('lbVo',lit?'Voyant allumé':'Voyant éteint',lit?'bad':'');
      pill('lbHu',foam?'Huile qui mousse':(L<0.25?'Sous le minimum':(L>0.55?'Au-dessus du max':'Niveau normal')),foam||L<0.25?'warn':(L>0.55?'warn':''));
      var t;
      if(!lb.ok)t='Pompe usée : la pression chute alors que le niveau est bon, et le voyant s’allume quand même. Le voyant surveille la pression, pas le niveau. Remettre de l’huile ne règlerait rien ici.';
      else if(L<0.25)t=lit?'Niveau très bas : la pompe aspire de l’air, la pression s’effondre et le voyant s’allume. Il est déjà tard : on s’arrête et on coupe le moteur.':'Niveau sous le minimum : la pompe aspire de moins en moins d’huile. Le voyant ne s’allume pas encore, il prévient tard. Ne l’attends pas pour regarder la jauge.';
      else if(foam)t='Niveau trop haut : le vilebrequin touche l’huile et la fouette. Elle mousse, et une huile pleine d’air lubrifie mal, même si la pression semble correcte. Risque de surpression et de fuites aux joints.';
      else if(L>0.55)t='Au-dessus du maximum : le niveau approche du vilebrequin. Aucun voyant ne s’allume, mais ce n’est pas bon. Idéalement, on vise près du max sans le dépasser.';
      else t='Niveau entre le min et le max, pompe en bon état : la pression est bonne, l’huile circule et atteint toutes les pièces.';
      $('lbTxt').textContent=t;
    }
    $('lbLevel').addEventListener('input',function(e){lb.L=(+e.target.value)/100;drawLb()});
    xSeg('lbPump',function(b){lb.ok=b.dataset.ok==='1';drawLb()});
    drawLb();
  });


  /* ---------- Séances 4 à 9 : boîte à outils ---------- */
  var xA=[];
  function xTick2(dt){if(!xVisible())return;for(var i=0;i<xA.length;i++){try{xA[i](dt)}catch(e){if(window.console)console.error(e)}}}
  var xIO=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){e.target.__vis=e.isIntersecting})},{rootMargin:'60px'}):null;
  function xOn(id){var el=$(id);if(!el)return false;if(!xIO)return true;if(el.__w===undefined){el.__w=1;el.__vis=false;xIO.observe(el)}return !!el.__vis}
  function xTx(id,s){var e=$(id);if(e&&e.textContent!==s)e.textContent=s}
  function xTr(id,s){var e=$(id);if(e)e.setAttribute('transform',s)}
  function xAt(id,k,v){var e=$(id);if(e)e.setAttribute(k,v)}
  function xCl(v,a,b){return Math.max(a,Math.min(b,v))}
  function xIn(id,fn){var e=$(id);if(e)e.addEventListener('input',fn)}
  function xClk(id,fn){var e=$(id);if(e)e.addEventListener('click',fn)}
  function xTag(id,txt,cls){var e=$(id);if(!e)return;e.textContent=txt;e.className='tag'+(cls?' '+cls:'')}
  function xMix(p){return 'color-mix(in srgb, var(--power) '+xCl(p,0,100).toFixed(0)+'%, var(--intake))'}
  function xShow(id,on){var e=$(id);if(e)e.style.opacity=on?'1':'0'}

  /* --- Séance 4 : circuit de refroidissement --- */
  var rb={T:20,th:'n',roll:true,fan:false};
  xSafe('refroidissement',function(){
    if(!$('rb'))return;
    var fins='';for(var i=0;i<17;i++){var y=(108+i*10).toFixed(1);fins+='<line x1="42" x2="74" y1="'+y+'" y2="'+y+'"/>'}
    $('rbFins').innerHTML=fins;
    function pc(T){return (T-30)/70*100}
    function opn(){return rb.th==='f'?0:(rb.th==='o'?1:xCl((rb.T-85)/10,0,1))}
    function setP(id,col,op){var e=$(id);e.style.stroke=col;e.style.opacity=op}
    function draw(){
      var T=rb.T,o=opn();
      setP('rbF1',xMix(pc(T-8-o*14)),1);
      setP('rbF2',xMix(pc(T)),(1-o)>0.04?(1-o):0);
      setP('rbF3',xMix(pc(T)),o>0.04?o:0);
      setP('rbF4',xMix(pc(T-8-o*30)),o>0.04?o:0);
      $('rbEng').style.opacity=(0.04+0.5*xCl((T-20)/100,0,1)).toFixed(2);
      var rad=$('rbRad');rad.style.fill=o>0.05?xMix(pc(T-18)):'var(--surface2)';rad.style.fillOpacity=o>0.05?'0.5':'1';
      xAt('rbValve','transform','translate(262 150) rotate('+(o*80).toFixed(1)+')');
      $('rbBlades').style.animationPlayState=rb.fan?'running':'paused';
      var h=xCl(T-20,0,100)*2;xAt('rbBar','height',h.toFixed(1));xAt('rbBar','y',(300-h).toFixed(1));$('rbBar').style.fill=xMix(pc(T));
      xTx('rbVal',nf(Math.round(T))+' °C');xTx('rbT',nf(Math.round(T))+' °C');
      xTx('rbO',o<0.02?'fermé':(o>0.98?'ouvert':'entrouvert'));
      xTx('rbR',o>0.05?'chaud':'froid');
      xTx('rbFa',rb.fan?'en marche':'arrêt');
      var m;
      if(rb.th==='f'){m=T<85?'Thermostat bloqué fermé : tant que le moteur est froid, on ne voit pas la différence.':(T<105?'Thermostat bloqué fermé : le liquide ne va jamais au radiateur, qui reste froid. La température continue de monter.':'Surchauffe : le liquide n’est jamais refroidi, car il ne passe pas par le radiateur. On s’arrête en sécurité et on coupe le moteur.')}
      else if(rb.th==='o'){m=T<80?'Thermostat bloqué ouvert : le liquide passe tout le temps par le radiateur. Le moteur chauffe très lentement et n’atteint pas sa température idéale (il consomme plus et pollue plus).':'Thermostat bloqué ouvert : la température reste basse tant que la voiture roule. À l’arrêt, c’est le ventilateur qui prend le relais.'}
      else if(o<0.02){m='Moteur froid : le thermostat est fermé. Le liquide reste dans le moteur et passe par le raccourci, donc il chauffe vite. Le radiateur reste froid.'}
      else if(o<0.98){m='Le thermostat s’entrouvre et dose : une partie du liquide passe par le radiateur, le reste par le raccourci. La température se stabilise autour de 90 °C.'}
      else{m='Thermostat grand ouvert : tout le liquide passe par le radiateur. Le moteur est très sollicité, ou la voiture roule lentement.'}
      if(rb.fan)m+=' Le ventilateur est en marche : il aspire de l’air à travers le radiateur, puisque la voiture ne roule pas assez vite.';
      else if(!rb.roll&&T>96&&rb.th!=='f')m+=' À l’arrêt, presque pas d’air ne traverse le radiateur.';
      xTx('rbTxt',m);
    }
    xA.push(function(dt){
      if(!xOn('rb'))return;
      var d=Math.min(dt,0.05)*5,o=opn(),k=rb.roll?0.040:(rb.fan?0.028:0.010);
      rb.fan=rb.roll?false:(rb.fan?rb.T>93:rb.T>98);
      rb.T=xCl(rb.T+(1.5-0.004*(rb.T-20)-o*k*(rb.T-25))*d,15,135);
      draw();
    });
    xSeg('rbTh',function(b){rb.th=b.dataset.t;draw()});
    xSeg('rbRo',function(b){rb.roll=b.dataset.r==='1';draw()});
    xClk('rbReset',function(){rb.T=20;draw()});
    draw();
  });

  /* --- Séance 5 : embrayage --- */
  var em={p:0,aE:0,aB:0};
  xSafe('embrayage',function(){
    if(!$('em'))return;
    function tau(p){return xCl((0.7-p)/0.4,0,1)}
    function draw(){
      var p=em.p,m=12*p,b=16*p,t=tau(p);
      xTr('emPl','translate('+m.toFixed(1)+' 0)');xTr('emBut','translate('+(-b).toFixed(1)+' 0)');
      var rim=(104+m).toFixed(1),tip=(138-b).toFixed(1);
      xAt('emD1','points',rim+',48 126,60 '+tip+',108');
      xAt('emD2','points',rim+',212 126,200 '+tip+',152');
      xAt('emBar','width',(90*t).toFixed(1));
      var pct=nf(Math.round(t*100))+' %',rpm=nf(Math.round(1000*t))+' tr/min';
      xTx('emTq',pct);xTx('emTb',rpm);xTx('emR1',pct);xTx('emR2',rpm);
      xTx('emR3',(t>0.03&&t<0.97)?'forte':'nulle');
      xTx('emOut',(p<0.3?'relâchée':(p>0.7?'enfoncée':'à mi-course'))+' · '+Math.round(p*100)+' %');
      if(t>=0.99){xTag('emTag','Embrayé : le disque est serré','open');xTx('emTxt','Le ressort pousse le plateau contre le disque, qui est pincé contre le volant : tout tourne ensemble et la puissance passe. C’est la position de repos.')}
      else if(t<=0.01){xTag('emTag','Débrayé : la liaison est coupée','exh');xTx('emTxt','La butée a tiré sur le diaphragme, le plateau a reculé : le disque est libre. Le moteur tourne seul, la boîte n’est plus entraînée. On peut s’arrêter moteur allumé ou changer de vitesse.')}
      else{xTag('emTag','Patine : le disque frotte','warn');xTx('emTxt','Le disque est à moitié serré : il transmet une partie du couple et frotte. L’arbre de la boîte tourne moins vite que le volant, et la différence se transforme en chaleur. C’est ce qui permet un démarrage en douceur, et ce qui use les garnitures.')}
    }
    xA.push(function(dt){
      if(!xOn('em'))return;
      em.aE+=120*dt;em.aB+=120*tau(em.p)*dt;
      xAt('emRa','transform','rotate('+(em.aE%360).toFixed(1)+')');xAt('emRb','transform','rotate('+(em.aB%360).toFixed(1)+')');
    });
    xIn('emSl',function(e){em.p=(+e.target.value)/100;draw()});
    var bs=$('emBtns').querySelectorAll('button');
    for(var i=0;i<bs.length;i++)(function(b){b.addEventListener('click',function(){var v=+b.dataset.p;em.p=v/100;$('emSl').value=v;draw()})})(bs[i]);
    draw();
  });

  /* --- Séance 5 : rapports de boîte --- */
  var gb={n:45,rpm:3000,aI:0,aO:0};
  xSafe('rapports',function(){
    if(!$('gb'))return;
    var CY=135,CX1=62;
    xTeeth('gbInT',30,15);
    function layout(){
      var n=gb.n,r2=2*n,cx2=CX1+30+r2;
      xTr('gbIn','translate('+CX1+' '+CY+')');
      xTr('gbOut','translate('+cx2+' '+CY+')');
      xAt('gbOutT','r',r2);xAt('gbOutB','r',r2-3);
      var t=2*Math.PI*r2/n;$('gbOutT').setAttribute('stroke-dasharray',(t/2).toFixed(3)+' '+(t/2).toFixed(3));
      var mr=Math.max(8,r2-14);
      xAt('gbOutL','y2',-mr);xAt('gbOutD','cy',-mr);
      xTx('gbT1','côté moteur : 15 dents');xTx('gbT2','côté roues : '+n+' dents');
    }
    function draw(){
      var ratio=gb.n/15,out=gb.rpm/ratio;
      xTx('gbOu',nf(gb.rpm)+' tr/min');
      xTx('gbR1',nf(Math.round(out))+' tr/min');
      xTx('gbR2','× '+nf(ratio,2));
      xTx('gbR3',ratio>1.001?'plus lente':(ratio<0.999?'plus rapide':'identique'));
      var m=$('gbMath').children;
      m[0].textContent='régime en sortie = régime moteur ÷ rapport = '+nf(gb.rpm)+' ÷ '+nf(ratio,2)+' = '+nf(Math.round(out))+' tr/min';
      m[1].textContent='couple en sortie = couple moteur × rapport = × '+nf(ratio,2);
      m[2].textContent='couple × vitesse reste constant, aux petites pertes près';
    }
    xA.push(function(dt){
      if(!xOn('gb'))return;
      var ratio=gb.n/15;
      gb.aI+=gb.rpm/3000*120*dt;gb.aO=-gb.aI/ratio;
      xAt('gbInR','transform','rotate('+(gb.aI%360).toFixed(1)+')');xAt('gbOutR','transform','rotate('+(gb.aO%360).toFixed(1)+')');
    });
    xSeg('gbG',function(b){gb.n=+b.dataset.n;layout();draw()});
    xIn('gbSl',function(e){gb.rpm=+e.target.value;draw()});
    layout();draw();
  });

  /* --- Séance 5 : synchro --- */
  xSafe('synchro',function(){
    if(!$('sy'))return;
    var DX=[0,-20,-46],RX=[0,-4,-4];
    var R1=['2 000 tr/min','1 800 tr/min','1 700 tr/min'],R2=['1 400 tr/min','1 600 tr/min','1 700 tr/min'];
    var T=['Point mort : le pignon tourne librement autour de l’arbre. Il n’entraîne rien, et sa vitesse n’est pas celle du baladeur.',
      'Le baladeur pousse la bague conique contre le pignon. Le frottement freine l’un et accélère l’autre : leurs vitesses se rapprochent. Si la bague est usée, elle ne ralentit pas assez, et ça gratte.',
      'Les vitesses sont égales : les griffes du baladeur s’emboîtent dans celles du pignon sans choc. Le pignon est maintenant solidaire de l’arbre et l’entraîne.'];
    function set(s){
      xTr('syMov','translate('+DX[s]+' 0)');xTr('syRing','translate('+RX[s]+' 0)');
      var rg=$('syRing').children;for(var i=0;i<rg.length;i++)rg[i].style.fill=s===1?'var(--power)':'var(--compress)';
      xTx('syHeat',s===1?'ça frotte':'');
      xTx('syR1',R1[s]);xTx('syR2',R2[s]);xTx('syTxt',T[s]);
    }
    xSeg('syS',function(b){set(+b.dataset.s)});
    set(0);
  });

  /* --- Séance 5 : différentiel --- */
  var df={s:0,aL:0,aC:0,aR:0,aS:0};
  xSafe('differentiel',function(){
    if(!$('df'))return;
    var S=[
      {L:100,R:100,qL:50,qR:50,lL:'moyen',lR:'moyen',ice:0,t:'En ligne droite, les satellites ne tournent pas sur eux-mêmes : la cage entraîne tout d’un bloc. Les deux roues tournent à la même vitesse que la cage.'},
      {L:90,R:110,qL:50,qR:50,lL:'moyen',lR:'moyen',ice:0,t:'Dans un virage à gauche, la roue gauche est à l’intérieur : elle ralentit à 90. Les satellites tournent sur eux-mêmes et la roue droite accélère à 110. La moyenne reste 100, et chaque roue reçoit le même couple.'},
      {L:0,R:200,qL:8,qR:8,lL:'presque nul',lR:'presque nul',ice:1,t:'La roue droite est sur la glace : elle s’emballe (200) et l’autre reste immobile (0). Le couple est le même des deux côtés, limité par ce que la glace peut transmettre : très peu. La voiture n’avance pas.'},
      {L:70,R:130,qL:55,qR:15,lL:'élevé',lR:'faible',ice:1,t:'Les disques de l’autobloquant freinent la roue qui s’emballe et la forcent à suivre l’autre : elle tombe de 200 à 130, et la roue sur le bitume tourne à 70. Du couple passe vers la roue qui accroche, et la voiture avance.'}];
    xTeeth('dfSatT',17,10);
    function draw(){
      var s=S[df.s];
      xTx('dfVl',nf(s.L));xTx('dfVc','100');xTx('dfVr',nf(s.R));
      xAt('dfBl','style','width:'+(s.qL/60*100).toFixed(0)+'%');xAt('dfBr','style','width:'+(s.qR/60*100).toFixed(0)+'%');
      xTx('dfQl',s.lL);xTx('dfQr',s.lR);xTx('dfTxt',s.t);
      xShow('dfIce',s.ice);
    }
    xA.push(function(dt){
      if(!xOn('df'))return;
      var s=S[df.s],k=1.2*dt;
      df.aL+=s.L*k;df.aC+=100*k;df.aR+=s.R*k;df.aS+=(s.R-s.L)/2*k*1.5;
      xAt('dfDl','transform','rotate('+(df.aL%360).toFixed(1)+')');xAt('dfDc','transform','rotate('+(df.aC%360).toFixed(1)+')');xAt('dfDr','transform','rotate('+(df.aR%360).toFixed(1)+')');
      xAt('dfSat','transform','rotate('+(df.aS%360).toFixed(1)+')');
    });
    xSeg('dfS',function(b){df.s=+b.dataset.s;draw()});
    draw();
  });

  /* --- Séance 6 : hydraulique --- */
  var hy={F:100,r:10};
  xSafe('hydraulique',function(){
    if(!$('hy'))return;
    function draw(){
      var F=hy.F,r=hy.r,w1=28,w2=w1*Math.sqrt(r),c1=70,c2=270,D1=20,D2=D1/r,k=1.5;
      var y1=80+D1*k,y2=80-D2*k;
      xAt('hyWall','d','M'+(c1-15)+',60 V196 H'+(c2+w2/2+1).toFixed(1)+' V60 M'+(c1+15)+',60 V176 H'+(c2-w2/2-1).toFixed(1)+' V60');
      function R(id,x,y,w,h){var e=$(id);e.setAttribute('x',x.toFixed(1));e.setAttribute('y',y.toFixed(1));e.setAttribute('width',w.toFixed(1));e.setAttribute('height',Math.max(0,h).toFixed(1))}
      R('hyLq',c1-14,y1+10,28,176-(y1+10));R('hyLq2',c1-14,176,(c2+w2/2)-(c1-14),20);R('hyLq3',c2-w2/2,y2+10,w2,176-(y2+10));
      R('hyP1',c1-14,y1,28,10);R('hyP2',c2-w2/2,y2,w2,10);R('hyG1',c1-14,80,28,10);R('hyG2',c2-w2/2,80,w2,10);
      var F2=F*r,sw=function(f){return (1.5+2.5*Math.log(f/50)/Math.LN10).toFixed(1)};
      xAt('hyA1','x1',c1);xAt('hyA1','x2',c1);xAt('hyA1','y1',y1-44);xAt('hyA1','y2',y1-12);xAt('hyA1','stroke-width',sw(F));
      xAt('hyH1','points',(c1-8)+','+(y1-12)+' '+(c1+8)+','+(y1-12)+' '+c1+','+y1);
      xAt('hyA2','x1',c2);xAt('hyA2','x2',c2);xAt('hyA2','y1',y2-12);xAt('hyA2','y2',y2-44);xAt('hyA2','stroke-width',sw(F2));
      xAt('hyH2','points',(c2-8)+','+(y2-44)+' '+(c2+8)+','+(y2-44)+' '+c2+','+(y2-56));
      var t1=$('hyF1');t1.setAttribute('x',c1+20);t1.setAttribute('y',y1-26);t1.setAttribute('text-anchor','start');t1.textContent='F₁ = '+nf(F)+' N';
      var t2=$('hyF2');t2.setAttribute('x',c2+16);t2.setAttribute('y',y2-26);t2.setAttribute('text-anchor','start');t2.textContent='F₂ = '+nf(F2)+' N';
      var c=$('hyC1');c.setAttribute('x',c1+20);c.setAttribute('y',150);c.textContent='course '+nf(D1)+' mm';
      var c_=$('hyC2');c_.setAttribute('x',(c2-w2/2-8).toFixed(1));c_.setAttribute('text-anchor','end');c_.setAttribute('y',168);c_.textContent='course '+nf(D2,1)+' mm';
      xTx('hyS1','surface 1 cm²');xTx('hyS2','surface '+r+' cm²');
      xTx('hyPr','pression '+nf(F/10,1)+' bar, la même partout');
      xTx('hyOu',nf(F)+' N');
      xTx('hyR1',nf(F/10,1)+' bar');xTx('hyR2',nf(F2)+' N');xTx('hyR3',nf(D2,1)+' mm');
      var m=$('hyMath').children;
      m[0].textContent='P = F ÷ S = '+nf(F)+' N ÷ 1 cm² = '+nf(F)+' N/cm², soit '+nf(F/10,1)+' bar';
      m[1].textContent='F₂ = P × S₂ = '+nf(F)+' N/cm² × '+r+' cm² = '+nf(F2)+' N';
      m[2].textContent='travail : '+nf(F)+' N × '+nf(D1)+' mm = '+nf(F2)+' N × '+nf(D2,1)+' mm, soit '+nf(F*D1/1000,1)+' J des deux côtés';
    }
    xIn('hySl',function(e){hy.F=+e.target.value;draw()});
    xSeg('hyR',function(b){hy.r=+b.dataset.r;draw()});
    draw();
  });

  /* --- Séance 6 : frein à disque --- */
  var dq={p:0,pp:0,T:0,last:''};
  xSafe('disque',function(){
    if(!$('dq'))return;
    function draw(){
      var p=dq.pp,T=dq.T;
      xTr('dqCal','translate('+(-14*p).toFixed(2)+' 0)');xTr('dqPis','translate('+(28*p).toFixed(2)+' 0)');
      xAt('dqPipe','d','M16 110 H'+(84-14*p).toFixed(1));
      xTx('dqBar',nf(Math.round(p*100))+' bar');
      $('dqHot').style.opacity=Math.min(0.85,T*0.85).toFixed(2);
      xAt('dqTb','width',(240*xCl(T,0,1.1)/1.1).toFixed(1));
      $('dqTb').style.fill=T>0.88?'var(--power)':(T>0.5?'var(--compress)':'var(--intake)');
      var m;
      if(dq.p===0)m=T<0.1?'Pied levé : les plaquettes sont à distance du disque, il n’y a pas de frottement.':'Pied levé : le disque refroidit à l’air libre.';
      else if(T>=0.88)m='Le disque est très chaud : les plaquettes perdent de leur efficacité (fading) et le liquide peut chauffer. On freine moins bien en appuyant autant.';
      else if(T>=0.5)m='Le disque chauffe : toute l’énergie de mouvement de la voiture devient de la chaleur.';
      else m='Les plaquettes pincent le disque : l’énergie de mouvement de la voiture devient de la chaleur par frottement.';
      xTx('dqTxt',m);
    }
    xA.push(function(dt){
      if(!xOn('dq'))return;
      dt=Math.min(dt,0.05);
      dq.pp+=(dq.p-dq.pp)*Math.min(1,dt*8);
      dq.T=xCl(dq.T+(0.45*dq.pp-0.4*dq.T)*dt,0,1.2);
      draw();
    });
    xSeg('dqS',function(b){dq.p=+b.dataset.p;draw()});
    draw();
  });

  /* --- Séance 6 : énergie et distance --- */
  xSafe('energie',function(){
    if(!$('ecSl'))return;
    function draw(){
      var v=+$('ecSl').value,ms=v/3.6,E=0.5*1300*ms*ms/1000,d=ms*ms/16,Em=0.5*1300*Math.pow(130/3.6,2)/1000;
      xTx('ecOu',v+' km/h');xTx('ecR1',nf(Math.round(E))+' kJ');xTx('ecR2','× '+nf(Math.pow(v/50,2),1));xTx('ecR3',nf(Math.round(d))+' m');
      xAt('ecB1','style','width:'+(E/Em*100).toFixed(1)+'%;background:var(--power)');
    }
    xIn('ecSl',draw);draw();
  });

  /* --- Séance 6 : frein moteur --- */
  var fm={s:0,th:0};
  xSafe('freinmoteur',function(){
    if(!$('fm'))return;
    var S=[
      {v:5,P:1.0,q:60,r1:'ouvert à fond',r3:'pousse la voiture',t:'Plein gaz : le papillon est grand ouvert, l’air entre librement à la pression atmosphérique, le moteur reçoit de l’essence et pousse la voiture.'},
      {v:78,P:0.35,q:4,r1:'presque fermé',r3:'tourne à vide',t:'Ralenti : le papillon est presque fermé, juste de quoi faire tourner le moteur. Il se crée un vide partiel dans le collecteur, mais l’essence brûlée compense les frottements : le moteur ne pousse ni ne freine.'},
      {v:84,P:0.25,q:-48,r1:'presque fermé',r3:'freine la voiture',t:'Pied levé en roulant : le papillon est presque fermé et il n’y a plus d’essence, donc rien ne pousse les pistons. Ce sont les roues qui font tourner le moteur : à chaque admission, le piston lutte contre le vide, et le moteur freine la voiture. Plus il tourne vite, plus c’est fort.'}];
    function draw(){
      var s=S[fm.s];
      xTr('fmVal','translate(70 80) rotate('+s.v+')');
      var a=(0.12+0.8*s.P).toFixed(2);
      xAt('fmAir','opacity',a);xAt('fmAir2','opacity',a);xAt('fmCyl','opacity',(0.1+0.6*s.P).toFixed(2));
      var h=150*s.P;xAt('fmBar','height',h.toFixed(1));xAt('fmBar','y',(190-h).toFixed(1));
      xTx('fmBv',nf(s.P,2)+' bar');
      var q=s.q;xAt('fmTq','x',q>=0?110:110+q);xAt('fmTq','width',Math.abs(q));$('fmTq').style.fill=q>=0?'var(--power)':'var(--compress)';
      xTx('fmR1',s.r1);xTx('fmR2','≈ '+nf(s.P,2)+' bar');xTx('fmR3',s.r3);xTx('fmTxt',s.t);
    }
    xA.push(function(dt){
      if(!xOn('fm'))return;
      fm.th+=Math.PI*dt*0.9;
      var c=Math.cos(fm.th),sn=Math.sin(fm.th),top=120+22*(1-c)/2;
      xAt('fmPis','y',top.toFixed(1));
      var px=250+11*sn,py=262-11*c;
      xAt('fmRod','y1',(top+30).toFixed(1));xAt('fmRod','x2',px.toFixed(1));xAt('fmRod','y2',py.toFixed(1));
      xAt('fmPin','cx',px.toFixed(1));xAt('fmPin','cy',py.toFixed(1));
    });
    xSeg('fmS',function(b){fm.s=+b.dataset.s;draw()});
    draw();
  });

  /* --- Séance 6 : ABS --- */
  var ab={mode:'auto',ph:'N',p:0.3,w:1,hold:0,buf:[],acc:0,last:''};
  xSafe('abs',function(){
    if(!$('ab'))return;
    $('abPump').classList.add('x-spin');
    var NAMES={N:'freinage normal',M:'maintien',R:'relâchement',U:'remontée'};
    var TXT={
      N:'Freinage normal : la pression monte jusqu’à ce que le calculateur voie la roue ralentir plus vite que la voiture.',
      M:'Maintien : la vanne d’admission est fermée, la pression à l’étrier ne bouge plus, même si ton pied appuie plus fort.',
      R:'Relâchement : la vanne d’échappement s’ouvre, du liquide part vers le réservoir tampon, la pression baisse et la roue reprend de la vitesse.',
      U:'Remontée : la pompe renvoie le liquide stocké, la vanne d’admission rouvre, la pression remonte jusqu’au seuil de blocage.'};
    function reset(){ab.ph='N';ab.p=0.3;ab.w=1;ab.buf=[]}
    function draw(){
      var ph=ab.ph;
      var v1=(ph==='N'||ph==='U'),v2=(ph==='R'),pump=(ph==='R'||ph==='U');
      var a=$('abV1'),l=$('abL1'),b=$('abV2'),m=$('abL2');
      a.style.fill=v1?'var(--intake)':'var(--power)';b.style.fill=v2?'var(--intake)':'var(--power)';
      if(v1){l.setAttribute('x1',142);l.setAttribute('x2',158);l.setAttribute('y1',135);l.setAttribute('y2',135)}else{l.setAttribute('x1',150);l.setAttribute('x2',150);l.setAttribute('y1',127);l.setAttribute('y2',143)}
      if(v2){m.setAttribute('x1',230);m.setAttribute('x2',230);m.setAttribute('y1',172);m.setAttribute('y2',198)}else{m.setAttribute('x1',222);m.setAttribute('x2',238);m.setAttribute('y1',185);m.setAttribute('y2',185)}
      var on={abF1:ph==='N'||ph==='U',abF2:ph==='N'||ph==='U',abF3:ph==='R',abF4:ph==='R',abF5:pump,abF6:pump};
      for(var k in on)xShow(k,on[k]);
      $('abPump').style.animationPlayState=pump?'running':'paused';
      var h=96*ab.p;xAt('abBar','height',h.toFixed(1));xAt('abBar','y',(282-h).toFixed(1));
      xTx('abR1',NAMES[ph][0].toUpperCase()+NAMES[ph].slice(1));
      xTx('abR2',nf(Math.round(ab.p*100))+' %');
      xTx('abR3',ab.w<0.05?'bloquée':(ab.w<0.8?'ralentit trop':'tourne'));
      var t=(ab.mode==='noabs')?(ab.w<0.1?'Sans ABS : la roue est bloquée. Elle glisse, adhère moins, et la voiture ne répond plus au volant.':'Sans ABS : la pression monte tant que le pied appuie, et la roue ralentit de plus en plus.'):TXT[ph];
      xTx('abTxt',t);
    }
    function chart(){
      var P=[],W=[];for(var i=0;i<ab.buf.length;i++){var x=30+i*2;P.push(x+','+(112-100*ab.buf[i][0]).toFixed(1));W.push(x+','+(112-100*ab.buf[i][1]).toFixed(1))}
      xAt('abPp','points',P.join(' '));xAt('abPw','points',W.join(' '));
    }
    xA.push(function(dt){
      if(!xOn('ab')&&!xOn('abTr'))return;
      dt=Math.min(dt,0.05);
      if(ab.mode==='auto'){
        if(ab.ph==='N'&&ab.w<0.8){ab.ph='M';ab.hold=0.12}
        else if(ab.ph==='M'){ab.hold-=dt;if(ab.hold<=0)ab.ph='R'}
        else if(ab.ph==='R'&&ab.w>0.93)ab.ph='U';
        else if(ab.ph==='U'&&ab.w<0.8){ab.ph='M';ab.hold=0.12}
      }
      var ph=ab.ph;
      if(ph==='N')ab.p=Math.min(1,ab.p+3*dt);else if(ph==='U')ab.p=Math.min(1,ab.p+2.5*dt);else if(ph==='R')ab.p=Math.max(0.1,ab.p-3.5*dt);
      ab.w=xCl(ab.w+1.6*(0.55-ab.p)*dt,0,1);
      ab.acc+=dt;
      if(ab.acc>1/30){ab.acc=0;ab.buf.push([ab.p,ab.w]);if(ab.buf.length>160)ab.buf.shift();chart()}
      draw();
    });
    xSeg('abS',function(b){
      var m=b.dataset.m;
      if(m==='auto'||m==='noabs'){ab.mode=m;reset()}
      else{ab.mode='manual';ab.ph=m;if(ab.p<0.6){ab.p=0.9;ab.w=0.78}}
      draw();
    });
    draw();
  });


  /* --- Séance 7 : pédale et papillon --- */
  var pd={p:0,m:'c'};
  xSafe('pedale',function(){
    if(!$('pd'))return;
    function opening(p,m){return m==='c'?0.04+0.96*p:Math.max(0.04,Math.pow(p,1.5))}
    function draw(){
      var p=pd.p,m=pd.m,o=opening(p,m),al=80*(1-o),air=80*(1-Math.exp(-3.5*o))/(1-Math.exp(-3.5)),th=20*p*Math.PI/180;
      xTr('pdPed','translate(30 210) rotate('+(20*p).toFixed(1)+')');
      xTr('pdPlate','translate(240 70) rotate('+al.toFixed(1)+')');
      xAt('pdPipe','opacity',(0.1+0.6*air/80).toFixed(2));
      var topx=30+30*Math.cos(th)+48*Math.sin(th),topy=210+30*Math.sin(th)-48*Math.cos(th);
      var ar=al*Math.PI/180,dx=240-14*Math.cos(ar),dy=132-14*Math.sin(ar);
      xAt('pdDot','cx',dx.toFixed(1));xAt('pdDot','cy',dy.toFixed(1));
      xAt('pdCable','d','M'+topx.toFixed(1)+','+topy.toFixed(1)+' L'+dx.toFixed(1)+','+dy.toFixed(1));
      var c=m==='c';
      xShow('pdCable',c);xShow('pdMotC',c);xShow('pdMotE',!c);xShow('pdWire',!c);xShow('pdEcu',!c);xShow('pdSens',!c);
      xTx('pdLegend',c?'câble':'fils électriques');
      xTx('pdOu',Math.round(p*100)+' %');
      xTx('pdR1',Math.round(p*100)+' %');xTx('pdR2',Math.round(o*100)+' %');xTx('pdR3',nf(Math.round(air))+' g/s');
      var t;
      if(c)t='Câble : le papillon suit la pédale presque millimètre par millimètre. Pied levé, il reste très légèrement entrouvert pour que le moteur continue de tourner.';
      else if(p<0.15)t='Électronique : le capteur de pédale envoie une tension, le calculateur la lit et décide de l’ouverture. Ici, il garde le papillon plus fermé que ce que demande la pédale : l’accélération est plus douce à faible vitesse.';
      else t='Électronique : le calculateur ouvre le papillon d’après la pédale, mais selon sa propre courbe, et peut la corriger si les roues patinent ou si le régulateur de vitesse est actif.';
      if(p>0.55)t+=' Remarque : le débit d’air ne monte presque plus, alors que la pédale continue de s’enfoncer.';
      xTx('pdTxt',t);
    }
    xIn('pdSl',function(){pd.p=+$('pdSl').value/100;draw()});
    xSeg('pdM',function(b){pd.m=b.dataset.m;draw()});
    draw();
  });

  /* --- Séance 7 : essence --- */
  xSafe('essence',function(){
    if(!$('fu'))return;
    var T=['Injection indirecte : l’injecteur arrose le conduit d’admission, juste devant la soupape. L’essence a le temps de se mélanger à l’air avant d’entrer dans le cylindre. Pression de l’ordre de 3 à 4 bars.','Injection directe : l’injecteur est dans le cylindre, et l’essence est injectée pendant la compression. Il faut une pompe haute pression supplémentaire, entraînée par le moteur : plusieurs dizaines à plusieurs centaines de bars. En échange, on contrôle mieux la combustion et la consommation.'];
    function draw(d){
      xShow('fuI0',d===0);xShow('fuI1',d===1);
      xTx('fuBar',d===0?'pression d’environ 3 à 4 bar':'pression : de 50 à plusieurs centaines de bar');
      xTx('fuTxt',T[d]);
    }
    xSeg('fuS',function(b){draw(+b.dataset.d)});
    draw(0);
  });

  /* --- Séance 7 : durée d’injection --- */
  var ij={c:0};
  xSafe('injecteur',function(){
    if(!$('ij'))return;
    function draw(){
      var air=+$('ijSl').value,f0=air/14.7,f=f0*(1+ij.c),ms=f/2.5;
      xAt('ijA','width',(340*air/600).toFixed(1));
      xAt('ijF','width',Math.max(3,340*f/600).toFixed(1));
      xAt('ijP','width',(340*Math.min(ms,20)/20).toFixed(1));
      xTx('ijOu',air+' mg');xTx('ijAv',air+' mg');xTx('ijFv',nf(f,1)+' mg');xTx('ijPv',nf(ms,1)+' ms');
      xTx('ijR1',nf(f,1)+' mg');xTx('ijR2',nf(ms,1)+' ms');
      xTx('ijR3',ij.c>0?'+ 8 %':(ij.c<0?'− 8 %':'aucune'));
      var t='Calcul : '+air+' ÷ 14,7 = '+nf(f0,1)+' mg d’essence';
      if(ij.c>0)t+=', plus 8 % parce que la sonde dit que le mélange est trop pauvre, soit '+nf(f,1)+' mg';
      else if(ij.c<0)t+=', moins 8 % parce que la sonde dit que le mélange est trop riche, soit '+nf(f,1)+' mg';
      t+='. Puis '+nf(f,1)+' ÷ 2,5 = '+nf(ms,1)+' ms d’ouverture de l’injecteur.';
      xTx('ijTxt',t);
    }
    xIn('ijSl',draw);
    xSeg('ijL',function(b){ij.c=+b.dataset.c;draw()});
    draw();
  });

  /* --- Séance 7 : convertisseur analogique-numérique --- */
  xSafe('adc',function(){
    if(!$('adSl'))return;
    var box=$('adBits'),h='',i;
    for(i=9;i>=0;i--)h+='<span><b>0</b><small>'+Math.pow(2,i)+'</small></span>';
    box.innerHTML=h;
    var cells=box.querySelectorAll('b');
    function draw(){
      var v=+$('adSl').value,n=Math.min(1023,Math.floor(v/5*1024)),bin=('0000000000'+n.toString(2)).slice(-10),k,pct=xCl((v-0.5)/4,0,1)*100;
      for(k=0;k<10;k++){cells[k].textContent=bin.charAt(k);cells[k].className=bin.charAt(k)==='1'?'on':''}
      xTx('adOu',nf(v,2)+' V');xTx('adR1',nf(n));xTx('adR2',bin);
      var bad=v<0.25||v>4.75;
      xTx('adR3',bad?'défaut':Math.round(pct)+' %');
      xTx('adTxt',bad?'Tension hors de la plage normale du capteur (0,5 V à 4,5 V). Le calculateur ne peut pas la prendre pour une position de pédale : il conclut à un fil coupé, un court-circuit ou un capteur en panne, enregistre un défaut et passe en mode dégradé.':'Calcul : '+nf(v,2)+' ÷ 5 × 1 024 ≈ '+nf(n)+'. Le capteur est prévu pour aller de 0,5 V (pédale relevée) à 4,5 V (pédale à fond) : le calculateur en déduit '+Math.round(pct)+' % d’enfoncement. Chaque pas vaut environ 4,9 mV.');
    }
    xIn('adSl',draw);draw();
  });

  /* --- Séance 7 : cartographie --- */
  xSafe('carto',function(){
    if(!$('mpTab'))return;
    var R=[1000,2000,3000,4000,5000],L=[20,40,60,80,100];
    function val(r,l){return Math.round(6+5*Math.sqrt(r/1000)+0.18*(100-l))}
    var h='<tr><th></th>',i,j;
    for(i=0;i<5;i++)h+='<th>'+nf(R[i])+'</th>';
    h+='</tr>';
    for(j=0;j<5;j++){h+='<tr><th>'+L[j]+' %</th>';for(i=0;i<5;i++)h+='<td id="mpC'+i+j+'">'+val(R[i],L[j])+'°</td>';h+='</tr>'}
    $('mpTab').innerHTML=h;
    var last=null;
    function draw(){
      var r=+$('mpR').value,l=+$('mpL').value;
      var i0=Math.min(3,Math.floor((r-1000)/1000)),fr=(r-1000-1000*i0)/1000,j0=Math.min(3,Math.floor((l-20)/20)),fl=(l-20-20*j0)/20;
      var A=val(R[i0],L[j0]),B=val(R[i0+1],L[j0]),C=val(R[i0],L[j0+1]),D=val(R[i0+1],L[j0+1]);
      var v=(1-fr)*(1-fl)*A+fr*(1-fl)*B+(1-fr)*fl*C+fr*fl*D;
      var key=i0+'-'+j0;
      if(key!==last){
        for(var a=0;a<5;a++)for(var b=0;b<5;b++){var e=$('mpC'+a+b);if(e)e.className=(a===i0||a===i0+1)&&(b===j0||b===j0+1)?'h':''}
        last=key;
      }
      xTx('mpRo',nf(r)+' tr/min');xTx('mpLo',l+' %');
      xTx('mpR1',nf(v,1)+'°');
      xTx('mpR2',nf(R[i0])+' et '+nf(R[i0+1]));xTx('mpR3',L[j0]+' et '+L[j0+1]+' %');
      xTx('mpTxt','Le point est à '+Math.round(fr*100)+' % du chemin entre les deux colonnes, et à '+Math.round(fl*100)+' % entre les deux lignes. Les quatre cases colorées sont mélangées avec ces proportions : le résultat est '+nf(v,1)+'°.');
    }
    xIn('mpR',draw);xIn('mpL',draw);draw();
  });

  /* --- Séance 7 : PWM --- */
  xSafe('pwm',function(){
    if(!$('pw'))return;
    function draw(){
      var d=+$('pwSl').value/100,P=320/3,pts=[],k,x0;
      if(d<=0)pts=['30,140','350,140'];
      else if(d>=1)pts=['30,40','350,40'];
      else for(k=0;k<3;k++){x0=30+k*P;pts.push(x0.toFixed(1)+',140',x0.toFixed(1)+',40',(x0+d*P).toFixed(1)+',40',(x0+d*P).toFixed(1)+',140',(x0+P).toFixed(1)+',140')}
      xAt('pwWave','points',pts.join(' '));
      var y=140-100*d;xAt('pwAvg','y1',y.toFixed(1));xAt('pwAvg','y2',y.toFixed(1));
      xTx('pwOu',Math.round(d*100)+' %');xTx('pwR1',Math.round(d*100)+' %');xTx('pwR2',nf(d*12,1)+' V');xTx('pwR3',Math.round(d*100)+' % du max');
      xTx('pwAvT','moyenne : '+nf(d*12,1)+' V');
    }
    xIn('pwSl',draw);draw();
  });

  /* --- Séance 7 : bus CAN --- */
  xSafe('can',function(){
    if(!$('cn'))return;
    var t=0;
    xA.push(function(dt){
      if(RM||!xOn('cn'))return;
      t+=Math.min(dt,0.05);
      var n=['cnM1','cnM2','cnM3'],o=[0,110,220],i;
      for(i=0;i<3;i++)xAt(n[i],'x',(20+((t*55+o[i])%306)).toFixed(1));
    });
  });

  /* --- Séance 8 : direction --- */
  var st={a:1};
  xSafe('direction',function(){
    if(!$('st'))return;
    xTeeth('stPinT',12,10);
    var P=[70,200],A=[0,-44],T=70,YR=170;
    function tipL(th){var t=th*Math.PI/180;return [P[0]+A[0]*Math.cos(t)-A[1]*Math.sin(t),P[1]+A[0]*Math.sin(t)+A[1]*Math.cos(t)]}
    function rkL(th){var tp=tipL(th),d=T*T-(tp[1]-YR)*(tp[1]-YR);return tp[0]+Math.sqrt(Math.max(0,d))}
    var X0=rkL(0),SMAX=rkL(35)-X0;
    function solve(s){var lo=-60,hi=60,i,m;for(i=0;i<50;i++){m=(lo+hi)/2;if(rkL(m)-X0<s)lo=m;else hi=m}return (lo+hi)/2}
    function draw(){
      var vol=+$('stSl').value,v=+$('stVs').value,s=vol/500*SMAX,thL=solve(s),thR=-solve(-s);
      xTr('stVol','translate(180 50) rotate('+vol+')');
      xTr('stPin','translate(180 151) rotate('+vol+')');
      xTr('stRack','translate('+s.toFixed(2)+' 0)');
      xTr('stWL','translate(70 200) rotate('+thL.toFixed(2)+')');
      xTr('stWR','translate(290 200) rotate('+thR.toFixed(2)+')');
      var tl=tipL(thL),tm=tipL(-thR),tr=[360-tm[0],tm[1]];
      xAt('stTL','x1',(X0+s).toFixed(1));xAt('stTL','x2',tl[0].toFixed(1));xAt('stTL','y2',tl[1].toFixed(1));
      xAt('stTR','x1',(360-X0+s).toFixed(1));xAt('stTR','x2',tr[0].toFixed(1));xAt('stTR','y2',tr[1].toFixed(1));
      var mm=Math.abs(s)*70/SMAX;
      var fr=300+3500*Math.exp(-v/15),share=st.a===0?0:(st.a===1?0.75:0.85-0.30*v/120),eff=fr*0.008/0.18*(1-share);
      xTx('stOu',vol+'°');xTx('stVo',v+' km/h');
      xTx('stR1',Math.abs(vol)<3?'au centre':nf(Math.round(mm))+' mm '+(vol>0?'à droite':'à gauche'));
      xTx('stR2',Math.abs(vol)<3?'0° / 0°':nf(Math.abs(thL),0)+'° / '+nf(Math.abs(thR),0)+'°');
      xTx('stR3',Math.abs(vol)<3?'—':nf(Math.round(eff))+' N');
      var t;
      if(Math.abs(vol)<3)t='Volant au centre : les roues vont tout droit. Tourne le volant pour voir la crémaillère coulisser et les deux roues braquer.';
      else{
        t=nf(Math.abs(vol))+'° au volant donnent '+nf(Math.round(mm))+' mm de course de crémaillère et à peu près '+nf(Math.abs(thL),0)+'° ou '+nf(Math.abs(thR),0)+'° aux roues, soit un rapport de '+nf(Math.abs(vol)/((Math.abs(thL)+Math.abs(thR))/2),0)+' pour 1.';
        t+=' L’effort pour braquer à la jante du volant est de l’ordre de '+nf(Math.round(eff))+' N ('+nf(eff/9.81,1)+' kg environ)';
        t+=st.a===0?', sans aucune aide.':(st.a===1?', avec l’assistance hydraulique.':', avec l’assistance électrique.');
        if(v===0&&st.a===0)t+=' Voiture à l’arrêt et sans assistance : c’est la situation la plus dure.';
        if(st.a===2&&v>60)t+=' L’assistance électrique diminue avec la vitesse : la direction se raffermit.';
      }
      xTx('stTxt',t);
    }
    xIn('stSl',draw);xIn('stVs',draw);
    xSeg('stA',function(b){st.a=+b.dataset.a;draw()});
    draw();
  });

  /* --- Séance 8 : suspension --- */
  var su={y:0,v:0,t:0,tt:10,z:0.3,hist:[],started:false};
  xSafe('suspension',function(){
    if(!$('su'))return;
    var W=2*Math.PI*1.3,K=350*W*W;
    function road(t){var xs=380-200*t,dx=110-xs;if(dx>0&&dx<60){var s=Math.sin(Math.PI*dx/60);return 0.05*s*s}return 0}
    function roadv(t){var h=1e-4;return (road(t+h)-road(t-h))/(2*h)}
    function trigger(){su.tt=0}
    function texts(){
      var z=su.z,c=2*z*W*350,n=Math.log(10)/(2*Math.PI*z/Math.sqrt(1-z*z));
      xTx('suR1',nf(Math.round(c/10)*10)+' N·s/m');xTx('suR2',nf(z,2));
      xTx('suR3',n>15?'plus de 15':'environ '+Math.round(n));
      xTx('suTxt',z<0.05?'Sans amortisseur, rien ne dissipe l’énergie : la caisse continue de monter et descendre bien après la bosse. Les roues perdent contact avec le sol à chaque rebond.':(z>0.2?'Amortisseur neuf : la caisse dépasse un peu, revient, et se stabilise après un rebond environ. L’énergie du rebond est dissipée en chaleur dans l’huile.':'Amortisseur fatigué : il freine trop peu. La caisse rebondit trois ou quatre fois, la voiture flotte et la tenue de route devient floue.'));
    }
    function draw(tn){
      var yb=70-su.y*360,w=road(su.tt),cy=190-w*360,top=cy-20,bot=yb+36,pts=[],i;
      xAt('suBody','y',yb.toFixed(1));
      for(i=0;i<=10;i++)pts.push((i===0||i===10?110:110+(i%2?-12:12))+','+(bot+(top-bot)*i/10).toFixed(1));
      xAt('suSpr','points',pts.join(' '));
      xAt('suCyl','y',(top-34).toFixed(1));
      xAt('suRod','y1',bot.toFixed(1));xAt('suRod','y2',(top-22).toFixed(1));
      xAt('suWh','cy',cy.toFixed(1));
      var xs=380-200*su.tt,bp=[xs.toFixed(1)+',210'];
      for(i=0;i<=12;i++){var s=Math.sin(Math.PI*i/12);bp.push((xs+60*i/12).toFixed(1)+','+(210-18*s*s).toFixed(1))}
      bp.push((xs+60).toFixed(1)+',210');
      xAt('suBump','points',bp.join(' '));
      var a=[],b=[],h=su.hist;
      for(i=0;i<h.length;i++){var x=20+330*((h[i][0]-(tn-5))/5);if(x<20)continue;a.push(x.toFixed(1)+','+(70-h[i][1]*600).toFixed(1));b.push(x.toFixed(1)+','+(70-h[i][2]*600).toFixed(1))}
      xAt('suPc','points',a.join(' '));xAt('suPr','points',b.join(' '));
    }
    xA.push(function(dt){
      if(!xOn('su'))return;
      if(!su.started){su.started=true;if(!RM)su.tt=0}
      var sd=Math.min(dt,0.05)*0.5,n=Math.max(1,Math.ceil(sd/(1/240))),hh=sd/n,i,w,wv,a;
      for(i=0;i<n;i++){
        w=road(su.tt);wv=roadv(su.tt);
        a=-W*W*(su.y-w)-2*su.z*W*(su.v-wv);
        su.v+=a*hh;su.y+=su.v*hh;su.tt+=hh;su.t+=hh;
      }
      su.hist.push([su.t,su.y,road(su.tt)]);
      while(su.hist.length&&su.hist[0][0]<su.t-5.2)su.hist.shift();
      draw(su.t);
    });
    xSeg('suD',function(b){su.z=+b.dataset.z;texts();trigger()});
    xClk('suGo',trigger);
    texts();draw(0);
  });

  /* --- Séance 8 : barre antiroulis --- */
  xSafe('antiroulis',function(){
    if(!$('ar'))return;
    function draw(){
      var t=+$('arSl').value/100,f=-8*t*Math.PI/180,c=Math.cos(f),s=Math.sin(f);
      function bp(x,y){return [180+x*c-y*s,190+x*s+y*c]}
      var aL=bp(-100,-20),aR=bp(100,-20),bL=bp(-85,-8),bR=bp(85,-8);
      xTr('arBody','translate(180 190) rotate('+(-8*t).toFixed(2)+')');
      xAt('arSL','x1',70);xAt('arSL','y1',188);xAt('arSL','x2',aL[0].toFixed(1));xAt('arSL','y2',aL[1].toFixed(1));
      xAt('arSR','x1',290);xAt('arSR','y1',188);xAt('arSR','x2',aR[0].toFixed(1));xAt('arSR','y2',aR[1].toFixed(1));
      xAt('arBar','d','M70,196 L'+bL[0].toFixed(1)+','+bL[1].toFixed(1)+' L'+bR[0].toFixed(1)+','+bR[1].toFixed(1)+' L290,196');
      var e=$('arBar');e.style.stroke=xMix(100*t);e.style.strokeWidth=(5+3*t).toFixed(1);
      xTx('arOu',Math.round(t*100)+' %');
      xTx('arR1',nf(4*t,1)+'°');xTx('arR2','− '+nf(Math.round(52*t))+' mm');
      xTx('arR3',t<0.05?'au repos':(t<0.5?'un peu tordue':'très tordue'));
    }
    xIn('arSl',draw);draw();
  });

  /* --- Séance 9 : catalyseur --- */
  var ct={anim:false,t:0};
  xSafe('catalyseur',function(){
    if(!$('ct'))return;
    function eff(T){return 0.99/(1+Math.exp(-(T-270)/28))}
    function X(T){return 40+(T-100)/800*304}
    function Y(e){return 160-e*140}
    var pts=[],T;
    for(T=100;T<=900;T+=10)pts.push(X(T).toFixed(1)+','+Y(eff(T)).toFixed(1));
    xAt('ctCurve','points',pts.join(' '));
    function draw(){
      var T=+$('ctSl').value,e=eff(T);
      xAt('ctLine','x1',X(T).toFixed(1));xAt('ctLine','x2',X(T).toFixed(1));
      xAt('ctDot','cx',X(T).toFixed(1));xAt('ctDot','cy',Y(e).toFixed(1));
      xTx('ctOu',nf(Math.round(T))+' °C');xTx('ctR1',nf(Math.round(T))+' °C');
      xTx('ctR2',Math.round(e*100)+' %');xTx('ctR3',Math.round((1-e)*100)+' %');
      var t;
      if(T>=800)t='Très chaud : le catalyseur traite presque tout, mais à cette température il vieillit vite. Les ratés d’allumage ou un mélange trop riche peuvent l’emmener ici.';
      else if(e<0.1)t='Catalyseur froid : il est quasiment inactif. Presque tous les polluants passent tels quels. C’est la situation des premières dizaines de secondes après le démarrage à froid.';
      else if(e<0.9)t='Le catalyseur est en train de s’amorcer : il traite une partie des polluants, et de plus en plus à mesure que la température monte. À environ 270 °C, la moitié est traitée.';
      else t='Catalyseur à température de fonctionnement : plus de 90 % des polluants sont traités.';
      xTx('ctTxt',t);
    }
    xIn('ctSl',function(){ct.anim=false;draw()});
    xClk('ctGo',function(){ct.anim=true;ct.t=0;$('ctSl').value=100;draw()});
    xA.push(function(dt){
      if(!ct.anim||!xOn('ct'))return;
      ct.t+=Math.min(dt,0.05);
      var T=450-350*Math.exp(-ct.t/10);
      $('ctSl').value=Math.round(T);
      if(ct.t>40)ct.anim=false;
      draw();
    });
    draw();
  });

  /* --- Séance 9 : fenêtre lambda --- */
  xSafe('lambda',function(){
    if(!$('lw'))return;
    function nox(a){return 0.97/(1+Math.exp(-(14.85-a)/0.08))}
    function co(a){return 0.98/(1+Math.exp(-(a-14.55)/0.08))}
    function hc(a){return 0.95/(1+Math.exp(-(a-14.56)/0.08))}
    function X(a){return 40+(a-13.5)/2*304}
    function Y(e){return 160-e*140}
    var p=[[],[],[]],a,lo=null,hi=null;
    for(a=13.5;a<=15.5001;a+=0.02){
      p[0].push(X(a).toFixed(1)+','+Y(nox(a)).toFixed(1));p[1].push(X(a).toFixed(1)+','+Y(co(a)).toFixed(1));p[2].push(X(a).toFixed(1)+','+Y(hc(a)).toFixed(1));
      if(Math.min(nox(a),co(a),hc(a))>=0.8){if(lo===null)lo=a;hi=a}
    }
    xAt('lwN','points',p[0].join(' '));xAt('lwC','points',p[1].join(' '));xAt('lwH','points',p[2].join(' '));
    if(lo!==null){xAt('lwWin','x',X(lo).toFixed(1));xAt('lwWin','width',Math.max(3,X(hi)-X(lo)).toFixed(1))}
    function draw(){
      var a=+$('lwSl').value,n=nox(a),c=co(a),h=hc(a);
      xAt('lwL','x1',X(a).toFixed(1));xAt('lwL','x2',X(a).toFixed(1));
      xTx('lwOu',nf(a,2));xTx('lwR1',Math.round(n*100)+' %');xTx('lwR2',Math.round(c*100)+' %');xTx('lwR3',Math.round(h*100)+' %');
      var t;
      if(Math.min(n,c,h)>=0.8)t='Dans la fenêtre : les trois polluants sont bien traités. C’est la zone que la sonde lambda et le calculateur cherchent à tenir en permanence.';
      else if(a<14.6)t='Mélange riche : il manque d’oxygène. Le CO et les hydrocarbures ne sont plus bien oxydés, alors que les NOx sont bien réduits. La voiture consomme aussi plus.';
      else t='Mélange pauvre : il y a trop d’oxygène. Les NOx ne sont plus bien réduits, alors que le CO et les HC sont bien traités. Le moteur consomme moins, mais pollue en NOx.';
      xTx('lwTxt',t);
    }
    xIn('lwSl',draw);draw();
  });

  /* --- Séance 9 : filtre à particules --- */
  var fp={regen:false};
  xSafe('fap',function(){
    if(!$('fp'))return;
    var g=$('fpSoot'),N=60,i,h='',rows=[58,106,130],s=7;
    function rnd(){s=(s*9301+49297)%233280;return s/233280}
    for(i=0;i<N;i++){
      var u=Math.pow(rnd(),0.6),x=96+u*166,y=rows[i%3]+(rnd()-0.5)*3;
      h+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(1.8+rnd()*1.2).toFixed(1)+'" opacity="0"/>';
    }
    g.innerHTML=h;
    var dots=g.querySelectorAll('circle');
    function draw(){
      var v=+$('fpSl').value,n=Math.round(N*v/100),k;
      for(k=0;k<N;k++)dots[k].setAttribute('opacity',k<n?'0.9':'0');
      xTx('fpOu',Math.round(v)+' %');xTx('fpR1',Math.round(v)+' %');
      xTx('fpR2','× '+nf(1+3.5*Math.pow(v/100,2),1));
      xTx('fpR3',fp.regen?'régénération':(v>85?'saturé':(v>60?'se remplit':'normal')));
      var t;
      if(fp.regen)t='Régénération : la température des gaz est relevée vers 600 °C, la suie brûle et part en CO₂. La résistance au passage retombe.';
      else if(v>85)t='Filtre presque plein : la contre-pression est forte, le moteur perd en puissance et le calculateur déclenche une régénération. Si les conditions ne le permettent pas, un voyant s’allume.';
      else if(v>60)t='Le filtre se remplit. Le calculateur surveille la différence de pression avant et après, et lancera bientôt une régénération.';
      else t='Le filtre est peu chargé : les gaz traversent facilement les parois, et la suie reste accrochée sur la face d’entrée.';
      xTx('fpTxt',t);
    }
    xIn('fpSl',function(){fp.regen=false;draw()});
    xClk('fpGo',function(){fp.regen=true;draw()});
    xA.push(function(dt){
      if(!fp.regen||!xOn('fp'))return;
      var sl=$('fpSl'),v=+sl.value-Math.min(dt,0.05)*16;
      if(v<=0){v=0;fp.regen=false}
      sl.value=v;draw();
    });
    draw();
  });

  /* --- Séance 9 : circuit électrique --- */
  var bt={s:0,c:0};
  xSafe('electricite',function(){
    if(!$('bt'))return;
    function flow(id,I,rev){
      var e=$(id);if(!e)return;
      if(I<0.5){e.style.opacity='0';return}
      e.style.opacity='1';e.style.strokeWidth=(1.5+5*Math.sqrt(Math.min(I,260)/250)).toFixed(1);
      e.style.animationDirection=rev?'reverse':'normal';
    }
    function draw(){
      var s=bt.s,extra=bt.c?60:0,V=12.6,Ib=0,alt=0,st=0,ld=0,rpm=0,P=0,t='';
      if(s===1){st=250;V=10;Ib=-250;ld=0;rpm=230;P=V*st/1000}
      else if(s>=2){
        var cap=s===2?45:90;rpm=s===2?800:3000;ld=20+extra;alt=Math.min(cap,ld+15);Ib=alt-ld;V=Ib>=0?14.2:12.6-0.012*Math.abs(Ib);P=V*alt/1000;
      }
      flow('btF1',Math.abs(Ib),Ib>0);flow('btF2',st,false);flow('btF3',alt,false);flow('btF4',ld,false);
      var sp=$('btSp');if(sp)sp.style.animationPlayState=(s>=2&&!RM)?'running':'paused';
      xTx('btV',nf(V,1)+' V');
      xTx('btSt',st?nf(st)+' A':'à l’arrêt');xTx('btAl',alt?nf(Math.round(alt))+' A':'arrêté');xTx('btLd',ld?nf(Math.round(ld))+' A':'éteints');
      xTx('btA1',Math.abs(Ib)>0.5?nf(Math.round(Math.abs(Ib)))+' A':'');xTx('btA3',alt>0.5?nf(Math.round(alt))+' A':'');
      xTx('btR1',nf(V,1)+' V');
      xTx('btR2',Ib<-0.5?'se décharge de '+nf(Math.round(-Ib))+' A':(Ib>0.5?'se charge à '+nf(Math.round(Ib))+' A':'au repos'));
      xTx('btR3',P>0?nf(P,1)+' kW':'0');
      if(s===0)t='Contact coupé : rien ne circule. La batterie est à sa tension de repos, environ 12,6 V.';
      else if(s===1)t='Démarrage : le démarreur tire environ 250 A, la tension de la batterie s’écroule vers 10 V. P = 10 × 250 = 2 500 W, soit 2,5 kW ou 3,4 ch. Le moteur tourne vers 230 tr/min, lancé par le démarreur à travers la couronne de volant.';
      else{
        t=(s===2?'Ralenti (800 tr/min) : l’alternateur tourne vers 2 000 tr/min et ne peut fournir qu’environ 45 A. ':'À 3 000 tr/min : l’alternateur peut fournir jusqu’à 90 A. ')+'Les consommateurs demandent '+nf(ld)+' A et l’alternateur en envoie '+nf(Math.round(alt))+' A.';
        if(Ib<-0.5)t+=' Il n’y a pas assez de courant : la batterie fournit le reste, et se décharge.';
        else t+=' La différence, '+nf(Math.round(Ib))+' A, recharge la batterie. La tension monte à 14,2 V pour pouvoir la pousser dedans.';
      }
      xTx('btTxt',t);
    }
    xSeg('btS',function(b){bt.s=+b.dataset.s;draw()});
    xSeg('btC',function(b){bt.c=+b.dataset.c;draw()});
    draw();
  });

  /* --- Séance 9 : alternateur triphasé --- */
  xSafe('alternateur',function(){
    if(!$('al'))return;
    var ph=0;
    function draw(){
      var A=40,n=120,P=[[],[],[]],D=[],i,x,th,u,v;
      for(i=0;i<=n;i++){
        x=10+340*i/n;th=ph+i/n*4*Math.PI;
        u=[Math.sin(th),Math.sin(th-2*Math.PI/3),Math.sin(th+2*Math.PI/3)];
        for(v=0;v<3;v++)P[v].push(x.toFixed(1)+','+(66-A*u[v]).toFixed(1));
        var e=Math.max(Math.abs(u[0]-u[1]),Math.abs(u[1]-u[2]),Math.abs(u[2]-u[0]));
        D.push(x.toFixed(1)+','+(220-A*e).toFixed(1));
      }
      xAt('alP1','points',P[0].join(' '));xAt('alP2','points',P[1].join(' '));xAt('alP3','points',P[2].join(' '));xAt('alD','points',D.join(' '));
    }
    xA.push(function(dt){
      if(RM||!xOn('al'))return;
      ph+=Math.min(dt,0.05)*2.2;draw();
    });
    draw();
  });
  /* ---------- Boucle d'animation ---------- */
  var last=0;
  function frame(ts){
    var dt=Math.min(0.05,(ts-last)/1000);last=ts;
    if(playing){ang=(ang+SPEED*dt)%720;drawEngine()}
    xTick(dt);
    xTick2(dt);
    if(!RM){
      fwA=(fwA+Math.min(300,Math.max(20,fwN/3000*150))*dt)%360;
      $('fwRot').setAttribute('transform','translate(180 100) rotate('+fwA.toFixed(1)+')');
    }
    requestAnimationFrame(frame);
  }
  drawEngine();calc();
  requestAnimationFrame(function(ts){last=ts;requestAnimationFrame(frame)});
})();
