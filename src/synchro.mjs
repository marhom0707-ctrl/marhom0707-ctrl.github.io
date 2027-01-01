/* Synchronisation de la progression entre appareils, par Supabase (https://supabase.com).
   Les deux valeurs ci-dessous sont publiques par construction : la sécurité vient des règles d'accès de la
   table (chaque personne connectée ne lit et n'écrit que sa propre ligne), voir docs/synchronisation-supabase.md.
   Sans connexion, rien n'est envoyé : le site marche comme avant. */
import { fusionnerTout, dateRaz, K_RAZ } from './fusion.mjs';

export const CONFIG = {
  url: 'https://ivufxyyddpptdwllblfk.supabase.co',
  cle: 'sb_publishable_7B465sQM3d_t9BE-JQSwGw_FAMY1iWX',
};
export const CLE_SESSION = 'mes-cours-sync';   /* { access_token, refresh_token, expires_at, user: { id, email }, derniere } */

/* ---------- session ---------- */
export function lireSession() {
  try { const s = JSON.parse(localStorage.getItem(CLE_SESSION) || 'null'); return s && s.refresh_token && s.user ? s : null; } catch (e) { return null; }
}
function ecrireSession(s) { try { localStorage.setItem(CLE_SESSION, JSON.stringify(s)); } catch (e) { /* ignore */ } }
export function deconnecter() { try { localStorage.removeItem(CLE_SESSION); } catch (e) { /* ignore */ } }
export function marquerSynchro() { const s = lireSession(); if (s) { s.derniere = new Date().toISOString(); ecrireSession(s); } }

/* ---------- appels ---------- */
export class ErreurSynchro extends Error {
  constructor(message, statut) { super(message); this.statut = statut || 0; }
}
async function appel(chemin, { methode = 'GET', corps, jeton, entetes = {} } = {}) {
  const h = { apikey: CONFIG.cle, ...entetes };
  if (jeton) h.Authorization = 'Bearer ' + jeton;
  if (corps !== undefined) h['Content-Type'] = 'application/json';
  let r;
  try {
    r = await fetch(CONFIG.url + chemin, { method: methode, headers: h, body: corps === undefined ? undefined : JSON.stringify(corps) });
  } catch (e) { throw new ErreurSynchro('Pas de connexion au service de synchronisation.', 0); }
  if (r.status === 204 || r.status === 201) return null;
  let json = null;
  try { json = await r.json(); } catch (e) { /* corps vide */ }
  if (!r.ok) {
    const msg = (json && (json.msg || json.message || json.error_description || json.error)) || 'Erreur ' + r.status;
    throw new ErreurSynchro(String(msg), r.status);
  }
  return json;
}
function sessionDepuis(rep) {
  const expire = rep.expires_at || Math.floor(Date.now() / 1000) + (rep.expires_in || 3600);
  const u = rep.user || {};
  return { access_token: rep.access_token, refresh_token: rep.refresh_token, expires_at: expire, user: { id: u.id, email: u.email } };
}

/* connexion par adresse e-mail et mot de passe (le mot de passe n'est jamais gardé : seule la session l'est) */
export async function connecterMotDePasse(email, motDePasse) {
  try {
    const rep = await appel('/auth/v1/token?grant_type=password', { methode: 'POST', corps: { email: email.trim(), password: motDePasse } });
    const s = sessionDepuis(rep);
    ecrireSession(s);
    return s;
  } catch (e) {
    if (e.statut === 400 || e.statut === 401) throw new ErreurSynchro('Adresse e-mail ou mot de passe incorrect.', e.statut);
    throw e;
  }
}

