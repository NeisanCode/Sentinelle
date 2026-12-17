# PROMPT COMPLET — CONCEPTION FIGMA DU PORTAIL ADMINISTRATEUR SENTINEL (v3.0)

## 0. CONTEXTE ET OBJECTIF

Tu dois concevoir dans Figma l'ensemble de l'interface du portail administrateur de **SENTINEL**, une plateforme de supervision de présence et de sécurité reposant notamment sur la reconnaissance biométrique, la gestion des caméras, les alertes, l'évaluation de la qualité de reconnaissance et la conformité.

L'objectif est de produire une interface professionnelle, moderne, cohérente, exploitable par une équipe de développement Next.js et suffisamment détaillée pour servir de référence à l'implémentation frontend.

Il ne s'agit pas de créer un simple dashboard SaaS générique.

L'interface doit refléter un véritable système de supervision technique et administrative.

### Principes fondamentaux

- Un seul Design System maître : shadcn/ui.
- Une seule identité visuelle : SENTINEL.
- Un AppShell partagé par toutes les pages.
- Des composants réutilisables et correctement organisés.
- Des interfaces adaptées aux données techniques et métier.
- Des interactions et états clairement représentés.
- Une hiérarchie visuelle permettant de comprendre rapidement les situations critiques.

Langue de l'interface : **Français**.

---

# 1. RESSOURCES FIGMA ET DESIGN SYSTEM

## 1.1 Design System maître : shadcn/ui

Utiliser comme bibliothèque principale :

**Obra shadcn/ui Community Edition**

https://www.figma.com/community/file/1514746685758799870/

Documentation officielle shadcn/ui :

https://ui.shadcn.com/docs/figma

Cette bibliothèque constitue la source unique de vérité pour les primitives UI.

Ne pas créer de nouvelles versions de composants déjà disponibles dans cette bibliothèque.

Composants à réutiliser :

- Button
- Badge
- Card
- Table
- Input
- Textarea
- Select
- Combobox
- Switch
- Checkbox
- Radio Group
- Tabs
- Dialog
- Sheet
- Alert
- Tooltip
- Dropdown Menu
- Popover
- Pagination
- Breadcrumb
- Avatar
- Skeleton
- Toast
- Calendar
- Date Picker
- Progress

Adapter les couleurs, typographies, rayons et variantes aux tokens SENTINEL.

## 1.2 Templates de référence complémentaires

Les templates suivants servent exclusivement de références de composition et d'expérience utilisateur.

Ils ne constituent pas des Design Systems supplémentaires.

### A. Administration et Dashboard

**Themesberg – Figma Admin Dashboard**

https://www.figma.com/file/302GJH45U1PrjA0ifcVVl1/Figma-Admin-Dashboard-(Free-Version)-v1.0.0?node-id=15%3A858

Utilisation :
- Organisation des dashboards.
- Sidebar et navigation.
- Tableaux administratifs.
- Formulaires.
- Cartes statistiques.
- Gestion des utilisateurs.

### B. Dashboard analytique

**Figma Dashboard Templates**

https://www.figma.com/templates/dashboard-designs/

Utilisation :
- Visualisation des indicateurs.
- Graphiques temporels.
- Répartition des statistiques.
- Comparaison des métriques.
- Organisation des informations analytiques.

### C. Observabilité et supervision

**Grafana : https://grafana.com/**

Utilisation comme référence fonctionnelle et visuelle :
- Monitoring CPU, RAM et stockage.
- Graphiques de latence.
- Disponibilité des services.
- Historique des incidents.
- Surveillance des pipelines.

### D. Templates spécialisés à rechercher

Avant de concevoir les modules spécialisés, recherche dans Figma Community les ressources suivantes :

1. CCTV / Video Surveillance Dashboard.
2. AI Model Monitoring / ML Evaluation Dashboard.
3. Security Operations / SIEM Dashboard.
4. Audit Log / Access Control / RBAC Dashboard.

Mots-clés de recherche :
- CCTV Dashboard
- Video Surveillance UI
- AI Monitoring Dashboard
- Model Evaluation UI
- SIEM Dashboard
- Security Operations Center
- Audit Log Dashboard
- Access Control Dashboard

