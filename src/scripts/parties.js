/* Page Échecs : parties à apprendre (jouer de mémoire, regarder et comprendre, questions).
   Pour ajouter une partie : ajouter un objet à GAMES plus bas (coups en notation internationale,
   un commentaire par demi-coup, des questions). Le menu et le sommaire se mettent à jour tout seuls. */
(function () {
  'use strict';
  var FILES = 'abcdefgh';
  function sqName(i) { return FILES[i & 7] + ((i >> 3) + 1); }

  /* ================= RÈGLES : le minimum pour rejouer et vérifier une partie ================= */
  function start() {
    var b = [], back = 'RNBQKBNR', i;
    for (i = 0; i < 64; i++) b.push(null);
    for (i = 0; i < 8; i++) {
      b[i] = { c: 'w', t: back[i] }; b[8 + i] = { c: 'w', t: 'P' };
      b[48 + i] = { c: 'b', t: 'P' }; b[56 + i] = { c: 'b', t: back[i] };
    }
    return { b: b, turn: 'w', cas: { wK: 1, wQ: 1, bK: 1, bQ: 1 }, ep: -1 };
  }
  function clone(s) { return { b: s.b.slice(), turn: s.turn, cas: { wK: s.cas.wK, wQ: s.cas.wQ, bK: s.cas.bK, bQ: s.cas.bQ }, ep: s.ep }; }
  var KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  var DIRS = { B: [[1, 1], [1, -1], [-1, 1], [-1, -1]], R: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
  DIRS.Q = DIRS.B.concat(DIRS.R);

  function attacked(s, i, by) {
    var f = i & 7, r = i >> 3, b = s.b, p, k, d, x, y;
    var pr = by === 'w' ? r - 1 : r + 1;
    if (pr >= 0 && pr < 8) for (d = -1; d <= 1; d += 2) { x = f + d; if (x >= 0 && x < 8) { p = b[pr * 8 + x]; if (p && p.c === by && p.t === 'P') return true; } }
    for (k = 0; k < 8; k++) { x = f + KN[k][0]; y = r + KN[k][1]; if (x >= 0 && x < 8 && y >= 0 && y < 8) { p = b[y * 8 + x]; if (p && p.c === by && p.t === 'N') return true; } }
    for (x = -1; x <= 1; x++) for (y = -1; y <= 1; y++) {
      if (!x && !y) continue;
      var kf = f + x, kr = r + y;
      if (kf >= 0 && kf < 8 && kr >= 0 && kr < 8) { p = b[kr * 8 + kf]; if (p && p.c === by && p.t === 'K') return true; }
    }
    for (k = 0; k < 8; k++) {
      var dx = DIRS.Q[k][0], dy = DIRS.Q[k][1], diag = k < 4;
      x = f + dx; y = r + dy;
      while (x >= 0 && x < 8 && y >= 0 && y < 8) {
        p = b[y * 8 + x];
        if (p) { if (p.c === by && (p.t === 'Q' || (diag ? p.t === 'B' : p.t === 'R'))) return true; break; }
        x += dx; y += dy;
      }
    }
    return false;
  }
  function findKing(s, c) { for (var i = 0; i < 64; i++) if (s.b[i] && s.b[i].c === c && s.b[i].t === 'K') return i; return -1; }
  function opp(c) { return c === 'w' ? 'b' : 'w'; }
  function inCheck(s) { return attacked(s, findKing(s, s.turn), opp(s.turn)); }

  function pseudo(s, i) {
    var p = s.b[i], out = [], f = i & 7, r = i >> 3, b = s.b, c = p.c, k, x, y, t;
    function add(to, extra) { var m = { from: i, to: to }; if (extra) for (var q in extra) m[q] = extra[q]; out.push(m); }
    if (p.t === 'P') {
      var dir = c === 'w' ? 1 : -1, st = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0, nr = r + dir;
      if (nr >= 0 && nr < 8) {
        if (!b[nr * 8 + f]) {
          add(nr * 8 + f, nr === last ? { promo: 'Q' } : null);
          if (r === st && !b[(r + 2 * dir) * 8 + f]) add((r + 2 * dir) * 8 + f, { dbl: 1 });
        }
        [-1, 1].forEach(function (d) {
          var nf = f + d; if (nf < 0 || nf > 7) return;
          var tg = b[nr * 8 + nf];
          if (tg && tg.c !== c) add(nr * 8 + nf, nr === last ? { promo: 'Q' } : null);
          else if (!tg && s.ep === nr * 8 + nf) add(nr * 8 + nf, { ep: 1 });
        });
      }
    } else if (p.t === 'N') {
      for (k = 0; k < 8; k++) { x = f + KN[k][0]; y = r + KN[k][1]; if (x >= 0 && x < 8 && y >= 0 && y < 8) { t = b[y * 8 + x]; if (!t || t.c !== c) add(y * 8 + x); } }
    } else if (p.t === 'K') {
      var dx, dy;
      for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        x = f + dx; y = r + dy;
        if (x >= 0 && x < 8 && y >= 0 && y < 8) { t = b[y * 8 + x]; if (!t || t.c !== c) add(y * 8 + x); }
      }
      if (i === (c === 'w' ? 4 : 60) && !attacked(s, i, opp(c))) {
        if (s.cas[c + 'K'] && !b[i + 1] && !b[i + 2] && !attacked(s, i + 1, opp(c)) && !attacked(s, i + 2, opp(c))) add(i + 2, { castle: 'K' });
        if (s.cas[c + 'Q'] && !b[i - 1] && !b[i - 2] && !b[i - 3] && !attacked(s, i - 1, opp(c)) && !attacked(s, i - 2, opp(c))) add(i - 2, { castle: 'Q' });
      }
    } else {
      DIRS[p.t].forEach(function (d) {
        var xx = f + d[0], yy = r + d[1];
        while (xx >= 0 && xx < 8 && yy >= 0 && yy < 8) {
          var tt = b[yy * 8 + xx];
          if (!tt) add(yy * 8 + xx); else { if (tt.c !== c) add(yy * 8 + xx); break; }
          xx += d[0]; yy += d[1];
        }
      });
    }
    return out;
  }
  function apply(s, m) {
    var n = clone(s), p = n.b[m.from], c = p.c, o = opp(c), cap = s.b[m.to];
    n.b[m.from] = null;
    if (m.ep) n.b[m.to + (c === 'w' ? -8 : 8)] = null;
    n.b[m.to] = m.promo ? { c: c, t: m.promo } : p;
    if (m.castle === 'K') { n.b[m.to - 1] = n.b[m.to + 1]; n.b[m.to + 1] = null; }
    if (m.castle === 'Q') { n.b[m.to + 1] = n.b[m.to - 2]; n.b[m.to - 2] = null; }
    if (p.t === 'K') { n.cas[c + 'K'] = 0; n.cas[c + 'Q'] = 0; }
    if (p.t === 'R') { if (m.from === (c === 'w' ? 0 : 56)) n.cas[c + 'Q'] = 0; if (m.from === (c === 'w' ? 7 : 63)) n.cas[c + 'K'] = 0; }
    if (cap && cap.t === 'R') { if (m.to === (o === 'w' ? 0 : 56)) n.cas[o + 'Q'] = 0; if (m.to === (o === 'w' ? 7 : 63)) n.cas[o + 'K'] = 0; }
    n.ep = m.dbl ? (m.from + m.to) / 2 : -1;
    n.turn = o;
    return n;
  }
  function legal(s) {
    var out = [];
    for (var i = 0; i < 64; i++) {
      var p = s.b[i]; if (!p || p.c !== s.turn) continue;
      pseudo(s, i).forEach(function (m) {
        var n = apply(s, m);
        if (!attacked(n, findKing(n, s.turn), n.turn)) out.push(m);
      });
    }
    return out;
  }
  function sanOf(s, m, leg) {
    var p = s.b[m.from], str = '';
    if (m.castle) str = m.castle === 'K' ? 'O-O' : 'O-O-O';
    else {
      var cap = s.b[m.to] || m.ep;
      if (p.t === 'P') {
        if (cap) str += FILES[m.from & 7] + 'x';
        str += sqName(m.to);
        if (m.promo) str += '=' + m.promo;
      } else {
        str += p.t;
        var amb = leg.filter(function (o) { return o.from !== m.from && s.b[o.from].t === p.t && o.to === m.to; });
        if (amb.length) {
          var sameF = amb.some(function (o) { return (o.from & 7) === (m.from & 7); });
          var sameR = amb.some(function (o) { return (o.from >> 3) === (m.from >> 3); });
          if (!sameF) str += FILES[m.from & 7]; else if (!sameR) str += String(1 + (m.from >> 3)); else str += sqName(m.from);
        }
        if (cap) str += 'x';
        str += sqName(m.to);
      }
    }
    var n = apply(s, m);
    if (inCheck(n)) str += legal(n).length ? '+' : '#';
    return str;
  }
  function strip(san) { return String(san).replace(/[+#!?]/g, ''); }
  function findSan(s, san) {
    var leg = legal(s), found = null;
    leg.forEach(function (m) { if (!found && strip(sanOf(s, m, leg)) === strip(san)) found = m; });
    return found;
  }
  function findMove(s, from, to) {
    var leg = legal(s);
    for (var k = 0; k < leg.length; k++) if (leg[k].from === from && leg[k].to === to) return leg[k];
    return null;
  }

  /* ================= LES PARTIES ================= */
  /* notes : un commentaire par demi-coup (le 1er = 1.e4). Écrire un coup entre accolades, par exemple {Nxe5},
     pour qu’il s’affiche dans la notation choisie (française ou internationale).
     questions : at = nombre de demi-coups déjà joués ; extra = coups supplémentaires (variante) ;
     type « mcq » (choix, ok = rang de la bonne réponse) ou « move » (trouver le coup, ans = coup attendu). */
  var GAMES = [
    {
      id: 'legal', title: 'Le Mat de Légal', sub: 'Paris, vers 1750 · Défense Philidor · 7 coups',
      intro: 'Le piège le plus connu des échecs : les Blancs laissent prendre leur dame, puis matent avec trois pièces légères. Le nom vient d’une partie attribuée à Légal, jouée à Paris vers 1750. Les détails de l’anecdote sont discutés, mais les coups, eux, ne changent pas.',
      tags: ['Piège de dame', 'Clouage relatif', 'Mat avec pièces légères'],
      moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
      notes: [
        'Les Blancs prennent le centre et ouvrent des lignes pour le fou et la dame.',
        'Les Noirs répondent de la même façon.',
        'Le cavalier se développe et attaque le pion e5.',
        'Le pion d6 défend e5 (c’est la défense Philidor), mais il gêne le fou f8.',
        'Le fou vise f7, la case la plus faible du camp noir tant que le roi n’a pas roqué.',
        'Le fou noir cloue le cavalier f3 contre la dame d1. Ça a l’air fort, et c’est ce qui prépare le piège.',
        'Le deuxième cavalier entre en jeu et surveille d5, la case du futur mat.',
        'Un coup douteux : les Noirs ne voient pas ce qui arrive.',
        'Le cavalier « cloué » prend quand même le pion e5. La dame blanche est sous le feu du fou g4, on dirait une gaffe.',
        'Les Noirs prennent la dame, la pièce la plus précieuse. C’est la faute décisive.',
        'Le fou prend f7 avec échec. Le roi ne peut pas le reprendre : f7 est protégé par le cavalier e5.',
        'Seul coup légal. Le roi ne peut ni reprendre en f7, ni aller en d7 (contrôlée par le cavalier e5).',
        'Mat avec trois pièces légères. Les cases de fuite sont prises par le fou f7 et les deux cavaliers, ou occupées par les pièces noires.'
      ],
      story: 'Les Blancs ont l’air de faire une gaffe : leur cavalier cloué saute et leur dame est offerte. L’adversaire avale l’appât. Le fou fonce alors sur f7, le roi n’a qu’un pas à faire, et le deuxième cavalier arrive en d5 pour fermer la porte.',
      questions: [
        { type: 'mcq', at: 8, q: 'Les Blancs jouent 5.{Nxe5} alors que leur cavalier est cloué devant la dame. Pourquoi n’est-ce pas une gaffe ?',
          opts: ['Si le fou noir prend la dame, {Bxf7+} puis {Nd5#} donnent mat.', 'Le cavalier e5 protège la dame d1.', 'Le fou noir est cloué sur g4 et ne peut pas prendre.'], ok: 0,
          why: 'Après 5...{Bxd1}?? vient 6.{Bxf7+} {Ke7} 7.{Nd5#}. Un clouage devant la dame n’interdit pas à la pièce de bouger : seul un clouage devant le roi l’interdit.' },
        { type: 'move', at: 10, q: 'Les Noirs ont pris la dame. Trouve le coup des Blancs.', ans: 'Bxf7+',
          why: 'Le fou prend f7 avec échec. Le roi ne peut pas reprendre : f7 est protégé par le cavalier e5.' },
        { type: 'mcq', at: 11, q: 'Pourquoi le roi noir ne peut-il pas simplement prendre le fou en f7 ?',
          opts: ['Le fou est protégé par le cavalier e5.', 'Le roi est cloué.', 'Un roi n’a pas le droit de capturer.'], ok: 0,
          why: 'Un roi ne peut jamais prendre une pièce protégée, car il se mettrait en échec. Ici le cavalier e5 protège f7. Le roi n’a plus qu’un coup légal : {Ke7}.' },
        { type: 'move', at: 12, q: 'Mat en 1 coup.', ans: 'Nd5#',
          why: 'Le cavalier d5 donne échec. Le roi e7 n’a plus de case : d6 est occupée par son pion, d7 et f7 sont contrôlées par le cavalier e5, e6 et e8 par le fou f7, f6 par le cavalier d5.' }
      ]
    },
    {
      id: 'reti', title: 'Réti contre Tartakower', sub: 'Vienne, 1910 · Caro-Kann · 11 coups',
      intro: 'Une miniature célèbre, jouée à Vienne en 1910. Elle tient en 11 coups : un sacrifice de dame, puis un échec double, puis le mat. La leçon : avant de prendre une pièce, regarde ce que l’adversaire menace.',
      tags: ['Colonne ouverte', 'Sacrifice de dame', 'Échec double'],
      moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#',
      notes: [
        'Les Blancs prennent le centre.',
        'Défense Caro-Kann : les Noirs préparent d5 avec une structure solide.',
        'Deux pions au centre.',
        'Le pion d5 attaque le pion e4.',
        'Le cavalier défend e4 et se développe.',
        'Les Noirs prennent e4. Le pion d5 a disparu : la colonne d commence à s’ouvrir.',
        'Les Blancs reprennent avec le cavalier et récupèrent le centre.',
        'Les Noirs attaquent le cavalier e4. C’est le coup naturel.',
        'Un coup calme : la dame défend le cavalier e4 et se place sur la colonne d.',
        'Les Noirs veulent casser le centre blanc.',
        'Les Blancs prennent. Plus aucun pion ne reste sur la colonne d : elle est ouverte.',
        'Échec, et la dame va reprendre le pion e5.',
        'Le fou bloque l’échec et se développe.',
        'Les Noirs ont récupéré leur pion. Le cavalier e4 est maintenant attaqué deux fois (dame e5 et cavalier f6) et défendu une fois.',
        'Grand roque : la tour arrive en d1, derrière la dame d3, sur la colonne ouverte. Elle ignore la menace sur e4.',
        'Le piège. Les Noirs gagnent une pièce, en apparence.',
        'Sacrifice de dame ! Le roi noir est obligé de la prendre.',
        'Forcé : aucune autre pièce noire ne peut prendre en d8.',
        'Échec double : le fou g5 (la diagonale est libre depuis que le cavalier a quitté f6) et la tour d1 donnent échec en même temps. Seul le roi peut jouer.',
        'Le roi fuit en c7. Après {Ke8}, {Rd8#} était mat.',
        'Mat. La tour d1 protège d8, donc le roi ne peut pas prendre le fou, et ses propres pièces bloquent sa fuite.'
      ],
      story: 'Tartakower croit gagner un cavalier gratuit. Réti le laisse faire : sa dame se jette dans la gueule du roi, il l’avale, et sans le savoir il vient d’ouvrir la porte. Le fou arrive avec la tour pour un échec double, le roi n’a plus qu’un pas, et le fou s’installe en d8 pour terminer.',
      questions: [
        { type: 'mcq', at: 15, q: 'Le cavalier blanc e4 est attaqué deux fois et défendu une fois. Pourquoi 8...{Nxe4} est-il pourtant une erreur ?',
          opts: ['Après 9.{Qd8+} {Kxd8} 10.{Bg5+} (échec double), les Blancs matent.', 'Le cavalier noir f6 est cloué et ne peut pas bouger.', 'Les Blancs reprennent la pièce sans rien perdre.'], ok: 0,
          why: 'La colonne d est ouverte et la tour d1 est prête. Le sacrifice de dame en d8 force le roi à reprendre, et l’échec double qui suit mène au mat.' },
        { type: 'move', at: 16, q: 'Les Noirs viennent de prendre le cavalier e4. Trouve le coup décisif.', ans: 'Qd8+',
          why: 'Sacrifice de dame. {Kxd8} est forcé : la dame noire e5 ne peut pas prendre en d8, et aucune autre pièce non plus.' },
        { type: 'mcq', at: 19, q: 'Pourquoi 10.{Bg5+} est-il un échec double, et que peuvent faire les Noirs ?',
          opts: ['Le fou g5 et la tour d1 donnent échec ensemble : seul le roi peut jouer.', 'Le fou et la dame donnent échec : les Noirs peuvent prendre le fou.', 'Le fou donne échec deux fois : les Noirs peuvent interposer une pièce.'], ok: 0,
          why: 'Contre un échec double, on ne peut ni capturer ni interposer, car il faudrait parer les deux échecs en un seul coup. Il faut déplacer le roi.' },
        { type: 'move', at: 19, extra: ['Ke8'], q: 'Variante : au lieu de 10...{Kc7}, les Noirs jouent 10...{Ke8}. Trouve le mat.', ans: 'Rd8#',
          why: 'La tour prend d8 avec échec. Le fou g5 contrôle e7, la tour contrôle d7, et le pion f7 et le fou f8 bloquent le roi.' },
        { type: 'move', at: 20, q: 'Le roi est en c7. Mat en 1 coup.', ans: 'Bd8#',
          why: 'Le fou donne échec depuis d8, protégé par la tour d1. Le roi ne peut pas le prendre, et b6, c6, b7, b8, c8 et d7 sont contrôlées ou occupées.' }
      ]
    },
    {
      id: 'opera', title: 'La Partie de l’Opéra', sub: 'Paris, 1858 · Défense Philidor · 17 coups',
      intro: 'Jouée en 1858 à Paris, dans la loge du duc de Brunswick, pendant une représentation d’opéra. Morphy (Blancs) affronte seul deux amateurs, le duc et le comte Isouard, qui décident chaque coup ensemble. On s’en sert pour enseigner le développement rapide et la valeur d’un sacrifice qui mène au mat.',
      tags: ['Développement', 'Clouages', 'Sacrifices pour mater'],
      moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',
      notes: [
        'Les Blancs prennent le centre.',
        'Les Noirs répondent de la même façon.',
        'Le cavalier se développe et attaque e5.',
        'Défense Philidor : solide, mais passive. Elle ignore la case d4.',
        'Les Blancs prennent le centre et attaquent e5.',
        'Le fou cloue le cavalier f3 contre la dame. Ce coup est jugé faible, car il ignore la case d4.',
        'Si 4...{dxe5} (variante), alors 5.{Qxd8+} {Kxd8} 6.{Nxe5} : les Blancs gagnent un pion et le roi noir ne peut plus roquer.',
        'Les Noirs échangent leur fou contre le cavalier f3.',
        'La dame reprend. Morphy garde les dames sur l’échiquier pour exploiter son avance de développement.',
        'Les Noirs reprennent le pion.',
        'Le fou vise f7, que seul le roi défend. Menace : {Qxf7#}.',
        'Le coup naturel pare le mat en bloquant la diagonale. Mais il se heurte à la double menace qui suit.',
        'Double menace : la dame attaque f7 (avec le fou) et b7.',
        'Seul coup raisonnable pour les Noirs : il protège f7, mais il bloque le fou f8 et empêche de roquer.',
        'Morphy préfère développer plutôt que prendre le pion b7 : le développement passe avant le pion.',
        'Les Noirs protègent b7 et renforcent les cases blanches.',
        'Le fou cloue le cavalier f6 contre la dame. Les Noirs sont à l’étroit : le cavalier b8 et le fou f8 ne se développent pas.',
        'Les Noirs tentent de chasser le fou, mais cela autorise un sacrifice.',
        'Sacrifice de cavalier. Morphy ne retire pas son fou et garde l’initiative.',
        'Les Noirs prennent le cavalier.',
        'Le fou reprend avec échec.',
        'Les Noirs bloquent avec le cavalier, qui se retrouve cloué contre le roi.',
        'Grand roque : la tour arrive en d1 et attaque le cavalier d7, déjà cloué par le fou b5.',
        'La tour défend d7. Mais le cavalier d7 est cloué et la colonne d est ouverte : l’attaque continue.',
        'Sacrifice de tour : un défenseur de plus disparaît.',
        'Les Noirs prennent.',
        'La deuxième tour s’en mêle. La tour d7 est clouée par le fou et attaquée par la tour, et le cavalier qui la protège est lui-même cloué contre la dame.',
        'Les Noirs essaient de défaire le clouage et d’offrir l’échange des dames.',
        'Le fou prend la tour d7 avec échec.',
        'Le cavalier reprend. C’est ce que Morphy attendait.',
        'Sacrifice de dame : un échec qui force le cavalier d7 à prendre.',
        'Forcé : le cavalier quitte la colonne d.',
        'Mat. La tour d8 est protégée par le fou g5, et toutes les pièces blanches restantes, sauf le roi, participent au mat.'
      ],
      story: 'Dans une loge d’opéra, deux nobles discutent bruyamment chaque coup contre un jeune Américain. Pendant ce temps, Morphy sort toutes ses pièces et pointe fou et dame sur f7. Quand les Noirs veulent chasser le fou, il lui offre un cavalier pour clouer, puis une tour pour retirer un défenseur. Un dernier cadeau, la dame, et la tour referme le piège sur le roi.',
      questions: [
        { type: 'mcq', at: 8, q: 'Morphy reprend en f3 avec la dame (5.{Qxf3}) et non avec le pion g. Pourquoi, d’après toi ?',
          opts: ['Il garde les dames pour exploiter son avance de développement.', '5.{gxf3} est un coup interdit.', 'Pour gagner un pion tout de suite.'], ok: 0,
          why: '5.{gxf3} était possible aussi, mais Morphy préfère garder les dames : avec une avance de développement, elles servent l’attaque.' },
        { type: 'mcq', at: 11, q: 'Les Blancs viennent de jouer 6.{Bc4}. Quelle menace crée-t-il ?',
          opts: ['{Qxf7#}, un mat immédiat.', '{Bxf7+} qui gagne seulement un pion.', 'Aucune : c’est un simple coup de développement.'], ok: 0,
          why: 'La dame f3 et le fou c4 visent f7, que seul le roi défend. Après {Qxf7+}, le roi ne peut pas reprendre et n’a pas de case.' },
        { type: 'move', at: 18, q: 'Les Noirs viennent de jouer 9...{b5}. Trouve le coup de Morphy : un sacrifice.', ans: 'Nxb5',
          why: 'Le cavalier se sacrifie pour garder l’initiative. Après 10...{cxb5} 11.{Bxb5+}, le fou donne échec et la suite est forcée.' },
        { type: 'move', at: 24, q: 'Les Noirs ont joué 12...{Rd8}. Trouve le coup de Morphy.', ans: 'Rxd7',
          why: 'Sacrifice de tour : on retire un défenseur du cavalier d7, déjà cloué par le fou b5.' },
        { type: 'move', at: 30, q: 'Le cavalier noir a repris en d7. Trouve le sacrifice final.', ans: 'Qb8+',
          why: 'Sacrifice de dame avec échec. Le cavalier d7 est le seul à pouvoir la prendre.' },
        { type: 'move', at: 32, q: 'Le cavalier d7 a pris la dame en b8. Mat en 1 coup.', ans: 'Rd8#',
          why: 'La tour d8 donne échec, protégée par le fou g5. Le roi ne peut pas la prendre, et e7 est contrôlée par le fou.' }
      ]
    }
  ];

  /* ================= construction et vérification des parties ================= */
  var TESTING = typeof window !== 'undefined' && window.__ECP_TEST;
  function build(g) {
    var toks = g.moves.split(/\s+/).filter(Boolean), s = start(), steps = [], states = [s];
    toks.forEach(function (tok, i) {
      var m = findSan(s, tok);
      if (!m) throw new Error(g.id + ' : coup impossible ' + tok + ' (demi-coup ' + (i + 1) + ')');
      var n = apply(s, m);
      steps.push({ san: strip(tok), m: m, color: s.turn });
      states.push(n); s = n;
    });
    g._steps = steps; g._states = states;
    g.questions.forEach(function (q) {
      var st = states[q.at];
      (q.extra || []).forEach(function (san) {
        var m = findSan(st, san);
        if (!m) throw new Error(g.id + ' : variante impossible ' + san);
        st = apply(st, m);
      });
      q._s = st;
      if (q.type === 'move') {
        q._ans = findSan(st, q.ans);
        if (!q._ans) throw new Error(g.id + ' : réponse impossible ' + q.ans);
      }
    });
    return g;
  }
  if (TESTING) {
    window.__ECP_TEST.E = { start: start, legal: legal, apply: apply, sanOf: sanOf, findSan: findSan, inCheck: inCheck, build: build, strip: strip, sqName: sqName };
    window.__ECP_TEST.GAMES = GAMES;
  }
  if (typeof document === 'undefined') return;
  var host = document.getElementById('p-echecs');
  var srcSec = host && document.getElementById('ec-sources');
  if (!host || !srcSec) return;
  GAMES = GAMES.filter(function (g) {
    try { build(g); return true; } catch (e) { if (window.console) console.error(e); return false; }
  });
  if (!GAMES.length) return;

  /* ================= affichage ================= */
  var NOTKEY = 'ec-notation', PROGKEY = 'ec-parties-v1', DOCPATH = 'echecs/parties';
  var notation = 'fr';
  try { notation = localStorage.getItem(NOTKEY) === 'en' ? 'en' : 'fr'; } catch (e) { /* ignore */ }
  var FR = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' };
  function disp(san) {
    if (notation !== 'fr') return san;
    return san.replace(/^[KQRBN]/, function (c) { return FR[c]; }).replace(/=([QRBN])/, function (_, c) { return '=' + FR[c]; });
  }
  function fmt(t) { return String(t || '').replace(/\{([^}]+)\}/g, function (_, s) { return '<b class="ep-mv">' + disp(s) + '</b>'; }); }
  var GLY = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
  var PN = { K: 'roi', Q: 'dame', R: 'tour', B: 'fou', N: 'cavalier', P: 'pion' };
  function pieceLabel(p) {
    var fem = p.t === 'Q' || p.t === 'R';
    return PN[p.t] + ' ' + (p.c === 'w' ? (fem ? 'blanche' : 'blanc') : (fem ? 'noire' : 'noir'));
  }
  function plyLabel(k) { return (Math.floor(k / 2) + 1) + (k % 2 ? '...' : '.'); }

  function drawBoard(el, s, o) {
    o = o || {};
    var h = '', x, y;
    for (y = 0; y < 8; y++) for (x = 0; x < 8; x++) {
      var i = o.flip ? y * 8 + (7 - x) : (7 - y) * 8 + x, f = i & 7, r = i >> 3, p = s.b[i];
      var cls = 'ep-sq ' + (((f + r) % 2 === 0) ? 'd' : 'l');
      if (o.last && (i === o.last[0] || i === o.last[1])) cls += ' last';
      if (o.sel === i) cls += ' sel';
      if (o.hint && o.hint.indexOf(i) >= 0) cls += ' hint';
      if (o.bad === i) cls += ' bad';
      h += '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="' + sqName(i) + (p ? ', ' + pieceLabel(p) : '') + '">' +
        (p ? '<span class="ep-pc ep-' + p.c + '">' + GLY[p.t] + '︎</span>' : '') +
        (x === 0 ? '<i class="rk">' + (r + 1) + '</i>' : '') + (y === 7 ? '<i class="fl">' + FILES[f] + '</i>' : '') + '</button>';
    }
    el.innerHTML = h;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- progression et révision espacée ---------- */
  var INTERVALS = [0, 1, 3, 7, 14, 30];
  var prog = {}, ref = null, timer = null;
  try { prog = JSON.parse(localStorage.getItem(PROGKEY) || '{}') || {}; } catch (e) { prog = {}; }
  function saveLocal() { try { localStorage.setItem(PROGKEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
  function push() {
    if (!ref) return;
    clearTimeout(timer);
    timer = setTimeout(function () { ref.set(prog).then(function () {}, function () {}); }, 800);
  }
  function record(id, errs) {
    var p = prog[id] || { n: 0, p: 0, bx: 0, t: 0, e: 0 };
    p.n++; p.t = Date.now(); p.e = errs;
    if (errs === 0) { p.p++; p.bx = Math.min(5, p.bx + 1); } else p.bx = Math.max(0, p.bx - 1);
    prog[id] = p; saveLocal(); push(); refreshDue();
  }
  function dueText(id) {
    var p = prog[id];
    if (!p || !p.t) return 'Pas encore jouée de mémoire.';
    var days = Math.floor((Date.now() - p.t) / 86400000);
    var ago = days <= 0 ? 'aujourd’hui' : (days === 1 ? 'hier' : 'il y a ' + days + ' jours');
    var res = 'Dernier essai : ' + ago + ', ' + (p.e ? p.e + ' erreur' + (p.e > 1 ? 's' : '') : 'sans erreur') + '. ';
    if (p.bx === 0) return res + 'À retravailler.';
    var left = Math.ceil((p.t + INTERVALS[p.bx] * 86400000 - Date.now()) / 86400000);
    return res + (left <= 0 ? 'À revoir aujourd’hui.' : 'Prochaine révision dans ' + left + ' jour' + (left > 1 ? 's' : '') + '.');
  }
  function refreshDue() {
    Array.prototype.forEach.call(host.querySelectorAll('[data-due]'), function (el) { el.textContent = dueText(el.getAttribute('data-due')); });
  }

  /* ---------- HTML ---------- */
  function segBtn(a, v, label, on) {
    return '<button type="button" class="btn ghost" data-a="' + a + '" data-v="' + v + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + label + '</button>';
  }
  function gameHtml(g) {
    return '<section id="ec-p-' + g.id + '" class="ep-game" data-g="' + g.id + '">' +
      '<h2>' + g.title + '</h2><p class="eyebrow">' + g.sub + '</p><p>' + g.intro + '</p>' +
      '<ul class="ep-tags">' + g.tags.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
      '<p class="ep-due" data-due="' + g.id + '"></p>' +
      '<div class="seg ep-tabs" role="group" aria-label="Façon de travailler">' +
        segBtn('tab', 0, 'Regarder', true) + segBtn('tab', 1, 'Jouer de mémoire', false) + segBtn('tab', 2, 'Questions', false) + '</div>' +
      '<div class="ep-pane" data-pane="0">' +
        '<div class="ep-board" data-board="watch"></div>' +
        '<div class="ep-now" data-now="watch" aria-live="polite"></div>' +
        '<div class="ep-ctl"><button type="button" class="btn ghost" data-a="first">« Début</button><button type="button" class="btn ghost" data-a="prev">‹ Précédent</button>' +
        '<button type="button" class="btn" data-a="next">Suivant ›</button><button type="button" class="btn ghost" data-a="last">Fin »</button>' +
        '<button type="button" class="btn ghost" data-a="flip">Retourner</button></div>' +
        '<div class="ep-moves" data-moves></div></div>' +
      '<div class="ep-pane" data-pane="1" hidden>' +
        '<p class="ep-lab">Je joue</p><div class="seg ep-seg" role="group" aria-label="Couleur jouée">' + segBtn('side', 'w', 'Les Blancs', true) + segBtn('side', 'b', 'Les Noirs', false) + '</div>' +
        '<p class="ep-lab">Exercice</p><div class="seg ep-seg" role="group" aria-label="Type d’exercice">' + segBtn('mode', 0, 'Toute la partie', true) + segBtn('mode', 1, 'Un coup au hasard', false) + '</div>' +
        '<div class="ep-board" data-board="play"></div>' +
        '<div class="ep-now" data-now="play" aria-live="polite"></div>' +
        '<div class="ep-ctl"><button type="button" class="btn ghost" data-a="hint">Indice</button><button type="button" class="btn ghost" data-a="restart">Recommencer</button>' +
        '<button type="button" class="btn" data-a="nextrand" hidden>Coup suivant</button></div></div>' +
      '<div class="ep-pane" data-pane="2" hidden><div class="ep-qbox"></div></div>' +
      '<details class="ep-story"><summary>Une histoire pour la retenir</summary><p>' + g.story + '</p><p class="muted">Raconte-la à ta façon : ce qui rentre le mieux, c’est ton histoire.</p></details>' +
      '</section>';
  }
  var introHtml = '<section id="ec-parties"><h2>Parties à apprendre</h2>' +
    '<p>Apprendre une partie de maître, c’est absorber des schémas : comment on développe, où vont les pièces, comment on prépare une attaque. Pour chaque partie, trois façons de travailler, dans cet ordre :</p>' +
    '<ol class="flow"><li><b>Jouer de mémoire.</b> Les coups d’abord, avec la main : tape la pièce, puis sa case. Au début, les indices te guident, et les coups rentrent par la main avant la tête.</li>' +
    '<li><b>Regarder.</b> Une fois la partie en tête, relis-la coup par coup avec le pourquoi de chacun, et invente ton histoire.</li>' +
    '<li><b>Questions.</b> Reprends les positions clés et retrouve le coup.</li></ol>' +
    '<p>Le site garde la trace de tes essais et te dit quand rejouer chaque partie (après 1, 3, 7, 14 puis 30 jours si tu la joues sans erreur).</p>' +
    '<p class="ep-lab">Notation des coups</p><div class="seg ep-seg" role="group" aria-label="Notation des coups">' +
      segBtn('notation', 'fr', 'Française (Cf3)', notation === 'fr') + segBtn('notation', 'en', 'Internationale (Nf3)', notation === 'en') + '</div>' +
    '<div class="ep-grid">' + GAMES.map(function (g) {
      return '<a class="ep-card" href="#ec-p-' + g.id + '"><b>' + g.title + '</b><span>' + g.sub + '</span><em data-due="' + g.id + '"></em></a>';
    }).join('') + '</div></section>';

  /* ---------- une partie = un widget ---------- */
  function Widget(g, sec) {
    var W = {
      g: g, sec: sec, tab: 0, ply: 0, flip: false,
      P: { side: 'w', mode: 0, ply: 0, errs: 0, tries: 0, hint: 0, sel: -1, done: false, wait: false, after: false, last: -1, hintSq: null, bad: -1, msg: '', ok: 0, tot: 0, t: 0 },
      Q: { i: 0, score: 0, answered: false, chosen: -1, opts: null, fb: '', hintSq: null, sel: -1, bad: -1 }
    };
    W.$ = function (s) { return sec.querySelector(s); };
    return W;
  }
  function pick(st, s, side, i) {
    var p = s.b[i];
    if (st.sel < 0) { if (p && p.c === side) st.sel = i; return null; }
    if (i === st.sel) { st.sel = -1; return null; }
    if (p && p.c === side) { st.sel = i; return null; }
    var from = st.sel, m = findMove(s, from, i);
    st.sel = -1;
    return m ? { m: m } : { illegal: true };
  }

  /* --- regarder --- */
  function renderWatch(W) {
    var g = W.g, p = W.ply, s = g._states[p];
    drawBoard(W.$('[data-board=watch]'), s, { flip: W.flip, last: p ? [g._steps[p - 1].m.from, g._steps[p - 1].m.to] : null });
    var now = p === 0 ? '<b>Position de départ.</b><br>Avance coup par coup, ou touche un coup dans la liste.' :
      '<b>' + plyLabel(p - 1) + ' <span class="ep-mv">' + disp(g._steps[p - 1].san) + '</span></b><br>' + fmt(g.notes[p - 1]);
    W.$('[data-now=watch]').innerHTML = now;
    var h = '';
    g._steps.forEach(function (st, k) {
      if (k % 2 === 0) h += '<span class="ep-num">' + (k / 2 + 1) + '.</span>';
      h += '<button type="button" class="ep-mvb" data-a="go" data-v="' + (k + 1) + '"' + (p === k + 1 ? ' aria-current="step"' : '') + '>' + disp(st.san) + '</button>';
    });
    W.$('[data-moves]').innerHTML = h;
  }

  /* --- jouer de mémoire --- */
  function showPly(W) { var P = W.P; return P.mode === 1 && P.after ? P.ply + 1 : P.ply; }
  function pStart(W) {
    var P = W.P;
    clearTimeout(P.t);
    P.ply = 0; P.errs = 0; P.tries = 0; P.hint = 0; P.sel = -1; P.done = false; P.wait = false; P.after = false;
    P.hintSq = null; P.bad = -1; P.msg = ''; P.ok = 0; P.tot = 0; P.last = -1; P.errTried = false;
    if (P.mode === 1) pRandom(W); else pAuto(W);
  }
  function pRandom(W) {
    var P = W.P, mine = [];
    W.g._steps.forEach(function (st, k) { if (st.color === P.side) mine.push(k); });
    var cand = mine.filter(function (k) { return k !== P.last; });
    P.ply = cand.length ? cand[Math.floor(Math.random() * cand.length)] : mine[0];
    P.last = P.ply; P.tries = 0; P.hint = 0; P.sel = -1; P.after = false; P.hintSq = null; P.bad = -1; P.wait = false;
    P.msg = 'Quel est le coup de la partie ici ?';
    renderPlay(W);
  }
  function pAuto(W) {
    var P = W.P, g = W.g;
    clearTimeout(P.t);
    if (P.ply >= g._steps.length) { pFinish(W); return; }
    var st = g._steps[P.ply];
    if (st.color === P.side) {
      P.wait = false;
      if (!P.msg) P.msg = 'À toi. Tape la pièce, puis sa case d’arrivée. Pour roquer, déplace le roi de deux cases.';
      renderPlay(W); return;
    }
    P.wait = true; renderPlay(W);
    P.t = setTimeout(function () {
      P.ply++; P.msg = 'Adversaire : <b class="ep-mv">' + disp(st.san) + '</b>.';
      pAuto(W);
    }, 650);
  }
  function pFinish(W) {
    var P = W.P;
    P.done = true; P.wait = false; P.sel = -1; P.hintSq = null;
    P.msg = (P.errs ? '<b>Partie terminée avec ' + P.errs + ' erreur' + (P.errs > 1 ? 's' : '') + '.</b> Rejoue-la pour la fixer.' : '<b>Partie jouée sans une erreur.</b>');
    record(W.g.id, P.errs);
    renderPlay(W);
  }
  function renderPlay(W) {
    var P = W.P, g = W.g, k = showPly(W), s = g._states[k];
    drawBoard(W.$('[data-board=play]'), s, {
      flip: P.side === 'b', last: k ? [g._steps[k - 1].m.from, g._steps[k - 1].m.to] : null, sel: P.sel, hint: P.hintSq, bad: P.bad
    });
    var lab = 'Je joue les ' + (P.side === 'w' ? 'Blancs' : 'Noirs') + ' · ' +
      (P.mode === 1 ? 'série : ' + P.ok + ' bien jouée' + (P.ok > 1 ? 's' : '') + ' sur ' + P.tot : (P.done ? 'partie terminée' : 'coup ' + (Math.floor(P.ply / 2) + 1)));
    W.$('[data-now=play]').innerHTML = '<b>' + lab + '</b><br>' + P.msg;
    Array.prototype.forEach.call(W.sec.querySelectorAll('[data-a=side]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === P.side)); });
    Array.prototype.forEach.call(W.sec.querySelectorAll('[data-a=mode]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === P.mode)); });
    W.$('[data-a=nextrand]').hidden = !(P.mode === 1 && P.after);
    W.$('[data-a=hint]').hidden = P.done || P.after;
  }
  function pTap(W, i) {
    var P = W.P, g = W.g;
    if (P.done || P.wait || P.after) return;
    var s = g._states[P.ply], r = pick(P, s, P.side, i);
    P.bad = -1;
    if (!r) { renderPlay(W); return; }
    if (r.illegal) { P.msg = 'Ce coup est impossible. Essaie un autre.'; P.bad = i; renderPlay(W); return; }
    var ex = g._steps[P.ply];
    if (r.m.from === ex.m.from && r.m.to === ex.m.to) {
      P.tries = 0; P.hint = 0; P.hintSq = null;
      if (P.mode === 1) {
        P.tot++; if (!P.errTried) P.ok++;
        P.errTried = false; P.after = true;
        P.msg = '✅ <b class="ep-mv">' + disp(ex.san) + '</b>. ' + fmt(g.notes[P.ply]);
        renderPlay(W); return;
      }
      P.ply++; P.msg = '✅ <b class="ep-mv">' + disp(ex.san) + '</b>.';
      pAuto(W); return;
    }
    P.errs++; P.tries++; P.errTried = true; P.bad = i;
    if (P.tries === 1) { P.msg = 'Pas le coup de la partie. Réessaie.'; }
    else if (P.tries === 2) { P.hintSq = [ex.m.from]; P.msg = 'Toujours pas. La pièce à jouer est en surbrillance.'; }
    else { P.hintSq = [ex.m.from, ex.m.to]; P.msg = 'Le coup est en surbrillance : joue-le.'; }
    renderPlay(W);
  }
  function pHint(W) {
    var P = W.P, g = W.g;
    if (P.done || P.wait || P.after) return;
    var ex = g._steps[P.ply];
    if (P.hint === 0) { P.errs++; P.errTried = true; P.hint = 1; P.hintSq = [ex.m.from]; P.msg = 'Indice : la pièce à jouer est en surbrillance.'; }
    else { P.hint = 2; P.hintSq = [ex.m.from, ex.m.to]; P.msg = 'Le coup est en surbrillance : joue-le.'; }
    P.sel = -1; renderPlay(W);
  }

  /* --- questions --- */
  function renderQuiz(W) {
    var Q = W.Q, g = W.g, qs = g.questions, box = W.$('.ep-qbox');
    if (Q.i >= qs.length) {
      box.innerHTML = '<div class="ec-card"><p class="ec-ask">Score : ' + Q.score + ' sur ' + qs.length + '</p>' +
        '<p class="ec-fb">' + (Q.score === qs.length ? 'Sans faute.' : 'Relis les commentaires de l’onglet « Regarder » pour les positions ratées.') + '</p>' +
        '<button type="button" class="btn" data-a="qrestart">Recommencer</button></div>';
      return;
    }
    var q = qs[Q.i], isMove = q.type === 'move';
    var h = '<p class="ep-qn">Question ' + (Q.i + 1) + ' sur ' + qs.length + '</p><div class="ec-card"><p class="ec-ask">' + fmt(q.q) + '</p>' +
      '<div class="ep-board' + (isMove ? '' : ' ep-static') + '" data-board="q"></div>';
    if (!isMove) {
      if (!Q.opts) Q.opts = shuffle(q.opts.map(function (t, k) { return { t: t, k: k }; }));
      h += '<div class="ec-choices ep-ch">' + Q.opts.map(function (o) {
        var cls = 'btn ghost';
        if (Q.answered) { if (o.k === q.ok) cls += ' ec-good'; else if (o.k === Q.chosen) cls += ' ec-bad'; }
        return '<button type="button" class="' + cls + '" data-a="ans" data-v="' + o.k + '"' + (Q.answered ? ' disabled' : '') + '>' + fmt(o.t) + '</button>';
      }).join('') + '</div>';
    }
    h += '<p class="ec-fb" aria-live="polite">' + fmt(Q.fb) + '</p>';
    if (Q.answered) h += '<button type="button" class="btn" data-a="qnext">' + (Q.i + 1 < qs.length ? 'Question suivante' : 'Voir mon score') + '</button>';
    h += '</div>';
    box.innerHTML = h;
    drawBoard(box.querySelector('[data-board=q]'), q._s, { flip: isMove && q._s.turn === 'b', sel: Q.sel, hint: Q.hintSq, bad: Q.bad });
  }
  function qTap(W, i) {
    var Q = W.Q, q = W.g.questions[Q.i];
    if (!q || q.type !== 'move' || Q.answered) return;
    var r = pick(Q, q._s, q._s.turn, i);
    Q.bad = -1;
    if (!r) { renderQuiz(W); return; }
    if (r.illegal) { Q.fb = 'Ce coup est impossible. Essaie un autre.'; Q.bad = i; renderQuiz(W); return; }
    var good = r.m.from === q._ans.from && r.m.to === q._ans.to;
    Q.answered = true; Q.hintSq = [q._ans.from, q._ans.to];
    if (good) Q.score++; else Q.bad = i;
    Q.fb = (good ? '✅ Juste, c’est {' + q.ans + '}. ' : '❌ Raté : le coup était {' + q.ans + '} (en surbrillance). ') + q.why;
    renderQuiz(W);
  }
  function qAnswer(W, k) {
    var Q = W.Q, q = W.g.questions[Q.i];
    if (Q.answered) return;
    Q.answered = true; Q.chosen = k;
    var good = k === q.ok;
    if (good) Q.score++;
    Q.fb = (good ? '✅ Juste. ' : '❌ Raté. ') + q.why;
    renderQuiz(W);
  }
  function qNext(W) {
    var Q = W.Q;
    Q.i++; Q.answered = false; Q.chosen = -1; Q.opts = null; Q.fb = ''; Q.hintSq = null; Q.sel = -1; Q.bad = -1;
    renderQuiz(W);
  }

  function renderAll(W) {
    Array.prototype.forEach.call(W.sec.querySelectorAll('[data-a=tab]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === W.tab)); });
    Array.prototype.forEach.call(W.sec.querySelectorAll('.ep-pane'), function (p) { p.hidden = +p.getAttribute('data-pane') !== W.tab; });
    renderWatch(W); renderPlay(W); renderQuiz(W);
  }
  function onClick(W, e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b || !W.sec.contains(b)) return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v');
    if (!a) {
      if (b.classList.contains('ep-sq')) {
        var i = +b.getAttribute('data-i');
        if (b.parentNode.getAttribute('data-board') === 'play') pTap(W, i);
        else if (b.parentNode.getAttribute('data-board') === 'q') qTap(W, i);
      }
      return;
    }
    var len = W.g._steps.length;
    if (a === 'tab') { W.tab = +v; renderAll(W); }
    else if (a === 'first') { W.ply = 0; renderWatch(W); }
    else if (a === 'prev') { W.ply = Math.max(0, W.ply - 1); renderWatch(W); }
    else if (a === 'next') { W.ply = Math.min(len, W.ply + 1); renderWatch(W); }
    else if (a === 'last') { W.ply = len; renderWatch(W); }
    else if (a === 'go') { W.ply = +v; renderWatch(W); }
    else if (a === 'flip') { W.flip = !W.flip; renderWatch(W); }
    else if (a === 'side') { W.P.side = v; pStart(W); }
    else if (a === 'mode') { W.P.mode = +v; pStart(W); }
    else if (a === 'hint') pHint(W);
    else if (a === 'restart') pStart(W);
    else if (a === 'nextrand') pRandom(W);
    else if (a === 'ans') qAnswer(W, +v);
    else if (a === 'qnext') qNext(W);
    else if (a === 'qrestart') { var Q = W.Q; Q.i = 0; Q.score = 0; Q.answered = false; Q.chosen = -1; Q.opts = null; Q.fb = ''; Q.hintSq = null; Q.sel = -1; Q.bad = -1; renderQuiz(W); }
  }

  /* ---------- mise en place ---------- */
  var widgets = [];
  srcSec.insertAdjacentHTML('beforebegin', introHtml + GAMES.map(gameHtml).join(''));
  GAMES.forEach(function (g) {
    var sec = document.getElementById('ec-p-' + g.id), W = Widget(g, sec);
    widgets.push(W);
    sec.addEventListener('click', function (e) { onClick(W, e); });
    W.P.msg = '';
    pStart(W);
    renderAll(W);
  });
  Array.prototype.forEach.call(document.querySelectorAll('#ec-parties [data-a=notation]'), function (b) {
    b.addEventListener('click', function () {
      notation = b.getAttribute('data-v') === 'en' ? 'en' : 'fr';
      try { localStorage.setItem(NOTKEY, notation); } catch (e) { /* ignore */ }
      Array.prototype.forEach.call(document.querySelectorAll('#ec-parties [data-a=notation]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      widgets.forEach(renderAll);
    });
  });
  var chips = host.querySelector('header nav.chips');
  if (chips) {
    var a = document.createElement('a');
    a.href = '#ec-parties'; a.textContent = 'Parties';
    chips.appendChild(a);
  }
  var srcList = srcSec.querySelector('ul');
  if (srcList) {
    srcList.insertAdjacentHTML('beforeend',
      '<li><a href="https://en.wikipedia.org/wiki/Legal_Trap" target="_blank" rel="noopener">Wikipedia, Légal Trap : les coups et l’histoire du piège</a></li>' +
      '<li><a href="https://www.chesshistory.com/winter/extra/retitartakower.html" target="_blank" rel="noopener">Edward Winter, Réti v Tartakower, Vienna 1910</a></li>' +
      '<li><a href="https://en.wikipedia.org/wiki/Opera_Game" target="_blank" rel="noopener">Wikipedia, Opera Game : coups et contexte</a></li>');
  }
  refreshDue();

  /* synchronisation entre appareils, comme le suivi par case */
  if (window.claude && window.claude.use) {
    window.claude.use('db').then(function (d) {
      if (!d) return;
      var doc = d.doc(DOCPATH), first = true;
      doc.onSnapshot(function (snap) {
        var data = snap.exists ? snap.data() || {} : {};
        Object.keys(data).forEach(function (id) { var x = data[id], y = prog[id]; if (x && x.t && (!y || x.t > y.t)) prog[id] = { n: x.n, p: x.p, bx: x.bx, t: x.t, e: x.e }; });
        saveLocal(); refreshDue();
        if (!snap.metadata.fromCache) { ref = doc; if (first) { first = false; if (Object.keys(prog).length) push(); } }
      }, function () { /* suivi gardé sur cet appareil */ });
    }, function () {});
  }
})();
