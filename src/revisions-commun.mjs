/* Ce que le tableau de bord et « Explique avec tes mots » partagent : stockage, dates, libellés. */
import { ecart } from './memoire.mjs';

export const K_CARTES = 'mes-cours-cartes';    /* { idCarte: carte } : voir memoire.mjs */
export const K_REGL = 'mes-cours-reglages';    /* { nouvelles, retention, ordre, choix, tout: { cours: true }, intro: { d, n } } */
export const NOTES = ['À revoir', 'Difficile', 'Moyen', 'Facile'];

export function lire(cle, defaut) {
  try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; }
}
export function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* ignore */ } }
export function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* jour local, AAAA-MM-JJ */
export function aujourdhui() {
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
export function quand(s) {
  const n = ecart(aujourdhui(), s);
  if (n <= 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n < 7) return 'dans ' + n + ' jours';
  const p = s.split('-');
  return 'le ' + (+p[2]) + '/' + (+p[1]) + (p[0] !== aujourdhui().slice(0, 4) && n > 180 ? '/' + p[0] : '');
}
export function libelleIntervalle(i) {
  if (i <= 1) return 'demain';
  if (i < 60) return i + ' j';
  return i >= 360 ? '1 an' : Math.round(i / 30) + ' mois';
}