/* demande un e-mail (un code à six chiffres et un lien) */
export async function envoyerCode(email) {
  const retour = encodeURIComponent(location.origin + '/');
  await appel('/auth/v1/otp?redirect_to=' + retour, { methode: 'POST', corps: { email: email.trim(), create_user: true } });
}
/* valide le code reçu par e-mail */
export async function verifierCode(email, code) {
  let derniere = null;
  for (const type of ['email', 'magiclink', 'signup']) {
    try {
      const rep = await appel('/auth/v1/verify', { methode: 'POST', corps: { type, email: email.trim(), token: String(code).replace(/\s+/g, '') } });
      const s = sessionDepuis(rep);
      ecrireSession(s);
      return s;
    } catch (e) { derniere = e; if (e.statut === 0) throw e; }
  }
  throw derniere || new ErreurSynchro('Code refusé.');
}
/* retour du lien reçu par e-mail : la session est dans la partie # de l'adresse. Renvoie null, ou { erreur } ou { session } */
export async function sessionDepuisAdresse() {
  const h = location.hash.replace(/^#/, '');
  if (!/(^|&)(access_token|error)=/.test(h)) return null;
  const p = new URLSearchParams(h);
  const nettoyer = () => { try { history.replaceState(null, '', location.pathname + location.search + '#accueil'); } catch (e) { /* ignore */ } };
  if (p.get('error')) { nettoyer(); return { erreur: p.get('error_description') || p.get('error') }; }
  try {
    const u = await appel('/auth/v1/user', { jeton: p.get('access_token') });
    const s = sessionDepuis({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_at: Number(p.get('expires_at')) || undefined, expires_in: Number(p.get('expires_in')) || undefined, user: u });
    ecrireSession(s); nettoyer();
    return { session: s };
  } catch (e) { nettoyer(); return { erreur: e.message }; }
}
/* un jeton valide (rafraîchi s'il va expirer) ; null si la personne n'est pas connectée */
async function jeton() {
  let s = lireSession();
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  try {
    const rep = await appel('/auth/v1/token?grant_type=refresh_token', { methode: 'POST', corps: { refresh_token: s.refresh_token } });
    const n = sessionDepuis(rep); n.derniere = s.derniere; ecrireSession(n); return n;
  } catch (e) {
    if (e.statut >= 400 && e.statut < 500) { deconnecter(); throw new ErreurSynchro('La connexion a expiré : reconnecte-toi.', e.statut); }
    throw e;
  }
}

/* ---------- données ---------- */
async function lireEnLigne(s) {
  const r = await appel('/rest/v1/progression?select=donnees&user_id=eq.' + encodeURIComponent(s.user.id), { jeton: s.access_token });
  return Array.isArray(r) && r[0] && typeof r[0].donnees === 'object' && r[0].donnees ? r[0].donnees : null;
}
async function ecrireEnLigne(s, donnees) {
  await appel('/rest/v1/progression?on_conflict=user_id', {
    methode: 'POST', jeton: s.access_token, entetes: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    corps: { user_id: s.user.id, donnees, mis_a_jour: new Date().toISOString() },
  });
}
export async function effacerEnLigne() {
  const s = await jeton();
  if (!s) throw new ErreurSynchro('Pas connecté.');
  await appel('/rest/v1/progression?user_id=eq.' + encodeURIComponent(s.user.id), { methode: 'DELETE', jeton: s.access_token });
}

const canon = (t) => { try { const tri = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(tri) : Object.fromEntries(Object.keys(v).sort().map((k) => [k, tri(v[k])]))) : v); return JSON.stringify(tri(JSON.parse(t))); } catch (e) { return t; } };
const memes = (a, b) => canon(a) === canon(b);
function lireLocal(cles) {
  const o = {};
  cles.forEach((k) => { try { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } catch (e) { /* ignore */ } });
  return o;
}

/* Après une remise à zéro, les clés en ligne portent sa date (mes-cours-lus@1767300000000) : un appareil resté sur une ancienne version
   du site, qui ne connaît pas la remise à zéro, écrit sous l'ancien nom et ne peut pas faire revenir les anciennes données. */
const nomEnLigne = (k, raz) => (raz && k !== K_RAZ ? k + '@' + raz : k);
function depuisLigne(ligne, cles) {
  const raz = dateRaz(ligne), o = {};
  cles.forEach((k) => { const n = nomEnLigne(k, raz); if (n in ligne) o[k] = ligne[n]; });
  return o;
}
function versLigne(ligne, fusion, cles) {
  const raz = dateRaz(fusion), o = {};
  Object.keys(ligne).forEach((n) => { if (!raz || cles.indexOf(n.split('@')[0]) < 0 || n.endsWith('@' + raz)) o[n] = ligne[n]; });
  Object.keys(fusion).forEach((k) => { o[nomEnLigne(k, raz)] = fusion[k]; });
  return o;
}

/* Fusionne cet appareil et le service.
   appliquer : écrit aussi le résultat sur cet appareil (au chargement de la page) ; une fonction est consultée après la réponse
   du service : la personne a pu commencer un exercice entre-temps ;
   sinon on ne fait qu'envoyer la fusion (la page n'est pas touchée). */
export async function synchroniser(cles, { appliquer = false } = {}) {
  const s = await jeton();
  if (!s) return { connecte: false };
  const locales = lireLocal(cles);
  const ligne = (await lireEnLigne(s)) || {}, distantes = depuisLigne(ligne, cles);
  const fusion = fusionnerTout(locales, distantes, cles);
  /* ce qui est à envoyer : toute clé fusionnée ; ce qui n'était pas lisible en ligne est conservé tel quel */
  const aEnvoyer = versLigne(ligne, fusion, cles);
  const change = Object.keys(fusion).some((k) => !(k in locales) || !memes(locales[k], fusion[k]));
  const pousse = Object.keys(aEnvoyer).some((k) => !(k in ligne) || !memes(ligne[k], aEnvoyer[k]));
  if (pousse) await ecrireEnLigne(s, aEnvoyer);
  const ecrit = change && (typeof appliquer === 'function' ? appliquer() : appliquer);
  if (ecrit) {
    const f = fusionnerTout(lireLocal(cles), distantes, cles);      /* l'appareil a pu changer pendant l'échange */
    Object.keys(f).forEach((k) => { try { localStorage.setItem(k, f[k]); } catch (e) { /* ignore */ } });
  }
  marquerSynchro();
  return { connecte: true, change: !!ecrit, attend: change && !ecrit, pousse };
}
