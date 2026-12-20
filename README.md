# Casa Victoria Almuñécar — Site Vitrine Statique (FR / EN / ES)

Site vitrine clé en main, **100 % statique** (zéro build, zéro dépendance serveur, zéro base de données), conçu pour :
- Mettre en valeur **Casa Victoria** (115 m², terrasse panoramique 250 m², spa de nage Hydropool, véranda marocaine 2026, verger 2 500 m², vidéo drone YouTube).
- **Favoriser la réservation en direct** (devis pré-rempli e-mail / WhatsApp / Formspree) tout en gardant **Airbnb bien visible comme preuve sociale**.
- Permettre à Nathalie de mettre à jour ses avis, tarifs et disponibilités en 2 clics via **`avis.txt`** et **`tarifs-et-infos.txt`** (ou via Google Sheets).

---

## Structure du dossier

```text
casa-victoria-almunecar/
├── index.html               # Page vitrine (SEO + OpenGraph + JSON-LD VacationRental)
├── avis.txt                 # ★ Fichier texte ultra-simple pour ajouter/modifier les avis
├── tarifs-et-infos.txt      # ★ Config globale : tarifs, dispos, e-mail, WhatsApp, liens, Google Sheet
├── GUIDE-NATHALIE.md        # Guide sans jargon à remettre à Nathalie
├── .nojekyll                # Accélère le déploiement sur GitHub Pages
├── css/
│   └── style.css            # Design responsive méditerranéen (Terracotta / Cobalt / Crème)
├── js/
│   ├── i18n.js              # Traductions complètes FR (défaut) / EN / ES
│   ├── data-loader.js       # Charge tarifs-et-infos.txt, avis.txt ou Google Sheets CSV (+ fallback local)
│   └── app.js               # Galerie filtrable, Lightbox clavier/tactile, vidéo drone, devis direct
└── assets/
    ├── favicon.svg
    └── images/              # 17 photos HD locales triées (indépendantes de Facebook/Airbnb)
```

---

## Checklist avant mise en ligne (2 minutes)

Ouvrez [`tarifs-et-infos.txt`](tarifs-et-infos.txt) et personnalisez si besoin :
1. **`Formspree_URL`** : déjà configuré pour envoyer les demandes du formulaire directement par e-mail sans exposer l'adresse de contact publiquement.
2. **`WhatsApp_Numero`** *(optionnel)* : numéro au format international sans `+` ni espaces (ex. `33612345678` ou `34612345678`). Dès qu'il est renseigné, un bouton vert **« Envoyer par WhatsApp »** apparaît automatiquement sur le formulaire !
3. **`Email_Contact`** *(optionnel)* : laissez vide tant que Formspree est actif ; si renseigné, sert de repli `mailto:` en cas d'indisponibilité du formulaire.
4. **Tarifs indicatifs** : ajustez `Tarif_BasseSaison`, `Tarif_MoyenneSaison`, `Tarif_HauteSaison`, `Tarif_HorsSaisonMois`.

---

## Déploiement Option 1 (Recommandée) : GitHub Pages + Nom de domaine

**100 % gratuit, HTTPS automatique, ultra-rapide, et Nathalie peut éditer `avis.txt` directement depuis l'interface web de GitHub.**

1. Créez un dépôt public GitHub (ex. `casa-victoria-almunecar`) et poussez tout le contenu de ce dossier sur la branche `main`.
2. Dans **Settings → Pages** :
   - Source : **Deploy from a branch**
   - Branch : `main` / `/ (root)` → **Save**.
3. Le site est en ligne en ~1 minute à `https://<utilisateur>.github.io/casa-victoria-almunecar/`.
4. **Brancher votre nom de domaine** (ex. `casavictoria-almunecar.com`) :
   - Dans **Settings → Pages → Custom domain**, saisissez votre domaine et cochez **Enforce HTTPS**.
   - Chez votre registrar DNS (OVH, Cloudflare, Gandi, etc.), ajoutez les 4 enregistrements `A` GitHub Pages sur `@` :
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - Et un enregistrement `CNAME` pour `www` pointant vers `<utilisateur>.github.io`.
5. **Inviter Nathalie** : dans **Settings → Collaborators**, ajoutez le compte GitHub de Nathalie pour qu'elle puisse cliquer sur le crayon ✏️ dans `avis.txt` et `tarifs-et-infos.txt`.

---

## Déploiement Option 2 : Auto-hébergement (Freebox / Nginx / Apache)

Le site n'utilise que des chemins relatifs (`css/style.css`, `assets/images/...`, `avis.txt`). Il suffit de copier le dossier dans la racine web de votre serveur (ex. `/var/www/casa-victoria`) :

```nginx
server {
    listen 80;
    server_name casavictoria-almunecar.com www.casavictoria-almunecar.com;
    root /var/www/casa-victoria;
    index index.html;

    location ~* \.(txt)$ {
        add_header Cache-Control "no-cache";
    }
}
```

---

## Option Google Sheets pour les avis (facultatif)

Si Nathalie préfère un tableur Google Sheets à `avis.txt` :
1. Créez un Google Sheet avec en ligne 1 : `Nom`, `Date`, `Note`, `Source`, `Texte`.
2. Allez dans **Fichier → Partager → Publier sur le Web**, choisissez la feuille et le format **Valeurs séparées par des virgules (.csv)**, puis publiez.
3. Copiez le lien `.csv` généré et collez-le dans `tarifs-et-infos.txt` après `GoogleSheet_Avis_CSV:`.
4. Le site chargera automatiquement les avis en direct depuis Google Sheets (et basculera automatiquement sur `avis.txt` en cas de panne).
