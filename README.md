# Gamer Master — mise en ligne (gratuit)

Il y a 3 services à créer, dans cet ordre : **Supabase** (comptes + données), **GitHub** (tes fichiers), **Vercel** (le site). Ensuite **Google**.

## 0. Range les fichiers
Dans un dossier sur ton ordinateur, mets tous les fichiers à la racine, **sauf** `check.js` et `page.js` qui vont dans un sous-dossier nommé exactement `api`.

```
index.html  style.css  config.js  app.js  snake.js  monster.js  physics.js
logo.png  apple-touch-icon.png  vercel.json  supabase.sql  robots.txt  sitemap.xml  README.md
api/check.js
api/page.js
```

## 1. Supabase (base de données)
1. supabase.com → New project (gratuit). Note le mot de passe de la base quelque part.
2. **SQL Editor** → New query → colle tout `supabase.sql` → **Run**.
3. **Authentication → Providers → Email** : désactive **« Confirm email »** (sinon personne ne peut s'inscrire, il n'y a pas d'email).
4. **Project Settings → API** : copie **Project URL** et la clé **anon public**.
5. Ouvre `config.js` et remplace les deux valeurs.

> Un projet Supabase gratuit se met en pause après 7 jours sans visite. Un clic dans Supabase le réveille.

## 2. GitHub
1. github.com → **New repository** (nom : `gamer-master`).
2. **Add file → Upload files** → glisse tout le contenu du dossier (le dossier `api` compris) → **Commit changes**.

## 3. Vercel
1. vercel.com → connecte-toi avec GitHub → **Add New → Project** → importe `gamer-master`.
2. Framework Preset : **Other**. Ne change rien d'autre.
3. **Environment Variables** : ajoute `SUPABASE_URL` et `SUPABASE_ANON_KEY` (mêmes valeurs que dans `config.js`).
4. **Deploy**. Tu obtiens une adresse `quelquechose.vercel.app`.

## 4. Deviens opérateur
1. Sur ton site, onglet **Créer un compte** : pseudo `Noln_mry` et ton mot de passe opérateur (fais-le en premier, avant tout le monde). C'est le même compte pour le mode joueur et le mode opérateur.
2. Supabase → SQL Editor → lance :
   `update public.profiles set role = 'operator' where lower(pseudo) = 'noln_mry';`
3. Ensuite, sur la page de connexion, clique **Espace opérateur** (en bas du formulaire), tape seulement le mot de passe : tu arrives dans l'espace opérateur. Le bouton **Mode joueur** te ramène au site, où tu joues avec le pseudo `Noln_mry` ; **Espace opérateur** (en haut) te ramène dans l'espace opérateur.

## 5. Google (référencement)
1. Remplace `TON-SITE.vercel.app` par ta vraie adresse dans `index.html`, `robots.txt` et `sitemap.xml` (partout où elle apparaît, fais « rechercher et remplacer »). Commit sur GitHub : Vercel redéploie tout seul.
2. **search.google.com/search-console** → Add property → **URL prefix** → ton adresse.
3. Méthode **HTML tag** : Google te donne une ligne `<meta name="google-site-verification" ...>`. Dans `index.html`, enlève les `<!--` `-->` autour de la ligne prévue et colle la tienne. Commit, attends le déploiement, clique **Verify**.
4. **Sitemaps** → écris `sitemap.xml` → Submit.
5. **URL inspection** → colle ton adresse → **Request indexing**.
6. Patience : de quelques jours à quelques semaines. Vérifie avec `site:ton-adresse` dans Google.

Pour monter dans Google : un nom de domaine à toi (≈10 €/an, Vercel → Domains), et des liens vers Gamer Master depuis tes autres sites. Attention : comme il faut un compte pour jouer, Google ne voit que la page d'accueil/connexion.

## Mot de passe oublié
- À **chaque connexion**, une fenêtre demande : « Peur d'oublier ton mot de passe ? Donne-toi un indice ou une question à te poser, avec la réponse ». Le joueur peut l'enregistrer ou cliquer **Plus tard**.
- Sur la page de connexion, **Mot de passe oublié ?** : on tape son pseudo, on voit son indice, puis **Voir la réponse**.
- Attention : l'indice et la réponse sont visibles par quiconque connaît le pseudo. Dis aux joueurs de ne jamais y mettre leur mot de passe tel quel.
- Si tu as déjà installé la base, relance `supabase.sql` en entier (sans danger) pour ajouter cette fonction.

## Mode invité
- Sur la page de connexion, **Jouer en invité** : pas de compte, pas de pseudo. Une fenêtre prévient que la progression n'est pas sauvegardée.
- En invité : aucun score envoyé, pas de classement, pas de niveau gardé dans Monster Climb (tout est perdu en rechargeant la page), pas d'astuces, et la langue ne se mémorise pas.
- En invité, le site ne fait **aucun appel à Supabase ni à aucun serveur** : les jeux tournent dans le navigateur. Les sites et pages web sont masqués, et la maintenance ne s'applique pas à l'invité. Si Supabase est en pause, l'invité peut quand même jouer (avant de cliquer sur « Jouer en invité », la page de connexion s'affiche normalement).

## Ce que fait l'opérateur
- **Sites** : ajouter, rendre dispo/indispo, **supprimer**. Chaque clic est noté (qui, quand, le site répond ou non).
- **Pages web** : envoyer des fichiers ou un dossier entier, description courte, dispo/indispo, **supprimer un fichier** (croix) ou toute la page. Elles s'ouvrent sur `/p/nom-de-la-page/`.
- **Astuces de code** : ajouter, activer/désactiver, **supprimer**. Elles s'affichent au chargement des jeux.
- **Joueurs** : langue, dernier jeu, bannir 1 h / 24 h / 7 jours avec motif, débannir.
- **Maintenance** : un bouton, tout le monde voit le serpent dans la cage sauf toi.

## Bon à savoir
- Les pages web envoyées tournent isolées (sécurité) : elles ne peuvent pas lire le compte du joueur, et `localStorage` n'y marche pas. Évite les accents et caractères spéciaux dans les noms de fichiers.
- Pas d'email = pas de « mot de passe oublié ». Si un joueur perd son mot de passe, il faut le changer dans Supabase (Authentication → Users).
- Les scores sont envoyés par le navigateur du joueur : un joueur très motivé peut tricher. La base limite déjà les scores absurdes.
