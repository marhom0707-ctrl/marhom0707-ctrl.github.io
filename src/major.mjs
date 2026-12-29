/* Major System : les mots et les images de la table, partagés par les exercices de la page et les révisions. */
export const WORDS = ['seau','daim','nain','mont','riz','lion','chat','quille','phô','boa',
  'tasse','tête','tonneau','diamant','Thor','télé','donjon','tank','dauphin','dab',
  'nazi','natto','nián','nem','noir','nouille','nuage','nougat','navet','nappe',
  'maison','mouton','moine','momie','Mario','moulin','mouche','maki','mauve','map',
  'rose','râteau','rune','romain','rire','rallye','ruche','requin','ravin','robot',
  'lasso','lutin','lune','lama','lard','lilas','luge','lac','lave','lapin',
  'shisa','château','chinois','chameau','charriot','chalet','chichi','jonque','Shiva','chapeau',
  'caisse','couteau','canon','camion','cœur','koala','cage','coca','café','guêpe',
  'fusée','photo','veine','fumée','forêt','filet','vache','phoque','fève','vape',
  'poisson','bateau','panneau','pomme','poire','poulet','pêche','bague','pavé','bambou'];
/* pas d'image dans le PDF pour 83 et 90 ; le drapeau du 20 n'est pas repris sur la page */
export const NOIMG = { 20: 1, 83: 1, 90: 1 };
export const CENT = ['Stitch', 'Titi', 'Nemo', 'Mulan', 'Ratatouille', 'Luigi', 'Chat Potté', 'Kirikou', 'Flash McQueen', 'Peter Pan'];
export const MILL = [
  { w: 'un supermarché', e: '🛒' }, { w: 'un désert', e: '🏜️' }, { w: 'les nuages', e: '☁️' }, { w: 'une montagne', e: '⛰️' },
  { w: 'la rue', e: '🛣️' }, { w: 'la Lune', e: '🌙' }, { w: 'la jungle', e: '🌴' }, { w: 'la cuisine', e: '🍳' },
  { w: 'un volcan', e: '🌋' }, { w: 'la plage', e: '🏖️' }
];
export const imageDe = (n) => 'img/' + String(n).padStart(2, '0') + '.jpg';

/* Une note donnée dans les révisions compte aussi dans le compteur de la page : oubli 0, hésitation ½, su 1.
   cle : '47', 'c3' (centaine) ou 'k3' (millier). majorsystem.js et majorsystem2.js écoutent cet événement. */
export const EVENEMENT = 'major:note';
export function compter(cle, note) {
  document.dispatchEvent(new CustomEvent(EVENEMENT, { detail: { cle, points: [0, 0.5, 1, 1][note] } }));
}
