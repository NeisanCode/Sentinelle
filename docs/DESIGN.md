# SENTINEL : conception du module de reconnaissance et de son intégration

> Document de conception (v0.1) pour le pilote ESGAE Makani.
> Il s'appuie sur le cahier des charges v2.0 et son complément. En cas de conflit, le complément (conformité, limites fonctionnelles) prévaut.

## 1. Objet

Le **module de reconnaissance** (le « moteur ») est la brique qui transforme un flux vidéo en événements d'identification. Il ne gère ni les présences, ni les alertes, ni les utilisateurs : il observe et il signale. Tout le reste (règles métier, portails, notifications) est assuré par le backend, qui consomme les événements du moteur.

Ce document décrit :

1. comment le moteur est découpé et ce qu'il est autorisé à faire ;
2. comment il communique avec le reste du système (caméras, base, bus, backend, application scolaire) ;
3. comment ces échanges produisent les services attendus (présence, alerte intrus, suivi parental, supervision).

## 2. Principes de conception

| # | Principe | Conséquence concrète |
|---|---|---|
| 1 | **Le moteur observe, le backend décide** | Le moteur n'écrit jamais dans `presences` ni dans `alertes`. Il publie des détections. |
| 2 | **L'humain décide** | Un score faible donne « à vérifier », jamais une validation automatique. « Non reconnu » ne veut pas dire « intrus ». |
| 3 | **Tout reste local** | Caméras, moteur, base, bus et stockage sont sur les serveurs de l'école. |
| 4 | **Des événements, pas des images** | Sur le bus circulent des JSON de quelques centaines d'octets. Une capture n'est stockée que lorsqu'un événement l'exige, et le bus n'en porte que la référence. |
| 5 | **Sentinel se greffe, il ne remplace pas** | Lecture seule sur l'application scolaire, sauf accord écrit. |
| 6 | **Dégradation maîtrisée** | Si le moteur, le bus ou une caméra tombe, le système l'affiche et bascule sur la carte QR et la validation manuelle. |
| 7 | **Biométrie sous interrupteur** | Un drapeau de configuration (`BIOMETRIE_REELLE`) reste à `false` tant que l'autorisation légale n'est pas obtenue (complément, §1.1). Le moteur tourne alors en simulation ou sur données autorisées. |
| 8 | **Contrats stables** | Les formats d'événements sont versionnés (`schema_version`). Le moteur et le backend évoluent indépendamment. |

## 3. Vue d'ensemble

Le schéma d'architecture est dans le fichier **[`architecture.excalidraw`](./architecture.excalidraw)**, placé dans le même dossier que ce document. Dans VS Code, ouvre-le avec l'extension *Excalidraw* (`pomdtr.excalidraw-editor`) ; il se modifie ensuite comme n'importe quel schéma Excalidraw.

Comment le lire, de gauche à droite :

1. **VLAN caméras** : les caméras Hikvision envoient leur flux RTSP au moteur, et à lui seul.
2. **Moteur de reconnaissance** : ingestion, détection, anti-usurpation, embedding, recherche, suivi. Il n'a que trois sorties : pgvector (recherche de similarité), Redis Streams (événements) et le stockage chiffré (captures).
3. **Données** : PostgreSQL + pgvector, Redis Streams et MinIO, sur les serveurs locaux.
4. **Backend** : il consomme les événements, applique les règles de présence et d'alerte, et sert les portails en REST et WebSocket. Son connecteur lit l'application scolaire en lecture seule.
5. **Flèches pointillées** : le chemin d'enrôlement (le connecteur dépose une photo et publie `enrollment.requests`, le moteur la consomme).

## 4. Composants et responsabilités

### 4.1 Moteur de reconnaissance (Python, FastAPI)

| Étape | Rôle | Remarque |
|---|---|---|
| Ingestion | Lit les flux RTSP, échantillonne quelques images par seconde et par caméra | Pas d'enregistrement vidéo continu |
| Correction | « Dewarping » des caméras 360° (fisheye) | À valider sur un équipement réel (audit, §10) |
| Détection | Trouve les visages, mesure la qualité (taille, flou, angle) | Rejette les visages trop petits |
| Anti-usurpation | Détecte photo ou écran présenté à la caméra | Fonction à tester sur site, étiquetée « non validée » avant recette |
| Embedding | Calcule le vecteur du visage (512 valeurs pour les modèles InsightFace courants, à confirmer) | Même modèle pour l'enrôlement et le temps réel |
| Recherche | Interroge pgvector : voisin le plus proche et écart avec le deuxième | Voir §6.3 pour les seuils |
| Suivi | Regroupe les détections d'une même personne (même piste) | Évite des centaines d'événements pour un passage |
| Silhouette (option) | Ré-identification pour suivre une personne entre caméras | Jamais utilisée seule pour identifier |
| Publication | Écrit l'événement dans Redis Stream | Une seule sortie : le bus |

