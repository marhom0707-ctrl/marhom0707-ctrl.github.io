/* Synchronisation : bloc du tableau de bord (connexion par e-mail) et envoi automatique en arrière-plan.
   La logique réseau est dans synchro.mjs. */
import { lireSession, deconnecter, connecterMotDePasse, envoyerCode, verifierCode, sessionDepuisAdresse, synchroniser, effacerEnLigne } from './synchro.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let attente = null;          /* { email } : code demandé, pas encore saisi */
let message = { t: '', err: false };
let occupe = false;
const dire = (t, err) => { message = { t, err: !!err }; };

export function htmlSynchro() {
  const s = lireSession();
  let h = '<details class="db-det" id="db-sync"><summary>Synchronisation entre appareils' + (s ? ' <span class="db-etat">activée</span>' : '') + '</summary>';
  if (s) {
    const d = s.derniere ? new Date(s.derniere).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'pas encore';
    h += '<p class="db-mut">Connecté avec <b>' + esc(s.user.email || '') + '</b>. La progression est envoyée et reprise automatiquement. Dernière synchronisation : ' + d + '.</p>' +
      '<div class="db-actions"><button type="button" class="btn" id="sy-now">Synchroniser maintenant</button>' +
      '<button type="button" class="btn ghost" id="sy-out">Se déconnecter</button>' +
      '<button type="button" class="btn ghost" id="sy-del">Effacer la copie en ligne</button></div>';
  } else if (attente) {
    h += '<p class="db-mut">Un e-mail a été envoyé à <b>' + esc(attente.email) + '</b>. Tape le code qu’il contient, ou ouvre le lien dans ce navigateur.</p>' +
      '<div class="db-actions"><input class="db-in" id="sy-code" inputmode="numeric" autocomplete="one-time-code" placeholder="Code" aria-label="Code reçu par e-mail">' +
      '<button type="button" class="btn" id="sy-val">Valider</button><button type="button" class="btn ghost" id="sy-ret">Changer d’adresse</button></div>';
  } else {
    h += '<p class="db-mut">Pour retrouver ta progression sur tous tes appareils : connecte-toi avec ton adresse e-mail et ton mot de passe. Sans connexion, rien n’est envoyé et le site marche comme avant.</p>' +
      '<div class="db-actions"><input class="db-in" id="sy-mail" type="email" autocomplete="username" placeholder="adresse e-mail" aria-label="Adresse e-mail">' +
      '<input class="db-in" id="sy-mdp" type="password" autocomplete="current-password" placeholder="mot de passe" aria-label="Mot de passe">' +
      '<button type="button" class="btn" id="sy-mdp-ok">Se connecter</button></div>' +
      '<div class="db-actions"><button type="button" class="btn ghost" id="sy-env">Recevoir un code par e-mail à la place</button></div>';
  }
  return h + '<p id="sy-msg" class="db-msg' + (message.err ? ' err' : '') + '" role="status">' + esc(message.t) + '</p></details>';
}

