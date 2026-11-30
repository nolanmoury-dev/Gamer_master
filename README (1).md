# Gamer Master — mise en ligne (gratuit)

3 services : **Upstash** (comptes + données), **GitHub** (tes fichiers), **Vercel** (le site). Ensuite **Google**.
Supabase n'est plus utilisé.

## 0. Range les fichiers
```
index.html  style.css  app.js  snake.js  monster.js  physics.js
logo.png  apple-touch-icon.png  vercel.json  robots.txt  sitemap.xml  README.md
api/index.js
api/page.js
lib/redis.js
```
**À supprimer** de ton dépôt si ils existent encore : `config.js`, `supabase.sql`, `api/check.js`.

## 1. Upstash (base de données)
1. upstash.com → **Create Database** (Redis), région Europe.
2. Dans l'onglet **REST API**, copie **UPSTASH_REDIS_REST_URL** et **UPSTASH_REDIS_REST_TOKEN** (le jeton normal, pas « read-only »).
3. Tu peux réutiliser la base de ton autre jeu : toutes les clés de Gamer Master commencent par `gm:`, rien ne se mélange.

## 2. GitHub
Nouveau dépôt `gamer-master`, puis **Add file → Upload files** : glisse tout, dossiers `api` et `lib` compris → **Commit changes**.

## 3. Vercel
1. vercel.com → **Add New → Project** → importe `gamer-master`. Framework Preset : **Other**.
2. **Environment Variables** (3) :
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `OP_PASSWORD` = ton mot de passe opérateur
3. **Deploy** (si tu changes une variable plus tard : Deployments → Redeploy).

## 4. Opérateur
Sur la page de connexion, clique **Espace opérateur** et tape le mot de passe `OP_PASSWORD`. Le compte `Noln_mry` est créé tout seul au premier passage (rien d'autre à faire, plus de SQL). Le pseudo `Noln_mry` est réservé : personne d'autre ne peut le prendre, et il n'a pas d'autre mot de passe.
- **Mode joueur** : tu joues avec le pseudo `Noln_mry`. **Espace opérateur** (en haut) te ramène à la gestion.
- Après 5 mauvais essais, l'accès opérateur est bloqué 15 minutes pour cette connexion internet.

## 5. Google (référencement)
1. Remplace `TON-SITE.vercel.app` par ta vraie adresse dans `index.html`, `robots.txt` et `sitemap.xml` (rechercher et remplacer). Commit : Vercel redéploie tout seul.
2. **search.google.com/search-console** → Add property → **URL prefix** → ton adresse.
3. Méthode **HTML tag** : dans `index.html`, enlève les `<!--` `-->` autour de la ligne prévue et colle ta balise `google-site-verification`. Commit, attends le déploiement, clique **Verify**.
4. **Sitemaps** → `sitemap.xml` → Submit. Puis **URL inspection** → ton adresse → **Request indexing**.
5. Patience : de quelques jours à quelques semaines (`site:ton-adresse` dans Google pour vérifier). Comme il faut un compte pour jouer, Google ne voit que la page d'accueil/connexion.

## Mot de passe oublié
- À **chaque connexion**, une fenêtre propose de saisir un indice ou une question, avec la réponse. Le joueur peut cliquer **Plus tard**.
- Sur la page de connexion, **Mot de passe oublié ?** : pseudo → indice → **Voir la réponse**. Limité à 15 essais par 10 minutes et par connexion internet.
- Attention : indice et réponse sont visibles par quiconque connaît le pseudo. Les joueurs ne doivent jamais y mettre leur mot de passe tel quel.
- Si un joueur perd tout : il n'y a pas de récupération automatique. Il peut recréer un compte avec un autre pseudo (ou tu supprimes sa clé `gm:user:<pseudo>` dans Upstash → Data Browser).

## Mode invité
- **Jouer en invité** : pas de compte. Une fenêtre prévient que la progression n'est pas sauvegardée.
- Aucun appel au serveur en invité : pas de score, pas de classement, pas de niveau gardé, pas de sites/pages, la maintenance ne s'applique pas. Recharger la page efface tout.

## Ce que fait l'opérateur
- **Sites** : ajouter, rendre dispo/indispo, supprimer. Chaque clic est noté (qui, quand, le site répond ou non).
- **Pages web** : envoyer des fichiers ou un dossier, description courte, dispo/indispo, supprimer un fichier ou toute la page. Elles s'ouvrent sur `/p/nom-de-la-page/`. **650 Ko maximum par fichier** (les fichiers sont stockés dans Upstash).
- **Astuces de code** : ajouter, activer/désactiver, supprimer (affichées au chargement des jeux).
- **Joueurs** : langue, dernier jeu, bannir 1 h / 24 h / 7 jours avec motif, débannir.
- **Maintenance** : un bouton, tout le monde voit le serpent dans la cage sauf l'opérateur.

## Bon à savoir
- Les pages web envoyées tournent isolées : elles ne peuvent pas lire le compte du joueur, et `localStorage` n'y marche pas. Évite les accents et caractères spéciaux dans les noms de fichiers.
- Quota gratuit Upstash : un nombre de commandes par mois. Chaque joueur connecté en génère environ 90 par heure d'onglet ouvert (vérification toutes les 2 minutes, mise en pause quand l'onglet est caché). Vérifie ton usage dans le tableau de bord Upstash.
- Les scores sont envoyés par le navigateur : un joueur motivé peut tricher. Le serveur refuse déjà les scores absurdes (au-delà de 100 000).
- Les mots de passe sont chiffrés (scrypt) ; l'opérateur ne peut pas les lire.