Pour chaque ressource retenue :
- Vérifier que le fichier existe réellement.
- Vérifier qu'il est accessible.
- Vérifier les conditions de duplication et d'utilisation.
- Privilégier les ressources gratuites.
- Ne jamais inventer une URL ou un fileKey.
- Enregistrer les liens exacts des ressources retenues dans une section dédiée du fichier Figma.

Si aucun template spécialisé pertinent n'est disponible, utiliser les composants shadcn/ui et concevoir le bloc directement.

## 1.3 Règle absolue de cohérence

Tous les écrans doivent conserver la même identité SENTINEL.

Il est interdit de :
- Mélanger les styles visuels des templates.
- Introduire de nouvelles couleurs sans justification.
- Importer des composants avec des styles incompatibles.
- Utiliser des bibliothèques UI concurrentes.
- Recréer inutilement les composants déjà disponibles dans shadcn/ui.

Les templates servent à inspirer les compositions, jamais à imposer leur identité graphique.

---

# 2. DIRECTION ARTISTIQUE SENTINEL

## 2.1 Identité générale

Créer une interface administrative :

- Professionnelle.
- Moderne.
- Sobre.
- Technique.
- Lisible.
- Inspirée des plateformes de supervision et des applications SaaS professionnelles.

Éviter :
- Les dégradés décoratifs excessifs.
- Les effets Glassmorphism.
- Les ombres trop prononcées.
- Les cartes inutilement arrondies.
- Les couleurs fluorescentes.
- Les dashboards surchargés.
- Les graphiques décoratifs sans utilité métier.

L'interface doit être dense sans devenir difficile à lire.

## 2.2 Design Tokens

Créer une page dédiée aux variables et styles.

### Couleurs

| Token | Valeur |
|---|---|
| bg/canvas | #F8FAFC |
| bg/surface | #FFFFFF |
| bg/sidebar | #0F172A |
| border/default | #E2E8F0 |
| text/primary | #0F172A |
| text/secondary | #475569 |
| text/muted | #64748B |
| accent/primary | #2563EB |

### Couleurs des statuts

**Success**
- Couleur : #10B981
- Background : #ECFDF5
- Texte : #065F46

Utilisation :
- confirmed
- caméra disponible
- consentement signé
- service actif

**Warning**
- Couleur : #F59E0B
- Background : #FFFBEB
- Texte : #92400E

Utilisation :
- provisional
- to_verify
- latence proche du seuil
- mode dégradé
- consentement en attente

**Danger**
- Couleur : #EF4444
- Background : #FEF2F2
- Texte : #991B1B

Utilisation :
- unknown
- alerte ouverte
- incident actif
- latence supérieure à 2 secondes
- compte verrouillé
- consentement retiré

**Neutral**
- Couleur : #64748B
- Background : #F1F5F9
- Texte : #334155

Utilisation :
- indisponible
- non validée
- session_test
- désactivé

Ne pas utiliser uniquement les couleurs pour transmettre les statuts. Toujours ajouter un libellé explicite.

## 2.3 Typographie

Police principale : Inter.

| Élément | Style |
|---|---|
| H1 | 24px Bold |
| H2 | 18px SemiBold |
| H3 | 16px SemiBold |
| Body | 14px Regular |
| Small | 12px Regular |
| KPI | 28px Bold |
| Code technique | 12px Monospace |

Utiliser des chiffres tabulaires pour les métriques.

## 2.4 Rayons et bordures

- Cartes : 12px.
- Inputs et boutons : 8px.
- Badges : 9999px.
- Bordures : 1px solid #E2E8F0.
- Ombres discrètes uniquement lorsque nécessaires.

## 2.5 Iconographie

Utiliser exclusivement Lucide Icons.

https://lucide.dev/icons/

Conserver une taille cohérente :
- Navigation : 18–20px.
- Actions : 16px.
- Indicateurs : 16px.

---

# 3. ARCHITECTURE GLOBALE DU FICHIER FIGMA

Créer exactement **13 pages Figma** :

00 - Design System
01 - Dashboard
02 - Qualité
03 - Caméras & zones
04 - Seuils
05 - Utilisateurs
06 - Consentements
07 - Enrôlements
08 - Alertes
09 - Audit
10 - Rapports
11 - Système
12 - Conformité

Les pages 01 à 12 correspondent aux 12 modules administratifs de l'application.

