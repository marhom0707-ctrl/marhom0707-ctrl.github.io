# Synchroniser la progression entre appareils (Supabase)

Ce qui est déjà fait dans le site : à la restauration d'un fichier, la progression du fichier est **fusionnée** avec celle de l'appareil (rien n'est effacé, on garde le plus avancé pour chaque élément). C'est cette même fusion qui servira à la synchronisation automatique.

Ce qui reste à faire pour la synchronisation automatique : créer un projet Supabase (gratuit), puis donner deux informations publiques au site. Une quinzaine de minutes, une seule fois.

## 1. Créer le projet

1. Aller sur `https://supabase.com`, cliquer **Start your project**, se connecter avec GitHub (le plus simple).
2. **New project** : choisir un nom (par exemple `mes-cours`), inventer un mot de passe de base de données (à garder dans un gestionnaire de mots de passe, le site n'en a pas besoin), choisir la région la plus proche (West EU, Paris si proposée), offre **Free**.
3. Attendre deux minutes que le projet soit prêt.

## 2. Créer la table

1. Menu de gauche : **SQL Editor** → **New query**.
2. Coller ceci, puis **Run** :

```sql
create table public.progression (
  user_id uuid primary key references auth.users(id) on delete cascade,
  donnees jsonb not null default '{}'::jsonb,
  mis_a_jour timestamptz not null default now()
);

alter table public.progression enable row level security;

create policy "lire sa progression" on public.progression
  for select using (auth.uid() = user_id);
create policy "créer sa progression" on public.progression
  for insert with check (auth.uid() = user_id);
create policy "modifier sa progression" on public.progression
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "supprimer sa progression" on public.progression
  for delete using (auth.uid() = user_id);
```

Si la table existe déjà (créée avec l'ancienne version de ce guide), il suffit d'ajouter la règle de suppression :

```sql
create policy "supprimer sa progression" on public.progression
  for delete using (auth.uid() = user_id);
```

Ces règles font que chaque personne connectée ne voit et ne modifie que sa propre ligne.

## 3. Autoriser l'adresse du site

1. **Authentication** → **URL Configuration**.
2. **Site URL** : `https://marhom0707-ctrl.github.io`
3. **Redirect URLs** : ajouter `https://marhom0707-ctrl.github.io/` et, pour les essais en local, `http://localhost:4321/`.
4. **Save**.

La connexion se fera par un lien reçu par e-mail : pas de mot de passe à retenir. C'est déjà activé par défaut.

## 4. Récupérer les deux informations à donner au site

**Project Settings** (roue dentée) → **API** (ou **API Keys**) :

- **Project URL** : de la forme `https://xxxxxxxx.supabase.co`
- **Clé publique** : celle appelée `anon` / `public` (ou `publishable`).

Ces deux valeurs sont faites pour être publiques : elles peuvent être écrites dans le code du site, la sécurité vient des règles de l'étape 2.

**À ne jamais copier ni envoyer** : la clé `service_role` (ou `secret`), le mot de passe de la base, ni aucun mot de passe de ton compte.

## 5. Le code par e-mail (modèles de message)

Sur un téléphone, le site installé et le navigateur ne partagent pas leur connexion : un lien ouvert depuis l'e-mail se connecterait dans le navigateur, pas dans l'application installée. Le site propose donc de taper un **code à six chiffres**, et il faut que l'e-mail le contienne.

1. **Authentication** → **Email Templates** (ou **Emails**).
2. Ouvrir **Magic Link**, remplacer le contenu par ce qui suit, enregistrer :

```html
<h2>Connexion à Mes cours</h2>
<p>Ton code : <b>{{ .Token }}</b></p>
<p>Ou ouvre ce lien dans ton navigateur : <a href="{{ .ConfirmationURL }}">Se connecter</a></p>
```

3. Faire exactement la même chose pour **Confirm signup** (c'est ce modèle qui est envoyé la toute première fois).

Les e-mails gratuits de Supabase sont limités (quelques-uns par heure) : si le code n'arrive pas, attendre un peu plutôt que de redemander plusieurs fois, et regarder dans les courriers indésirables.

## 6. Utiliser la synchronisation

L'adresse du projet et la clé publique sont déjà dans `src/synchro.mjs`. Sur chaque appareil : tableau de bord de l'accueil → **Synchronisation entre appareils** → saisir l'adresse e-mail → **Recevoir un code** → taper le code → **Valider**.

- Au chargement du site, la progression des autres appareils est reprise (la page se recharge une fois si quelque chose a changé).
- Les changements de cet appareil sont envoyés une vingtaine de secondes plus tard, quand la page est cachée et quand le réseau revient.
- Hors ligne, rien ne se perd : l'envoi se fait au retour du réseau.

## À savoir

- **Projet en pause** : un projet gratuit est mis en pause après 7 jours sans activité. Rien n'est perdu, il se réactive d'un clic dans le tableau de bord Supabase. Comme la progression reste aussi dans chaque navigateur, le site continue de marcher pendant la pause.
- **Personne d'autre ne doit pouvoir s'inscrire** : une fois ton compte créé, aller dans **Authentication → Sign In / Providers** et désactiver **Allow new users to sign up**.
- **Remise à zéro** : une progression effacée sur un appareil peut revenir depuis un autre, puisque la fusion garde le plus avancé. Pour repartir de zéro : effacer la progression sur l'appareil, utiliser le bouton « Effacer la copie en ligne » du bloc « Synchronisation », puis effacer aussi sur les autres appareils.
