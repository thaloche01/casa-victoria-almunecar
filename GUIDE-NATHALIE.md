# Petit Guide de Gestion — Casa Victoria ☀️

Bonjour Nathalie !  
Votre site vitrine a été pensé pour être **aussi simple qu'envoyer un e-mail ou poster une annonce sur Vinted**. Vous n'avez besoin d'aucune connaissance technique : tout se passe dans **deux simples fichiers texte**.

---

## 1. Comment ajouter un nouvel avis voyageur ? (2 minutes)

Quand un voyageur vous laisse un joli commentaire sur Airbnb (ou par e-mail après une location directe) :

1. Ouvrez la page GitHub de votre site (mettez-la en favori !).
2. Cliquez sur le fichier **`avis.txt`**.
3. Cliquez sur le **petit crayon ✏️** en haut à droite (« *Edit this file* »).
4. Copiez-collez ce petit modèle **tout en haut de la liste** (juste sous la ligne `# === LISTE DES AVIS ===`) :

```text
Nom: Sophie
Date: Novembre 2026
Note: 5
Source: Airbnb
Texte: Superbe séjour chez Nathalie, la vue depuis le spa de nage est inoubliable !
---
```

5. Remplacez le prénom, le mois, et collez le vrai commentaire après `Texte:`.
6. Cliquez sur le bouton vert **« Commit changes... »**, puis une deuxième fois sur **« Commit changes »**.

**C'est terminé !** Attendez 1 à 2 minutes, rechargez votre site : le nouvel avis apparaît tout seul en premier !

> **Astuce :** Vous pouvez laisser `Source: Séjour direct` quand l'avis vient d'un locataire qui a réservé en direct avec vous.

---

## 2. Comment changer vos disponibilités, tarifs ou la note Airbnb ?

1. Sur la page GitHub de votre site, cliquez sur le fichier **`tarifs-et-infos.txt`**.
2. Cliquez sur le **petit crayon ✏️** en haut à droite.
3. Modifiez uniquement ce qui est **après les deux-points (`:`)**. Par exemple :
   - Changer le bandeau de disponibilité en haut du site :
     `Disponibilite_FR: Disponible dès le 15 mai 2027 · Semaine ou quinzaine`
   - Mettre à jour un tarif :
     `Tarif_HauteSaison: 1 900 € / semaine`
   - Mettre à jour la note ou le nombre d'avis Airbnb :
     `Note_Airbnb: 4,75`
     `Nombre_Avis_Logement: 15`
4. Cliquez deux fois sur le bouton vert **« Commit changes »**.

---

## 3. Et si vous préférez un tableau Google Sheets ?

Si vous préférez ajouter vos avis dans un petit tableau (comme Excel) plutôt que sur GitHub :
- Demandez à votre neveu de créer un Google Sheet avec 5 colonnes : `Nom | Date | Note | Source | Texte`.
- Une fois relié une seule fois dans `tarifs-et-infos.txt`, il vous suffira d'ajouter une nouvelle ligne dans votre tableau Google Sheets, et le site affichera l'avis tout seul !

---

**En cas de doute :** vous ne pouvez rien casser gravement — GitHub garde toujours l'historique de toutes les versions précédentes et votre neveu peut revenir en arrière en un clic.