Organiser clairement les calques, composants, variantes et sections.

Utiliser Auto Layout pour tous les composants et layouts lorsque pertinent.

Créer des composants avec des noms explicites :

- AppShell
- Sidebar
- Topbar
- KPICard
- StatusBadge
- DataTable
- FilterBar
- ChartCard
- AlertBanner
- EmptyState
- LoadingState
- ErrorState
- ConfirmationDialog
- DetailDrawer
- FormSection

Utiliser des propriétés et variantes Figma pour les composants réutilisables.

---

# 4. APP SHELL — STRUCTURE COMMUNE

Créer un AppShell unique utilisé par les 12 modules.

## 4.1 Résolution

Frame principale :
- Desktop : 1440 × 1024 px.
- Grille : 12 colonnes.
- Gouttière : 24px.
- Marges de contenu : 32px.
- Sidebar fixe : 260px.
- Topbar : 64px.

La zone principale doit être scrollable indépendamment de la navigation.

Prévoir également une adaptation responsive pour les écrans de largeur inférieure.

## 4.2 Sidebar

Fond : #0F172A.

Contenu :

**En-tête**
- Logo SENTINEL.
- Sous-titre : Administration.

**Section 1 — Vue générale**
1. Dashboard.

**Section 2 — Supervision**
2. Qualité.
3. Caméras & zones.
4. Seuils.
5. Alertes.
6. Système.

**Section 3 — Administration**
7. Utilisateurs.
8. Consentements.
9. Enrôlements.
10. Audit.
11. Rapports.
12. Conformité.

Chaque entrée doit comporter :
- Une icône Lucide.
- Un libellé.
- Un état actif clairement identifiable.

Prévoir éventuellement un badge numérique pour les alertes ouvertes.

**Bas de sidebar**
- Indicateur BIOMETRIE_REELLE.
- Statut Actif ou Inactif / Simulation.
- Profil administrateur.
- Nom et rôle.
- Menu de profil.

Ne jamais présenter la biométrie réelle comme active si le système est en simulation.

## 4.3 Topbar

Fond blanc.

Contenu :
- Breadcrumb.
- Titre de la page.
- Alerte de mode dégradé si nécessaire.
- Horloge locale Africa/Brazzaville.
- Bouton de rafraîchissement.
- Avatar administrateur.

Afficher une date et une heure cohérentes dans les exemples.

Les horodatages de la base sont stockés en UTC et affichés dans le fuseau local.

---

# 5. GARDE-FOUS MÉTIER ET CONFORMITÉ

Ces règles sont obligatoires sur l'ensemble des écrans.

## 5.1 Décision humaine

Aucune sanction automatique, qu'elle soit :
- Scolaire.
- Financière.
- Disciplinaire.

Aucune ouverture ou fermeture automatique de porte ou de barrière.

Le système doit uniquement signaler les situations nécessitant une intervention.

Employer :
- « Personne non reconnue ».
- « Détection à vérifier ».
- « Vérification humaine requise ».

Ne jamais employer « Intrus confirmé » pour une simple détection inconnue.

## 5.2 États métier

Représenter distinctement :

- confirmed
- provisional
- to_verify
- unknown
- indisponible
- non validée
- session_test

Ne pas fusionner ces états.

## 5.3 Sessions de test

Les sessions_test doivent :
- Être clairement identifiées.
- Être séparées des données de production.
- Être exclues des statistiques de présence réelles.
- Utiliser des volontaires consentants.
- Permettre d'afficher les résultats par condition de test.

## 5.4 Conformité biométrique

Respecter les exigences métier associées à la loi n°29-2019.

Afficher clairement :
- L'autorisation préalable requise.
- Le statut de BIOMETRIE_REELLE.
- Le statut du consentement.
- L'alternative non biométrique.

La signature du consentement ne suffit pas, à elle seule, à autoriser le traitement biométrique.

L'utilisation réelle de la biométrie doit être conditionnée à la validation des autorisations nécessaires et du drapeau BIOMETRIE_REELLE.

Prévoir systématiquement l'alternative :

« Carte QR + contrôle manuel »

Cette alternative ne doit entraîner aucune pénalité.

Tout retrait de consentement doit être représenté avec son processus de suppression de l'embedding biométrique.