export function brancherSynchro(racine, cles) {
  const sec = racine.querySelector('#db-sync');
  if (!sec) return;
  const ouvert = sec.open;
  const rafraichir = () => {
    const n = document.createElement('div');
    n.innerHTML = htmlSynchro();
    const neuf = n.firstChild; neuf.open = true;
    sec.replaceWith(neuf);
    brancherSynchro(racine, cles);
  };
  const msg = (t, err) => { dire(t, err); const m = sec.querySelector('#sy-msg'); if (m) { m.textContent = t; m.className = 'db-msg' + (err ? ' err' : ''); } };
  const agir = (id, fn) => {
    const b = sec.querySelector('#' + id);
    if (!b) return;
    b.addEventListener('click', async () => {
      if (occupe) return;
      occupe = true; b.disabled = true;
      try { await fn(); } catch (e) { msg(e.message || 'Erreur.', true); b.disabled = false; }
      occupe = false;
    });
  };
  const mailSaisi = () => {
    const mail = (sec.querySelector('#sy-mail').value || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(mail)) throw new Error('Cette adresse e-mail n’est pas valide.');
    return mail;
  };
  const apresConnexion = async () => {
    const r = await synchroniser(cles, { appliquer: true });
    if (r.change) { msg('Connecté. Progression reprise depuis l’autre appareil. Rechargement…'); setTimeout(() => location.reload(), 700); return; }
    dire('Connecté. La progression de cet appareil est envoyée.', false); rafraichir();
  };
  agir('sy-mdp-ok', async () => {
    const mail = mailSaisi();
    const mdp = sec.querySelector('#sy-mdp').value || '';
    if (!mdp) throw new Error('Tape ton mot de passe.');
    msg('Connexion…');
    await connecterMotDePasse(mail, mdp);
    await apresConnexion();
  });
  agir('sy-env', async () => {
    const mail = mailSaisi();
    msg('Envoi en cours…');
    await envoyerCode(mail);
    attente = { email: mail }; dire('', false); rafraichir();
  });
  agir('sy-ret', async () => { attente = null; dire('', false); rafraichir(); });
  agir('sy-val', async () => {
    const code = (sec.querySelector('#sy-code').value || '').trim();
    if (code.length < 4) throw new Error('Tape le code reçu par e-mail.');
    msg('Vérification…');
    await verifierCode(attente.email, code);
    attente = null;
    await apresConnexion();
  });
  agir('sy-now', async () => {
    msg('Synchronisation…');
    const r = await synchroniser(cles, { appliquer: true });
    if (r.change) { msg('Progression mise à jour depuis l’autre appareil. Rechargement…'); setTimeout(() => location.reload(), 700); return; }
    dire('À jour.', false); rafraichir();
  });
  agir('sy-out', async () => { deconnecter(); attente = null; dire('Déconnecté. La progression reste sur cet appareil.', false); rafraichir(); });
  agir('sy-del', async () => {
    if (!window.confirm('Effacer la copie en ligne de ta progression ? Celle de cet appareil et des autres appareils n’est pas touchée, mais elle sera renvoyée à la prochaine synchronisation.')) return;
    await effacerEnLigne();
    dire('Copie en ligne effacée.', false); rafraichir();
  });
  const champMdp = sec.querySelector('#sy-mdp');
  if (champMdp) champMdp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sec.querySelector('#sy-mdp-ok').click(); } });
  if (ouvert) sec.open = true;
}

/* au chargement : retour d'un lien de connexion, reprise de ce qui vient d'un autre appareil, puis envoi automatique */
export async function demarrerSynchro(cles, surMessage, calme = () => false) {
  const retour = await sessionDepuisAdresse();
  if (retour && retour.erreur) dire('La connexion a échoué : ' + retour.erreur, true);
  if (retour && retour.session) dire('Connecté.', false);
  if (!lireSession()) { if (surMessage) surMessage(); return; }
  let dejaRecharge = false;
  try { dejaRecharge = Date.now() - Number(sessionStorage.getItem('mes-cours-sync-rl') || 0) < 15000; } catch (e) { /* ignore */ }
  try {
    const r = await synchroniser(cles, { appliquer: !dejaRecharge });
    if (r.change) { try { sessionStorage.setItem('mes-cours-sync-rl', String(Date.now())); } catch (e) { /* ignore */ } location.reload(); return; }
  } catch (e) { dire(e.message, true); }
  if (surMessage) surMessage();
  surveiller(cles);
  reprendre(cles, calme);
}

/* page restée ouverte : au retour dessus, on reprend ce que les autres appareils ont envoyé. La page doit alors être rechargée
   (ses scripts gardent la progression en mémoire) : seulement quand `calme()` le permet, sinon au prochain passage à l'accueil ou aux révisions. */
const ABSENCE = 30000;
function reprendre(cles, calme) {
  let partie = 0, attend = false, enCours = false;
  const essayer = async () => {
    if (enCours || !lireSession()) return;
    enCours = true;
    try {
      const r = await synchroniser(cles, { appliquer: calme });
      attend = !!r.attend;
      if (r.change) location.reload();
    } catch (e) { attend = true; }
    enCours = false;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { partie = Date.now(); return; }
    if (partie && Date.now() - partie >= ABSENCE) essayer();
    partie = 0;
  });
  document.addEventListener('cours:page', () => { if (attend) setTimeout(() => { if (calme()) essayer(); }, 0); });
}

/* envoi automatique : 20 secondes après un changement, quand la page est cachée, quand le réseau revient */
function surveiller(cles) {
  let minuteur = null, sale = false;
  const pousser = async () => {
    clearTimeout(minuteur); minuteur = null;
    if (!sale || !lireSession()) return;
    sale = false;
    try { await synchroniser(cles, { appliquer: false }); } catch (e) { sale = true; }
  };
  const origine = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    origine.call(this, k, v);
    if (this === window.localStorage && cles.indexOf(k) >= 0) { sale = true; clearTimeout(minuteur); minuteur = setTimeout(pousser, 20000); }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pousser(); });
  window.addEventListener('online', () => { sale = true; pousser(); });
}
