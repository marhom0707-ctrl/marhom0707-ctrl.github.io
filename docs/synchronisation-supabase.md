# Synchroniser la progression entre appareils (Supabase)

Ce qui est déjà fait dans le site : à la restauration d'un fichier, la progression du fichier est **fusionnée** avec celle de l'appareil (rien n'est effacé, on garde le plus avancé pour chaque élément). C'est cette même fusion qui servira à la synchronisation automatique.

La synchronisation automatique demande de créer un projet Supabase (gratuit) et un compte. Une quinzaine de minutes, une seule fois.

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

Sur les projets Supabase récents, une table créée par SQL n'est pas ouverte automatiquement à l'API : sans les deux lignes suivantes, la connexion marche mais la synchronisation affiche « permission denied for table progression ». À coller aussi, puis **Run** :

```sql
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.progression to authenticated;
```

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

## 5. Créer ton compte (adresse e-mail + mot de passe)

C'est la façon la plus simple quand tu es seul à l'utiliser : tu te connectes avec le même mot de passe sur chaque appareil, une seule fois par appareil (la connexion est ensuite gardée).

1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Saisir ton adresse e-mail et un mot de passe (long, à garder dans un gestionnaire de mots de passe), et **cocher « Auto Confirm User »** pour que Supabase n'envoie aucun e-mail de confirmation.
3. **Create user**.
4. Ensuite, désactiver les inscriptions pour que personne d'autre ne puisse créer de compte : **Authentication → Sign In / Providers**, désactiver **Allow new users to sign up**. Ton compte continue de fonctionner.

## 6. Utiliser la synchronisation

L'adresse du projet et la clé publique sont déjà dans `src/synchro.mjs`. Sur chaque appareil : tableau de bord de l'accueil → **Synchronisation entre appareils** → adresse e-mail et mot de passe → **Se connecter**.

- Au chargement du site, la progression des autres appareils est reprise (la page se recharge une fois si quelque chose a changé).
- Les changements de cet appareil sont envoyés une vingtaine de secondes plus tard, quand la page est cachée et quand le réseau revient.
- Hors ligne, rien ne se perd : l'envoi se fait au retour du réseau.
- Le mot de passe n'est jamais gardé par le site : seule la session l'est (elle se renouvelle toute seule).

## 7. Facultatif : le code par e-mail

Le bouton « Recevoir un code par e-mail à la place » existe pour un appareil où tu n'as pas ton mot de passe. Il demande que les e-mails de Supabase contiennent le code. Si tu veux l'utiliser :

1. **Authentication** → **Email Templates** (ou **Emails**).
2. Ouvrir **Magic Link**, remplacer le contenu par ce qui suit, enregistrer :

```html
<h2>Connexion à Mes cours</h2>
<p>Ton code : <b>{{ .Token }}</b></p>
<p>Ou ouvre ce lien dans ton navigateur : <a href="{{ .ConfirmationURL }}">Se connecter</a></p>
```

Les e-mails gratuits de Supabase sont limités (quelques-uns par heure). Si tu n'utilises que le mot de passe, tu peux ignorer cette étape.

## À savoir

- **Projet en pause** : un projet gratuit est mis en pause après 7 jours sans activité. Rien n'est perdu, il se réactive d'un clic dans le tableau de bord Supabase. Comme la progression reste aussi dans chaque navigateur, le site continue de marcher pendant la pause.
- **Remise à zéro** : une progression effacée sur un appareil peut revenir depuis un autre, puisque la fusion garde le plus avancé. Pour repartir de zéro : effacer la progression sur l'appareil, utiliser le bouton « Effacer la copie en ligne » du bloc « Synchronisation », puis effacer aussi sur les autres appareils.