La synchronisation avec l'application scolaire est en lecture seule, sauf autorisation explicite.

Ne pas présenter une interface comme juridiquement conforme simplement parce qu'elle affiche ces contrôles. La validation juridique doit rester distincte.

---

# 6. DÉTAIL DES 12 MODULES ADMINISTRATIFS

## PAGE 00 — DESIGN SYSTEM

Créer une bibliothèque complète contenant :

### Foundations
- Couleurs.
- Typographies.
- Espacements.
- Rayons.
- Ombres.
- Grille.
- Variables.

### Components
- Buttons.
- Badges.
- Inputs.
- Selects.
- Switches.
- Cards.
- Tables.
- Tabs.
- Dialogs.
- Drawers.
- Alerts.
- Tooltips.
- Dropdowns.
- Pagination.
- Avatars.
- Progress bars.

### SENTINEL Components

Créer des composants métier :

**KPICard**
- Label.
- Valeur.
- Icône.
- Évolution facultative.
- Description.
- État.

**StatusBadge**
- confirmed.
- provisional.
- to_verify.
- unknown.
- indisponible.
- non validée.
- session_test.

**CameraStatus**
- Disponible.
- Indisponible.
- Dégradée.
- Désactivée.

**AlertBanner**
- Success.
- Warning.
- Danger.
- Neutral.

**ChartCard**
- Titre.
- Description.
- Graphique.
- Légende.
- Période.

**DataTable**
- En-tête.
- Tri.
- Filtres.
- Pagination.
- Actions.
- États vides et chargement.

Créer également AppShell, Sidebar et Topbar.

---

## PAGE 01 — DASHBOARD (/)

Objectif : fournir une vue synthétique de l'ensemble de la plateforme.

### KPIs

Créer 5 cartes :

1. Étudiants enrôlés.
2. Étudiants non enrôlés.
3. Taux de reconnaissance du jour.
4. Alertes ouvertes.
5. Caméras disponibles.

Afficher également un indicateur de conformité globale, sans le confondre avec les cinq KPIs.

### Graphiques

**Graphique 1 : Qualité de reconnaissance**
- Répartition par caméra.
- Évolution par heure.
- Comparaison des performances.

**Graphique 2 : Confiance moyenne**
- Conditions de luminosité.
- Chapeaux.
- Lunettes.
- Masques.

### Tableaux

**Incidents récents**
- Service.
- Type d'incident.
- Durée.
- Statut.
- Lien vers /systeme.

**Journal d'audit récent**
- Utilisateur.
- Action.
- Ressource.
- Horodatage.
- Lien vers /audit.

Prévoir les états :
- Loading.
- Error.
- Empty.
- Refreshing.

---

## PAGE 02 — QUALITÉ (/qualite)

Objectif : surveiller les performances du moteur de reconnaissance.

### Indicateurs

- Taux global de reconnaissance.
- Taux par caméra.
- Fausses acceptations.
- Faux rejets.
- Fausses alertes.
- Nombre de détections à vérifier.

Afficher les objectifs :
- Reconnaissances correctes : ≥ 95 %.
- Fausses acceptations : < 1 %.

Distinguer clairement les métriques calculées et les objectifs.

Ne pas assimiler le taux de reconnaissance au taux de faux rejets.

### Graphiques

- Confiance moyenne par caméra.
- Confiance moyenne par heure.
- Confiance selon les conditions de luminosité.
- Impact des chapeaux.
- Impact des lunettes.
- Impact des masques.
- Impact de la foule.

### Onglets

**A. File « À vérifier »**
- Détections sous le seuil.
- Identifiant de détection.
- Caméra.
- Horodatage.
- Niveau de confiance.
- Motif.
- Action de vérification humaine.

**B. Sessions de test**
- Création d'une session.
- Identification de la session.
- Volontaires participants.
- Conditions de test.
- Accessoires utilisés.
- Résultats.
- Statut session_test.

Les sessions de test doivent être visuellement séparées de la production.

---

## PAGE 03 — CAMÉRAS & ZONES (/cameras-zones)

Objectif : administrer les dispositifs de surveillance.

### Tableau des caméras

Colonnes :
- camera_id.
- zone_id.
- Rôle.
- rtsp_ref.
- État.
- Heartbeat.
- Dernière image reçue.
- FPS traités.
- Actions.

