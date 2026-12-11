/* Quiz de fin de partie. Les questions sont dans src/quiz/<cours>.json.
   Chaque quiz devient une section de la page, insérée juste après la section « apres ».
   Ce script doit s'exécuter avant nav.js (qui range les sections en chapitres). */
import automobile from '../quiz/automobile.json';
import moto from '../quiz/moto.json';
import cryptographie from '../quiz/cryptographie.json';
import mathematiques from '../quiz/mathematiques.json';
import mythologie from '../quiz/mythologie.json';
import impression3d from '../quiz/impression3d.json';
import electronique from '../quiz/electronique.json';

(function () {
  'use strict';
  var D = document;
  var K = 'mes-cours-quiz'; /* { idQuiz: { best, last, total, essais, d } } */
  var COURS = [automobile, moto, cryptographie, mathematiques, mythologie, impression3d, electronique];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lire() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  function ecrire(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  function jour() { var d = new Date(), p = function (n) { return n < 10 ? '0' + n : String(n); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function melange(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function titreDe(cours, id) {
    var s = D.getElementById(id), h = s && s.querySelector('h2');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : id;
  }

  function monter(cours, quiz, section) {
    var zone = D.createElement('section');
    zone.id = 'quiz-' + quiz.id;
    zone.className = 'quiz';
    zone.setAttribute('data-apres', quiz.apres);
    zone.setAttribute('data-quiz', quiz.id);
    zone.innerHTML = '<h2>Quiz · ' + esc(quiz.titre) + '</h2><div class="qz"></div>';
    section.insertAdjacentElement('afterend', zone);
    var boite = zone.querySelector('.qz');
    var N = quiz.questions.length, etat;

    function accueil() {
      var sc = lire()[quiz.id];
      boite.innerHTML = '<p class="qz-intro">' + N + ' questions sur cette partie. Une seule bonne réponse par question.' +
        (sc ? ' Meilleur score : ' + sc.best + ' sur ' + sc.total + '.' : '') + '</p>' +
        '<button type="button" class="btn qz-go">' + (sc ? 'Recommencer' : 'Commencer') + '</button>';
      boite.querySelector('.qz-go').addEventListener('click', demarrer);
    }
    function demarrer() {
      etat = { i: 0, bonnes: 0, rates: [] };
      question();
    }
    function question() {
      var q = quiz.questions[etat.i];
      var ordre = melange(q.choix.map(function (c, k) { return k; }));
      var h = '<p class="qz-n">Question ' + (etat.i + 1) + ' sur ' + N + '</p>' +
        '<span class="qz-bar" aria-hidden="true"><i style="width:' + Math.round(etat.i / N * 100) + '%"></i></span>' +
        '<p class="qz-q" id="' + zone.id + '-q">' + esc(q.q) + '</p>' +
        '<div class="qz-choix" role="group" aria-labelledby="' + zone.id + '-q">';
      ordre.forEach(function (k) { h += '<button type="button" class="qz-c" data-k="' + k + '">' + esc(q.choix[k]) + '</button>'; });
      h += '</div><div class="qz-fb" role="status" aria-live="polite"></div>';
      boite.innerHTML = h;
      Array.prototype.forEach.call(boite.querySelectorAll('.qz-c'), function (b) {
        b.addEventListener('click', function () { repondre(q, +b.getAttribute('data-k')); });
      });
    }
    function repondre(q, k) {
      var juste = k === q.bonne;
      if (juste) etat.bonnes++; else etat.rates.push(q.source);
      Array.prototype.forEach.call(boite.querySelectorAll('.qz-c'), function (b) {
        var m = +b.getAttribute('data-k');
        b.disabled = true;
        if (m === q.bonne) { b.classList.add('ok'); b.insertAdjacentHTML('afterbegin', '<span class="qz-m" aria-hidden="true">✔ </span>'); }
        else if (m === k) { b.classList.add('ko'); b.insertAdjacentHTML('afterbegin', '<span class="qz-m" aria-hidden="true">✘ </span>'); }
      });
      var dernier = etat.i === N - 1;
      boite.querySelector('.qz-fb').innerHTML =
        '<p><b>' + (juste ? 'Exact.' : 'Ce n’est pas la bonne réponse.') + '</b> ' + esc(q.explication) + '</p>' +
        '<button type="button" class="btn qz-suite">' + (dernier ? 'Voir le score' : 'Question suivante') + '</button>';
      var s = boite.querySelector('.qz-suite');
      s.addEventListener('click', function () { if (dernier) fin(); else { etat.i++; question(); boite.scrollIntoView({ block: 'nearest' }); } });
      s.focus();
    }
    function fin() {
      var tout = lire(), ancien = tout[quiz.id] || {};
      tout[quiz.id] = { best: Math.max(ancien.best || 0, etat.bonnes), last: etat.bonnes, total: N, essais: (ancien.essais || 0) + 1, d: jour() };
      ecrire(tout);
      var vus = {}, rev = [];
      etat.rates.forEach(function (id) { if (!vus[id] && D.getElementById(id)) { vus[id] = true; rev.push(id); } });
      var h = '<p class="qz-score"><b>' + etat.bonnes + '</b> sur ' + N + '</p>';
      if (etat.bonnes === N) h += '<p>Sans faute.</p>';
      else if (rev.length) {
        h += '<p>À relire :</p><ul class="qz-rev">';
        rev.forEach(function (id) { h += '<li><a href="#' + cours + '" data-go="' + cours + ':' + esc(id) + '">' + esc(titreDe(cours, id)) + '</a></li>'; });
        h += '</ul>';
      }
      h += '<button type="button" class="btn qz-go">Recommencer</button>';
      boite.innerHTML = h;
      boite.querySelector('.qz-go').addEventListener('click', demarrer);
      boite.querySelector('.qz-go').focus();
    }
    accueil();
  }

  COURS.forEach(function (c) {
    try {
      var page = D.getElementById('p-' + c.cours);
      if (!page) return;
      c.quiz.forEach(function (qz) {
        var sec = D.getElementById(qz.apres);
        if (sec && page.contains(sec)) monter(c.cours, qz, sec);
      });
    } catch (e) { if (window.console) console.error('quiz.js [' + c.cours + ']', e); }
  });
})();
