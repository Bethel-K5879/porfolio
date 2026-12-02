# Portfolio — Linsogui Bethel KONATE

Site statique (HTML, CSS, JavaScript natif), sans étape de build ni dépendance. Prêt pour Vercel.

## Contenu

- `index.html` : la page (profil, expérience, mémoire, compétences, formation, contact)
- `style.css` : styles, thèmes clair et sombre, responsive
- `script.js` : effets et interactions
- `assets/photo.jpg` : ta photo (extraite de ton CV)
- `assets/CV_Linsogui_Bethel_KONATE.pdf` : bouton « Télécharger mon CV »
- `404.html`, `robots.txt` : page d'erreur et consignes pour les moteurs de recherche
- `vercel.json` : en-têtes de sécurité (CSP, etc.) et cache

## Effets

- Fond animé de courbes de marché dans le hero, avec un halo qui suit le pointeur
- Phrase d'accroche qui s'écrit, nom au dégradé animé, anneau animé autour de la photo
- Compteurs, bandeau défilant de mots-clés, barre de progression de lecture
- Apparition progressive des sections, cartes de compétences avec halo et légère inclinaison
- Bouton de thème clair/sombre (mémorisé), lien actif dans le menu
- Tout est désactivé automatiquement pour les visiteurs qui ont réglé « réduire les animations »

## Optimisations

- SEO : balises meta, Open Graph, données structurées (schema.org Person), `robots.txt`
- Accessibilité : lien d'évitement, focus visible, contrastes vérifiés dans les deux thèmes, animations décoratives masquées aux lecteurs d'écran
- Performance : aucun framework, image précalculée en 600 px, polices en `display=swap`, cache configuré
- Sécurité : Content-Security-Policy stricte, pas de script ni de style inline

## Déployer sur Vercel

**Option 1 : CLI**

```bash
npm i -g vercel
cd portfolio
vercel --prod
```

À la question « Framework preset », choisir **Other**. Aucune commande de build, dossier de sortie : `.`

**Option 2 : via GitHub**

1. Crée un dépôt GitHub et pousse le contenu du dossier `portfolio`.
2. Sur vercel.com, **Add New → Project**, importe le dépôt.
3. Framework : **Other**, laisse build et output vides, puis **Deploy**.

## Personnaliser

- Textes : `index.html`. Les mots de la phrase qui s'écrit sont dans l'attribut `data-words`.
- Couleurs : variables en haut de `style.css`.
- Domaine personnalisé : Vercel → Settings → Domains. Une fois le domaine choisi, remplace `assets/photo.jpg` par l'URL complète dans `og:image` pour l'aperçu sur les réseaux sociaux.