Rôles :
- entree.
- sortie.
- interieur.
- salle.

### Actions

- Ajouter une caméra.
- Modifier une caméra.
- Activer / désactiver.
- Consulter les détails.
- Consulter l'état technique.

### Formulaire caméra

- camera_id.
- zone_id.
- role.
- rtsp_ref.

Ne jamais afficher les secrets RTSP en clair.

### Gestion des zones

Prévoir un espace CRUD :
- Liste des zones.
- Création.
- Modification.
- Suppression avec confirmation.
- Association des caméras.
- Nombre de caméras par zone.

Prévoir un panneau de détails pour chaque caméra.

---

## PAGE 04 — SEUILS (/seuils)

Objectif : gérer les paramètres de décision du moteur biométrique.

### Paramètres actifs

Afficher :
- T_haut.
- T_bas.
- marge.
- threshold_version.
- current_model_version.

Les valeurs doivent être représentées clairement avec leurs unités ou leur plage lorsque définies.

### Modification

Créer un formulaire de configuration :
- Nouveau T_haut.
- Nouveau T_bas.
- Nouvelle marge.
- Version du modèle.

Prévoir :
- Validation des valeurs.
- Contrôle de cohérence.
- Aperçu des changements.
- Confirmation explicite.
- Historisation.

Toute modification génère une nouvelle threshold_version.

### Comparaison avant / après

Afficher :
- Taux de reconnaissance.
- Faux rejets.
- Fausses acceptations.

### Historique

Colonnes :
- Version.
- Administrateur.
- Date.
- Paramètres modifiés.
- Résumé des changements.

---

## PAGE 05 — UTILISATEURS (/utilisateurs)

Objectif : gérer les comptes administratifs et les autorisations.

### Tableau

Colonnes :
- Nom.
- Identifiant.
- Rôle.
- Statut.
- TOTP.
- Dernière connexion.
- Actions.

Rôles :
- Délégués.
- Agents de sécurité.
- Parents.
- Administration.
- Administrateur technique.

Statuts :
- Actif.
- Désactivé.
- Verrouillé.

### Filtres

- Rôle.
- Statut.
- TOTP.
- Recherche utilisateur.

### Actions

- Créer un compte.
- Modifier un compte.
- Activer / désactiver.
- Verrouiller / déverrouiller.
- Réinitialiser les accès.
- Activer / désactiver TOTP.
- Attribuer ou retirer un rôle.

### RBAC

Créer une vue dédiée aux permissions.

Prévoir :
- Liste des rôles.
- Liste des permissions.
- Matrice rôle / permission.
- Attribution des permissions.
- Confirmation des changements.

Utiliser une matrice lisible et non surchargée.

---

## PAGE 06 — CONSENTEMENTS (/consentements)

Objectif : assurer le suivi administratif des autorisations biométriques.

### KPIs

- Consentements signés.
- En attente.
- Retirés.
- Personnes sans consentement.

### Tableau

Colonnes :
- Étudiant.
- Type de signataire.
- Statut.
- Version de la fiche.
- Date de signature.
- Signataire.
- Actions.

Pour les mineurs, prévoir le parent ou tuteur légal.

### Filtres

- Signés.
- En attente.
- Retirés.
- Sans consentement.

### Actions

- Enregistrer un consentement signé.
- Consulter le document.
- Relancer un consentement en attente.
- Enregistrer un retrait.

Lors du retrait :
- Afficher la confirmation.
- Afficher le processus de suppression de l'embedding.
- Présenter le statut de suppression.
- Conserver une trace d'audit appropriée.

### Alternative non biométrique

Mettre en évidence :

« Carte QR + contrôle manuel »

Cette alternative doit être accessible sans pénalité.

---

## PAGE 07 — ENRÔLEMENTS (/enrolements)

Objectif : suivre l'enregistrement des étudiants dans le système.

### Indicateurs

- Enrôlés.
- Non enrôlés.
- En attente.
- Rejets qualité.

### Vues

Créer des onglets :
- Tous.
- Enrôlés.
- Non enrôlés.
- En attente.
- Rejets qualité.

### Rejets qualité

Motifs exacts :
- no_face.
- multiple_faces.
- face_too_small.
- blurry.
- profile_pose.