Le moteur expose aussi une petite **API interne** (FastAPI, non exposée aux portails) : `/health`, `/metrics`, `/config` (seuils, caméras actives) et `/test/replay` (rejeu d'un flux enregistré autorisé, pour le mode test).

### 4.2 Redis Streams (bus d'événements)

| Stream | Producteur | Consommateur | Contenu |
|---|---|---|---|
| `sentinel:detections` | Moteur | Backend (groupe `backend`) | Détections et identifications |
| `sentinel:enrollment.requests` | Backend | Moteur (groupe `moteur`) | Photo à enrôler (référence de stockage) |
| `sentinel:enrollment.results` | Moteur | Backend | Succès, ou rejet qualité avec motif |
| `sentinel:cameras.health` | Moteur | Backend | Battement de cœur par caméra (image/s, latence) |

Règles d'usage :

- Le backend lit avec `XREADGROUP` et acquitte avec `XACK` **après** avoir enregistré en base.
- Un événement non acquitté reste dans la liste des messages en attente. Un processus de reprise (`XAUTOCLAIM`) le redonne à un autre consommateur après un délai.
- Un événement qui échoue plusieurs fois part dans `sentinel:dead-letter` pour analyse.
- Chaque événement porte un `event_id` unique. Le backend ignore un `event_id` déjà traité (idempotence).
- Le flux est plafonné (`MAXLEN ~`) et Redis protégé par mot de passe, limité au réseau interne.

### 4.3 Backend (FastAPI)

- **Consommateur** : lit les streams, valide le JSON (schéma), enregistre dans `evenements_detection`. Il tourne comme un **processus worker séparé** de l'API : une boucle de lecture bloquante sur Redis ne doit pas partager le processus qui répond aux portails.
- **Moteur de règles** : transforme des détections en présences, retards, sorties anticipées, alertes (voir §7).
- **API REST (OpenAPI) + WebSocket** : sert les portails (frontend Next.js). FastAPI gère les WebSocket et génère la documentation OpenAPI.
- **Connecteur école** : synchronise étudiants, photos, classes, emplois du temps, paiements (lecture).
- **Authentification** : JWT, rôles (RBAC), TOTP pour administrateur et sécurité.
- **Notifications** : application, e-mail, SMS, push (PWA).

### 4.3 bis Fausse API de l'école (FastAPI)

Tant que l'accès à l'API réelle de l'application scolaire n'est pas obtenu, le connecteur lit une **fausse API** développée en FastAPI, qui imite le contrat attendu : étudiants, matricules, photos, classes, emplois du temps, statut de paiement.

- Elle sert des **données synthétiques** (conforme au complément, §4.2 : pas de données réelles en développement ni en recette).
- Le connecteur ne connaît qu'une interface (`EcoleClient`) : on passe de la fausse API à la vraie en changeant la configuration, pas le code. Si l'API réelle s'avère différente (ou en SOAP), seul l'adaptateur change.
- Elle permet de tester la synchronisation, y compris les cas difficiles : photo floue, étudiant parti, doublon, interruption en cours de synchro.
- Elle reste lisible seulement (le connecteur n'écrit jamais chez l'école).

**Bénéfice du tout-Python côté backend** : le moteur, le backend et la fausse API peuvent partager les mêmes modèles Pydantic pour les contrats d'événements (§5). Un champ qui change est détecté à l'exécution des tests, pas en production.

### 4.4 PostgreSQL + pgvector

Deux rôles de base de données distincts, pour respecter le cloisonnement demandé (complément, §4.1 et §4.2) :

| Rôle SQL | Accès | Utilisé par |
|---|---|---|
| `moteur_ia` | Lecture et écriture sur `empreintes_biometriques` ; lecture sur `etudiants`, `personnel`, `visiteurs` (identifiants seulement) | Moteur |
| `backend_app` | Lecture et écriture sur toutes les tables **sauf** `empreintes_biometriques` (aucun accès) | Backend |

Ainsi, une faille ou un administrateur du backend ne donne pas accès aux gabarits biométriques. Le référentiel d'identité et les gabarits sont dans des tables séparées, reliées par un identifiant interne.

### 4.5 Stockage des images (MinIO ou disque chiffré)

Photos de référence et captures d'événements. La base ne contient que des références. Les captures ont une durée de vie courte et automatique (voir §9).

## 5. Contrats d'échange

### 5.1 Événement de détection (moteur vers backend)

```json
{
  "schema_version": 1,
  "event_id": "0194f0c2-7a3e-7c1d-9b52-2f4d8a1e6b30",
  "occurred_at": "2026-12-14T07:42:11.380Z",
  "camera_id": "cam-portail-1",
  "zone_id": "zone-portail-principal",
  "track_id": "t-88231",
  "identity": {
    "status": "confirmed",
    "person_id": "etu-000412",
    "person_type": "student",
    "score": 0.81,
    "margin": 0.19
  },
  "quality": {
    "face_px": 112,
    "blur": 0.12,
    "liveness": { "checked": true, "passed": true, "score": 0.93 }
  },
  "snapshot_ref": null,
  "model_version": "face-2026.12-a",
  "threshold_version": 3
}
```

Notes :

- `status` vaut `confirmed`, `provisional`, `to_verify` ou `unknown`. Ce sont les états du complément (§2.5). `unavailable` est un état de supervision, pas de détection.
- `person_id` est un identifiant interne, pas le nom. Le backend fait la jointure avec le référentiel.
- `snapshot_ref` n'est rempli que pour `to_verify` et `unknown`, et pour les alertes. L'image reste dans MinIO.
- Les horodatages sont en UTC ; l'affichage est en heure locale `Africa/Brazzaville`.
- Le sens (entrée ou sortie) n'est pas décidé par le moteur : il découle du rôle de la caméra (voir §6.1).

### 5.2 Demande d'enrôlement et résultat

```json
{ "schema_version": 1, "request_id": "enr-7781", "person_id": "etu-000412",
  "person_type": "student", "photo_ref": "photos/etu-000412/ref-1.enc" }
```

```json
{ "schema_version": 1, "request_id": "enr-7781", "person_id": "etu-000412",
  "result": "rejected", "reason": "face_too_small", "min_px_required": 80 }
```

Motifs de rejet possibles : `no_face`, `multiple_faces`, `face_too_small`, `blurry`, `profile_pose`. Le backend remonte alors la demande d'une nouvelle photo à l'administration.

### 5.3 API REST du backend (principaux points d'entrée)

| Besoin | Méthode et chemin | Rôle autorisé |
|---|---|---|
| Liste de la classe en direct | `GET /classes/{id}/presences?seance=...` | Délégué (sa classe), administration |
| Correction manuelle | `POST /presences/{id}/corrections` (motif obligatoire) | Délégué, administration |
| Alertes ouvertes | `GET /alertes?statut=nouvelle` | Sécurité |
| Changer l'état d'une alerte | `PATCH /alertes/{id}` (`prise_en_charge`, `resolue`, `fausse_alerte`) | Sécurité |
| Présences d'un enfant | `GET /enfants/{id}/presences` | Parent rattaché |
| Qualité du système | `GET /admin/indicateurs?camera=...&periode=...` | Administrateur |
| Réglage des seuils | `PUT /admin/seuils` (journalisé, versionné) | Administrateur (TOTP) |
| Contestation d'un événement | `POST /evenements/{id}/contestations` | Étudiant, parent |

### 5.4 Temps réel (WebSocket)

Le backend pousse vers les portails des messages par canal : `presences:classe:{id}`, `alertes:securite`, `cameras:etat`. Un client ne peut s'abonner qu'aux canaux que son rôle autorise ; le jeton JWT est vérifié à la connexion.

## 6. Flux détaillés

### 6.1 Reconnaissance en temps réel (chemin critique)

```mermaid
sequenceDiagram
    participant C as Caméra
    participant M as Moteur IA
    participant P as PostgreSQL + pgvector
    participant R as Redis Stream
    participant B as Backend
    participant U as Portail

    C->>M: Flux RTSP
    M->>M: Détection, qualité, anti-usurpation, embedding
    M->>P: Voisins les plus proches du vecteur
    P-->>M: personne, score, écart
    M->>M: Seuils, suivi (une détection par passage)
    M->>R: XADD detections (JSON)
    R->>B: XREADGROUP
    B->>B: Validation, idempotence, enregistrement
    B->>B: Règles métier (présence, alerte)
    B->>R: XACK
    B-->>U: WebSocket (mise à jour)
```

**Rôle d'une caméra.** Chaque caméra est déclarée dans la table `cameras` avec une **zone** et un **rôle** : `entree`, `sortie`, `interieur` ou `salle`. C'est ce rôle qui donne le sens du passage, pas le moteur. Une caméra de portail en rôle `entree` produit des entrées ; en `sortie`, des sorties.

**Budget de latence (objectif : moins de 2 secondes de bout en bout)** : valeurs de départ à mesurer, pas des garanties.

| Étape | Budget indicatif |
|---|---|
| Capture, décodage, échantillonnage | 300 ms |
| Détection et qualité | 150 ms |
| Anti-usurpation | 150 ms |
| Embedding | 100 ms |
| Recherche pgvector | 50 ms |
| Publication, consommation, enregistrement | 200 ms |
| Poussée WebSocket | 100 ms |
| **Marge** | environ 950 ms |

### 6.2 Enrôlement et synchronisation quotidienne

1. Le connecteur lit l'application scolaire (étudiants, matricules, photos, classes) en lecture seule.
2. Il ne traite que les personnes ayant un **consentement valide** (ou, selon décision juridique, la base légale retenue). Les autres sont ignorées et gardent l'alternative QR.
3. Il dépose chaque photo chiffrée dans MinIO et publie une demande dans `enrollment.requests`.
4. Le moteur contrôle la qualité, calcule l'embedding et l'écrit dans `empreintes_biometriques`. Il publie le résultat dans `enrollment.results`.
5. Le backend met à jour le statut d'enrôlement. Les rejets remontent à l'administration.
6. La synchronisation compare les listes : un étudiant parti, suspendu ou ayant retiré son consentement voit son embedding **supprimé** (et pas seulement désactivé). Une photo modifiée est ré-enrôlée.

La synchronisation est journalisée, sans doublon et reprend après interruption (curseur de synchronisation en base).

### 6.3 Décision d'identification (seuils)

Le moteur utilise deux seuils réglables et un écart minimal entre le premier et le deuxième candidat :

| Condition | Statut |
|---|---|
| score ≥ `T_haut` **et** écart ≥ `marge` **et** qualité suffisante | `confirmed` |
| `T_bas` ≤ score < `T_haut` ou écart insuffisant | `to_verify` |
| score < `T_bas` | `unknown` |
| anti-usurpation échouée | `to_verify` avec indicateur de suspicion |

Les valeurs des seuils ne sont pas fixées ici : elles se règlent après l'audit des flux et les essais sur site (complément, §4.4). Chaque changement crée une nouvelle `threshold_version`, enregistrée dans les événements, pour pouvoir expliquer a posteriori une décision.

### 6.4 Présence (règles du backend)

Le complément précise que **l'entrée sur le campus ne prouve pas la présence à un cours**. La conception distingue donc deux niveaux :

| Niveau | Source | Statut initial |
|---|---|---|
| Présence **campus** | Détection `confirmed` à une caméra de rôle `entree` | Automatique |
| Présence **cours** | Détection dans la zone de la salle, ou validation par le délégué ou l'enseignant | Provisoire tant qu'elle n'est pas établie |

Règles de calcul, croisées avec `emplois_du_temps` (heure de début `D`, fin `F`, tolérance `Tol`) :

| Situation | Résultat |
|---|---|
| Présence campus avant `D + Tol`, puis confirmation en cours | Présent |
| Arrivée entre `D + Tol` et `F` | Retard |
| Aucune détection ni validation pendant le créneau | Absent (provisoire, validé par le délégué) |
| Sortie détectée avant `F` | Sortie anticipée : alerte au délégué et à l'administration |
| Détection incertaine | `à vérifier`, file de revue |

Le délégué voit la liste **pré-remplie** par le système et la valide : le cahier papier disparaît, la décision finale reste humaine. Une correction manuelle exige un motif et **ajoute** une ligne de correction ; elle n'efface jamais l'événement d'origine.

Aucune sanction (scolaire, financière, disciplinaire) n'est déclenchée automatiquement.

### 6.5 Alerte intrus

```mermaid
flowchart TD
    D["Détection unknown<br/>ou personne hors zone / hors horaire"] --> P{"Persistance suffisante ?<br/>(N images ou M secondes)"}
    P -- non --> I["Ignorée (bruit)"]
    P -- oui --> V{"Visiteur ou personnel<br/>pré-enregistré ?"}
    V -- oui --> OK["Pas d'alerte<br/>(trace seulement)"]
    V -- non --> A["Alerte « nouvelle »<br/>capture + caméra + zone + heure"]
    A --> S["Agent de sécurité<br/>(alerte sonore et visuelle)"]
    S --> R["Prise en charge, puis<br/>résolue ou fausse alerte"]
```

Points de conception :

- L'alerte exige que la personne soit **suivie sur plusieurs images**, pour éviter les alertes sur un visage entrevu une fraction de seconde.
- Les visiteurs (badge temporaire), enseignants, administratifs, agents et prestataires doivent être enrôlés, sinon ils déclenchent de fausses alertes.
- Le système **signale**, l'agent **vérifie**. L'alerte indique « personne non reconnue », jamais « intrus confirmé ».
- Les seuils d'alerte sont réglables par zone et par horaire pour limiter la fatigue des agents.

### 6.6 Suivi parental

Le portail parents ne communique **jamais** avec le moteur. Il lit uniquement ce que le backend a déjà validé : présences, absences, retards, sorties anticipées, et un statut de paiement minimal lu depuis l'application scolaire. Les notifications (absence, sortie anticipée, retards répétés, échéance) sont déclenchées par le backend après validation, pas directement par une détection brute.

### 6.7 Supervision et qualité

- Le moteur publie un battement de cœur par caméra (`cameras.health`). Une caméra silencieuse passe en `indisponible` dans les portails et le tableau de bord sécurité.
- Le moteur expose des métriques : images par seconde, latence par étape, taux de détections par statut, taux de rejets qualité.
- Le backend calcule les indicateurs du portail administrateur : taux de reconnaissance, identifications erronées, faux rejets, fausses alertes, confiance moyenne par caméra, par heure, par condition.
- **Mode test** : séance avec volontaires consentants (chapeau, lunettes, masque, faible lumière). Les passages sont marqués `session_test` et exclus des présences réelles.

## 7. Mode dégradé

| Panne | Détection | Comportement |
|---|---|---|
| Une caméra | Pas de battement de cœur | État « indisponible » ; contrôle QR renforcé à ce point |
| Moteur IA | `/health` en échec | Portails en « reconnaissance indisponible » ; validation manuelle |
| Redis | Échec de publication | Le moteur met en mémoire tampon bornée et réessaie ; au-delà, état « indisponible » |
| Backend | Les événements s'accumulent dans le stream | Rien n'est perdu jusqu'à la limite du stream ; rattrapage au redémarrage |
| PostgreSQL | Échec de requête | Le moteur ne peut plus identifier : événements `unavailable`, repli QR |
| Application scolaire | Échec de synchro | Les données déjà synchronisées restent utilisables ; nouvelle tentative planifiée |

## 8. Modèle de données utile au module

Tables de la section 5.7 du cahier des charges, avec les précisions suivantes :

| Table | Précision |
|---|---|
| `etudiants`, `personnel`, `visiteurs` | Référentiel d'identité (sans biométrie) |
| `empreintes_biometriques` | `person_id`, `person_type`, `embedding vector(512)`, `model_version`, `created_at`, statut. **Accès : rôle `moteur_ia` uniquement** |
| `cameras`, `zones` | `camera_id`, `zone_id`, **rôle** (`entree`, `sortie`, `interieur`, `salle`), état |
| `evenements_detection` | Copie du JSON reçu (`event_id` unique), jamais modifiée |
| `presences` | Calculée par le backend ; chaque ligne garde le lien vers les événements sources |
| `corrections_presence` | Ajouts de corrections (qui, quand, motif) ; ne remplace rien |
| `alertes` | Cycle de vie, agent, commentaire, `snapshot_ref` |
| `consentements` | Version de la fiche, date, signataire, statut, retrait |
| `journal_audit` | Toute consultation ou modification de données biométriques |
| `parametres` | Seuils versionnés (`threshold_version`) |

Pgvector : pour le nombre d'étudiants d'un seul établissement, la recherche exacte suffit au départ. Un index (par exemple HNSW) ne devient utile que si la base grossit nettement. La distance cosinus (`<=>`) est la plus courante pour ce type d'embedding.

## 9. Sécurité, confidentialité, conservation

- **Réseau** : caméras dans un VLAN dédié, mots de passe par défaut changés, firmware à jour ; seul le moteur peut lire les flux RTSP.
- **Chiffrement** : embeddings et photos chiffrés au repos (AES-256), TLS entre composants et devant les portails (Nginx).
- **Secrets** : jamais dans le code source ; comptes de service dédiés, rotation planifiée.
- **Accès** : RBAC, TOTP pour administrateur et sécurité, journal d'audit pour toute action sur la biométrie.
- **Administrateur technique Sentinel** : accès aux journaux techniques et métriques seulement, pas aux dossiers scolaires ni aux gabarits.
- **Conservation** (durées à fixer avec l'école et le juriste) : gabarits, événements, captures, présences et journaux ont chacun leur durée. Les captures d'événements sont les plus courtes. Suppression ou anonymisation automatique à échéance.
- **Zones filmées** : le traitement biométrique est limité aux zones et plages horaires justifiées. Pas de suivi permanent de toutes les salles.
- **Accès parents hors de l'école** : à décider avec l'école (zone démilitarisée sécurisée, VPN ou relais). Le portail parents n'expose que le backend, jamais le moteur ni la base.

## 10. Plan du pilote et conditions préalables

**Périmètre réaliste pour un mois** (complément, §2.4) : un portail et une ou deux classes.

| Phase | Contenu | Condition |
|---|---|---|
| 0, avant tout code | Audit : références exactes des caméras et NVR, accès RTSP/ONVIF, API scolaire, serveurs | Réponses de l'école (cahier, §11 et complément §6.3) |
| 1, prototype | RTSP, détection, embedding, recherche sur un échantillon de photos **autorisées** | `BIOMETRIE_REELLE=false` |
| 2, bout en bout | Enrôlement, événement, présence campus, portail délégué | Données de test ou volontaires consentants |
| 3, portails | Sécurité (alerte), parents (présences), administrateur (indicateurs) | Idem |
| 4, essais sur site | Mesure de la précision, réglage des seuils, rapport de limites | Autorisation de l'école pour les essais |
| Production | Passage de `BIOMETRIE_REELLE` à `true` | **Autorisation de l'autorité compétente obtenue** et recette signée |

Ordre de priorité si le temps manque, conforme au cahier : enrôlement, reconnaissance au portail, présences automatiques, portail délégué, alerte intrus, portail parents (présences), supervision de base. La silhouette, les paiements et les rapports avancés passent après.

## 11. Points ouverts et risques propres au module

| Point | Pourquoi c'est important | Action |
|---|---|---|
| **Licence des modèles pré-entraînés** | Les modèles pré-entraînés d'InsightFace sont publiés pour un usage de recherche non commercial. Sentinel est vendu sous licence. | Vérifier la licence exacte avant la vente ; sinon choisir un modèle sous licence permissive, ou acheter une licence commerciale |
| **Caméras 360°** | Visages petits et déformés | Preuve de concept sur un équipement réel ; prévoir une caméra à hauteur d'yeux au portail principal |
| **Fonction biométrique Hikvision** | Sa désactivation exige une autorisation écrite et doit être vérifiée sur le modèle exact | Document signé par l'ESGAE avant toute désactivation |
| **API de l'école** | Si seul SOAP est disponible, un connecteur est nécessaire | Audit en semaine 1 ; sinon export sécurisé ou vue en lecture seule |
| **Anti-usurpation** | Capacité non garantie à ce stade | À tester ; marquer « non validée » jusqu'à la recette |
| **Précision annoncée (95 % / 1 %)** | Objectifs de départ, pas des garanties | Mesurer séparément fausses acceptations et faux rejets (complément, §4.4) |
| **Autorisation légale** | Aucun traitement biométrique réel avant la validation | Juriste congolais et autorité compétente (loi n°29-2019) |

## 12. Résumé

Le moteur transforme des flux RTSP en événements JSON versionnés, et c'est sa seule sortie. Redis Streams les achemine, avec acquittement et reprise, vers le backend FastAPI. Le backend applique les règles de présence et d'alerte, garde la trace de chaque décision et alimente quatre portails. Les gabarits biométriques sont isolés dans pgvector, lisibles uniquement par le moteur. À chaque étape, l'humain valide, le système signale, et un interrupteur légal empêche toute biométrie réelle tant que l'autorisation n'est pas obtenue.