Afficher :
- Étudiant.
- Photo.
- Motif.
- Date.
- Action.

Prévoir une action de demande d'une nouvelle photo.

### Synchronisation

Créer un panneau spécifique :
- État du curseur.
- Dernière exécution.
- Prochaine synchronisation si disponible.
- Nombre d'enregistrements traités.
- Erreurs éventuelles.
- Déclenchement manuel.

La synchronisation depuis l'application scolaire est en lecture seule.

Ne pas représenter l'administration SENTINEL comme pouvant modifier directement les données sources.

---

## PAGE 08 — ALERTES (/alertes)

Objectif : permettre aux agents de suivre et traiter les alertes.

### Indicateurs

- Alertes ouvertes.
- Prises en charge.
- Résolues.
- Fausses alertes.

### Tableau

Colonnes :
- Identifiant.
- Type.
- Caméra.
- Zone.
- Horodatage.
- Agent assigné.
- Statut.
- Actions.

Filtres :
- Statut.
- Caméra.
- Zone.
- Période.
- Agent.

### Détails d'une alerte

Créer un Drawer ou Dialog contenant :
- Capture d'image.
- Caméra.
- Zone.
- Horodatage.
- Informations de détection.
- Agent assigné.
- Historique des actions.

Le libellé d'une détection inconnue doit être « Personne non reconnue ».

### Traitement

Actions :
- Prendre en charge.
- Assigner à un agent.
- Marquer comme résolue.
- Marquer comme fausse alerte.

La clôture exige obligatoirement un commentaire.

### Charge des agents

Créer une vue analytique :
- Alertes traitées par agent.
- Alertes ouvertes par agent.
- Temps moyen de traitement.
- Répartition par période.

---

## PAGE 09 — AUDIT (/audit)

Objectif : garantir la traçabilité des actions administratives et techniques.

### Tableau chronologique

Colonnes :
- Horodatage.
- Utilisateur.
- Action.
- Catégorie.
- Ressource.
- Résultat.

### Filtres

- Période.
- Utilisateur.
- Type d'action.
- Catégorie de ressource.

Catégories :
- Biométrie.
- Seuils.
- Caméras.
- Consentements.
- Utilisateurs.
- Configuration système.

### Détails

Créer un Drawer permettant de consulter :
- Identifiant de l'événement.
- Utilisateur.
- Action.
- Ressource concernée.
- Horodatage UTC.
- Horodatage local.
- Métadonnées.
- Résultat.

Prévoir :
- Pagination.
- Tri.
- Export si autorisé.

Le journal d'audit ne doit pas être présenté comme modifiable par un administrateur ordinaire.

---

## PAGE 10 — RAPPORTS (/rapports)

Objectif : générer et consulter les rapports opérationnels.

### Types de rapports

**Présences**
- Par classe.
- Par période.
- Par étudiant.

**Alertes**
- Ouvertes.
- Résolues.
- Fausses alertes.

**Événements**
- Historique des événements.
- Activité administrative.
- Événements techniques.

### Interface

Prévoir :
- Sélection du type de rapport.
- Sélection de la période.
- Filtres.
- Aperçu.
- Historique des rapports.

### Exports

- PDF.
- Excel.

### Rapports automatiques

Créer un panneau de configuration :
- Fréquence.
- Type de rapport.
- Destinataires.
- Canal de notification.
- Activation / désactivation.

Canaux :
- Application.
- E-mail.
- SMS.
- Push PWA.

Ne pas afficher une notification comme active si le canal n'est pas configuré.

---

## PAGE 11 — SYSTÈME (/systeme)

Objectif : superviser la disponibilité et la performance de l'infrastructure SENTINEL.

Cette page doit être la plus technique du portail.

S'inspirer de l'organisation des interfaces d'observabilité telles que Grafana, tout en conservant l'identité SENTINEL.

### A. Ressources serveur

Créer des cartes ou jauges :
- CPU.
- RAM.
- GPU.
- Stockage.
- Onduleur.

Afficher :
- Valeur actuelle.
- Unité.
- Seuil.
- État.
- Évolution temporelle.

Ne pas inventer des métriques réelles. Les exemples doivent être identifiés comme données fictives.

### B. État des services

Afficher les services :

- Moteur IA.
- Backend.
- Redis.
- PostgreSQL.
- MinIO.

Chaque service doit avoir :
- Nom.
- Statut.
- Disponibilité.
- Dernière vérification.
- Temps de réponse.

États :
- Actif.
- Dégradé.
- Indisponible.
- Non validé.

### C. Pipeline de traitement

Créer une visualisation du pipeline :

1. Capture.
2. Détection.
3. Anti-usurpation.
4. Embedding.
5. Recherche.
6. Publication.
7. Consommation.
8. WebSocket.

Pour chaque étape :
- Latence.
- Statut.
- Volume traité.
- Erreurs.

Afficher un repère de performance : objectif global inférieur à 2 secondes.

Ne pas confondre la latence individuelle des étapes avec la durée totale du pipeline.

### D. Files et messages

Afficher :
- Messages en attente.
- Messages traités.
- Échecs.
- Dead-letter queue.

### E. Mode dégradé

Prévoir un bandeau clairement visible lorsque le mode dégradé est actif.

Présenter :
- Cause.
- Services affectés.
- Impact.
- Date de début.
- Actions recommandées.

### F. Gestion des incidents

Tableau :
- Incident.
- Service.
- Durée.
- Impact.
- Statut.
- Actions.

Prévoir :
- Détail.
- Historique.
- Marquer comme résolu.

### G. Sauvegardes et reprise

Créer une section :
- Dernière sauvegarde.
- Dernier test de restauration.
- État du plan de reprise.
- Historique des sauvegardes.

Actions :
- Sauvegarde manuelle.
- Test de restauration.
- Planification.

Les actions destructives ou sensibles doivent demander une confirmation explicite.

---

## PAGE 12 — CONFORMITÉ (/conformite)

Objectif : fournir une vue globale des exigences de sécurité et de conformité.

### A. Autorisation biométrique

Afficher :
- Référence à la loi n°29-2019.
- Statut de l'autorisation préalable.
- Statut BIOMETRIE_REELLE.
- Statut global de validation.

Créer des états explicites :
- Autorisé.
- En attente.
- Non autorisé.
- Non validé.

Ne jamais considérer un consentement signé comme une preuve suffisante de l'autorisation légale.

### B. Sécurité technique

Afficher :
- Chiffrement au repos : AES-256.
- Chiffrement en transit : TLS.
- État des configurations.
- Dernière vérification.

Ces éléments doivent être distingués entre configuration déclarée et vérification réellement effectuée.

### C. Contrôle d'accès

Afficher :
- Tentatives d'accès refusées.
- Comptes verrouillés.
- Activité suspecte.
- Historique des accès.

### D. Zones filmées

Créer une vue de gestion :
- Zones autorisées.
- Caméras associées.
- Plages horaires autorisées.
- Statut de validation.

### E. Conservation des données

Créer un tableau :

| Catégorie | Durée | Prochaine purge | Statut |
|---|---|---|---|
| Gabarits biométriques | Configurable | Date | État |
| Événements | Configurable | Date | État |
| Captures | Configurable | Date | État |
| Présences | Configurable | Date | État |
| Journaux | Configurable | Date | État |

Prévoir :
- Modification des durées.
- Confirmation des modifications.
- Historique.
- Prochaine purge.
- Déclenchement manuel si autorisé.

### F. Rapports de conformité

Prévoir un espace permettant :
- Consultation.
- Export.
- Historique.
- Suivi des contrôles.

---

# 7. ÉTATS ET INTERACTIONS À CONCEVOIR

Ne pas concevoir uniquement les états nominaux.

Pour chaque page, prévoir lorsque pertinent :

### États de chargement
- Skeleton.
- Table en chargement.
- Graphique en chargement.

### États vides
- Aucun résultat.
- Aucun incident.
- Aucune caméra.
- Aucun consentement en attente.

### États d'erreur
- Erreur serveur.
- Service indisponible.
- Échec de chargement.
- Erreur de synchronisation.

### États de succès
- Enregistrement effectué.
- Modification effectuée.
- Action confirmée.

### Interactions

Créer des prototypes pour les interactions principales :

- Navigation entre les 12 modules.
- Ouverture des Drawers.
- Ouverture des Dialogs.
- Filtres.
- Onglets.
- Pagination.
- Menus d'actions.
- Confirmation des opérations sensibles.

Les actions importantes doivent comporter une confirmation et un retour visuel.

Ne pas rendre toutes les actions interactives artificiellement : privilégier les parcours réellement utiles.

---

# 8. DONNÉES ET CONTENU DES MAQUETTES

Utiliser des données de démonstration cohérentes.

Créer des exemples réalistes pour :
- Étudiants.
- Utilisateurs.
- Caméras.
- Zones.
- Alertes.
- Incidents.
- Services.
- Sessions de test.
- Consentements.

Utiliser des identifiants techniques plausibles :
- CAM-001.
- ZONE-001.
- EVT-001.
- USER-001.

Utiliser des dates et heures cohérentes avec Africa/Brazzaville.

Ne pas utiliser de Lorem Ipsum.

Ne pas afficher des données fictives comme des données de production.

Prévoir une mention « Données de démonstration » lorsque nécessaire.

---

# 9. RÈGLES DE QUALITÉ FIGMA

## Auto Layout

Utiliser Auto Layout pour :
- Sidebar.
- Topbar.
- Cartes.
- Tableaux.
- Formulaires.
- Sections.
- Boutons.
- Dialogs.
- Drawers.

## Composants

Tous les éléments réutilisables doivent être des composants ou des instances de composants.

Utiliser des variantes pour :
- Les statuts.
- Les tailles.
- Les états.
- Les interactions.

Éviter les composants dupliqués inutilement.

## Nommage des calques

Utiliser des noms explicites.

Exemples :
- AppShell/Sidebar.
- AppShell/Topbar.
- Dashboard/KPICard.
- Dashboard/RecognitionChart.
- Alerts/AlertTable.
- System/ServiceStatus.
- Compliance/RetentionTable.

## Organisation

Chaque page doit contenir :
1. Une section de référence.
2. La frame principale.
3. Les composants spécifiques.
4. Les états alternatifs si nécessaires.

Ne pas disperser les composants dans des zones sans organisation.

---

# 10. ORDRE D'EXÉCUTION

Respecter cet ordre de travail.

## Phase 1 — Audit des ressources

1. Ouvrir le Design System maître.
2. Vérifier son accessibilité.
3. Identifier les composants existants.
4. Rechercher les références spécialisées pertinentes.
5. Vérifier leurs liens et conditions d'utilisation.
6. Établir une liste des ressources retenues.

Ne pas commencer la conception avant d'avoir identifié les composants disponibles.

## Phase 2 — Foundations et Design System

1. Créer la page 00 - Design System.
2. Définir les variables SENTINEL.
3. Configurer les styles typographiques.
4. Préparer les composants.
5. Créer les variantes.
6. Construire AppShell.

## Phase 3 — Conception des modules

Créer séquentiellement :

01 - Dashboard
02 - Qualité
03 - Caméras & zones
04 - Seuils
05 - Utilisateurs
06 - Consentements
07 - Enrôlements
08 - Alertes
09 - Audit
10 - Rapports
11 - Système
12 - Conformité

Chaque page doit utiliser le même AppShell et les mêmes composants partagés.

## Phase 4 — Vérification

Vérifier :
- Cohérence des couleurs.
- Cohérence des typographies.
- Alignements.
- Espacements.
- Auto Layout.
- Réutilisation des composants.
- Navigation.
- États métier.
- Règles de conformité.
- Lisibilité des tableaux.
- Cohérence des données de démonstration.

Corriger les incohérences avant de terminer.

---

# 11. LIVRABLE ATTENDU

Le résultat final doit être un fichier Figma organisé contenant :

- 13 pages.
- Un Design System SENTINEL.
- Un AppShell réutilisable.
- Une bibliothèque de composants métier.
- Les 12 interfaces administratives.
- Les principaux états alternatifs.
- Des prototypes pour les parcours essentiels.
- Une liste des ressources Figma utilisées.

Priorité absolue :

1. Cohérence du Design System.
2. Qualité de l'expérience utilisateur.
3. Lisibilité des données.
4. Respect des règles métier.
5. Réutilisabilité des composants.
6. Qualité visuelle.

**Ne sacrifie jamais la cohérence globale au profit d'un écran visuellement impressionnant.**

Le portail doit donner l'impression d'être un seul produit professionnel, et non un assemblage de plusieurs templates indépendants.