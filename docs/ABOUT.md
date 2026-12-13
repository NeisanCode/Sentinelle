# SENTINEL

> *La sécurité vaut le prix de la vie.*

Plateforme de gestion des présences et de sécurité par reconnaissance faciale, déployée à l'**ESGAE Makani** (Brazzaville, Congo).

Ce fichier est le point de départ pour toute l'équipe : il dit **ce qu'on construit, pour qui, comment, et ce qu'on ne fait pas**. Les détails sont dans les autres documents (voir §10).

---

## 1. En bref

L'école a déjà des caméras, des serveurs, une base d'étudiants avec photos, une application scolaire et des cartes QR. Il lui manque un système fiable pour savoir **qui est présent** et **qui n'a rien à faire dans l'enceinte**.

Sentinel ne remplace rien de l'existant : il **se greffe dessus**. Il apporte :

- un **moteur de reconnaissance faciale** qui lit les flux des caméras ;
- **quatre portails web** : chefs de classe, agents de sécurité, parents, administrateur.

## 2. Problèmes à résoudre

| Aujourd'hui | Ce que Sentinel change |
|---|---|
| Présences notées sur des cahiers : lent, falsifiable | Présences enregistrées automatiquement, validées sur la plateforme |
| Cartes QR contrôlées à la main, le matin seulement | Reconnaissance aux portails, matin et soir ; la carte QR reste le plan B |
| Interdiction d'entrée aux extérieurs, sans moyen de la faire respecter | Alerte en temps réel quand une personne n'est pas reconnue |
| Parents sans visibilité | Suivi des présences, de l'assiduité et des paiements |
| Aucune mesure de la qualité du contrôle | Indicateurs de précision réelle dans le portail administrateur |

## 3. Objectif du produit

> **Version proposée, à valider par l'équipe.** Elle reprend la formulation initiale en la recalant sur le cahier des charges (voir la note de relecture dans la conversation de travail).

**Objectif.** Développer et mettre en service, d'abord en pilote puis à l'échelle de l'établissement, une plateforme web de gestion des présences et de sécurité pour l'ESGAE Makani, fondée sur la reconnaissance faciale et greffée sur l'infrastructure existante (caméras, serveurs, application scolaire). Elle automatise le suivi des présences, signale en temps réel les personnes non reconnues pour vérification par un agent, et donne à l'administration, aux chefs de classe, aux agents de sécurité et aux parents une information en temps réel dont la fiabilité est mesurée et affichée. Elle traite les données biométriques dans le respect de la loi n°29-2019, avec le consentement des personnes concernées et après autorisation de l'autorité compétente.

**Résultat attendu.** Un système centralisé qui :

- automatise les présences, absences, retards et sorties anticipées, et supprime les cahiers papier ;
- signale les personnes non reconnues : **l'agent vérifie, le système ne sanctionne jamais** ;
- permet aux parents de suivre les présences, l'assiduité et les paiements (lecture seule) ;
- fournit à l'administration supervision, rapports, indicateurs de précision et journal d'audit ;
- s'intègre à l'existant en lecture seule, avec un mode dégradé (carte QR et validation manuelle) ;
- protège les données : hébergement local, chiffrement, consentement, alternative non biométrique.

## 4. Ce que Sentinel fait, et ce qu'il ne fait pas

| Sentinel fait | Sentinel ne fait pas |
|---|---|
| Reconnaître les visages sur les flux des caméras | Ouvrir ou fermer un accès (barrière, porte) |
| Calculer les présences, retards, absences | Sanctionner automatiquement (scolaire, financier, disciplinaire) |
| Alerter sur une personne **non reconnue** | Affirmer qu'une personne non reconnue **est** un intrus |
| Afficher un score de confiance et une file « à vérifier » | Promettre 100 % de précision |
| Lire l'application scolaire | Écrire dans la base de l'école (sauf accord écrit) |
| Suivre une silhouette en complément | Identifier quelqu'un par sa silhouette ou sa démarche |

Hors périmètre v2.0 : paiement en ligne, remplacement de l'application scolaire, application mobile native, analyse des émotions ou du comportement.

## 5. Qui utilise quoi

| Utilisateur | Portail | Ce qu'il y fait |
|---|---|---|
| Chef de classe / délégué | Portail classe | Voit la liste de sa classe en direct, valide, corrige (avec motif) |
| Agent de sécurité | Portail sécurité | Reçoit les alertes, les traite, gère visiteurs et personnel |
| Parent / tuteur | Portail parents | Suit présences, assiduité, paiements ; justifie une absence |
| Administration | Portail administrateur | Rapports, justificatifs, consentements |
| Administrateur technique | Portail administrateur | Caméras, serveur, seuils, qualité du système |
| Étudiant | Aucun | Est enrôlé ; peut consulter ses présences et contester un événement |

Les accès sont cloisonnés : le délégué ne voit que sa classe, le parent que ses enfants, l'agent que ce qu'il faut pour vérifier une alerte.

## 6. Comment ça marche

```
Caméra ──RTSP──▶ Moteur de reconnaissance ──événement JSON──▶ Redis Stream ──▶ Backend ──▶ Portails
                        │                                                         │
                        └──── pgvector (visages de référence) ◀── synchro ── Application scolaire
```

1. **Chaque jour**, Sentinel récupère les photos de l'école (lecture seule) et calcule pour chaque personne une **empreinte** (une suite de nombres qui résume le visage).
2. **En continu**, le moteur lit les caméras, détecte les visages, calcule leur empreinte et la compare à la base.
3. Il publie un **petit message JSON** : qui, où, quand, avec quel score de confiance. Aucune image ne circule sur le bus.
4. Le **backend** transforme ces messages en présences, retards ou alertes, selon l'emploi du temps.
5. Les **portails** se mettent à jour en temps réel.

Le moteur **observe**, le backend **décide**, l'humain **valide**.

Schéma complet : [`architecture.excalidraw`](./architecture.excalidraw). Explication détaillée : [`DESIGN.md`](./DESIGN.md).

## 7. Technologies

| Rôle | Choix |
|---|---|
| Portails (frontend) | Next.js : les quatre portails, installables sur téléphone (PWA) |
| Backend | FastAPI (Python) : API métier, moteur de règles, WebSocket |
| Moteur d'IA | Python + FastAPI, OpenCV, modèle de reconnaissance faciale |
| API de l'école (développement) | **Fausse API** en FastAPI, avec des données synthétiques, tant que l'accès à l'API réelle n'est pas obtenu |
| Base de données | PostgreSQL + pgvector (recherche de visages similaires) |
| Bus d'événements | Redis Streams |
| Images | MinIO ou disque chiffré |
| Déploiement | Docker Compose, Nginx (HTTPS), Git avec intégration continue |
| API | REST ; FastAPI génère la documentation OpenAPI automatiquement. SOAP seulement si l'école n'a rien d'autre |
| Temps réel | WebSocket |
| Authentification | JWT, rôles, double authentification pour administrateur et sécurité |

**Une seule famille de technologies** : tout le frontend est en Next.js, tout le backend est en Python/FastAPI (API métier, moteur d'IA et fausse API de l'école). Le cahier des charges recommandait Angular et NestJS : ce choix est une décision de l'équipe, qui s'applique à la place.

Tout est hébergé sur **les serveurs locaux de l'école** : les données restent dans l'établissement.

## 8. Règles du jeu

Ces règles s'imposent à tous, quelle que soit la tâche.

1. **Pas de biométrie réelle sans autorisation.** La loi n°29-2019 (art. 4 et 37) classe les données biométriques parmi les données sensibles et prévoit une autorisation préalable de l'autorité compétente. Une fiche de consentement ne suffit pas. Tant que ce n'est pas validé par un juriste congolais, le moteur tourne en **simulation ou sur données autorisées** (drapeau `BIOMETRIE_REELLE=false`).
2. **Consentement.** Aucun enrôlement sans fiche signée (étudiant majeur, ou parent/tuteur pour un mineur). Les personnes sans consentement gardent une alternative réelle : carte QR et contrôle humain, sans pénalité.
3. **L'humain décide.** Un score faible va dans « à vérifier ». Une alerte dit « personne non reconnue », jamais « intrus confirmé ».
4. **Les chiffres sont des objectifs, pas des promesses.** Départ : au moins 95 % de reconnaissances correctes, moins de 1 % d'identifications erronées, moins de 2 secondes. À mesurer sur site et à publier, y compris pour chapeau, lunettes et masque.
5. **Rien n'est présenté comme opérationnel sans avoir été testé.** Les fonctions non validées portent l'étiquette « non validée ».
6. **Lecture seule sur l'école.** On n'écrit rien dans son système.
7. **Pas de secret dans le code.** Pas de donnée réelle dans les environnements de développement.

États affichés dans les portails : **confirmé**, **provisoire**, **à vérifier**, **indisponible**.

## 9. Pilote d'un mois

Le délai d'un mois produit une **version pilote démontrable**, pas le déploiement complet. Périmètre réaliste : **un portail et une ou deux classes**.

| Semaine | Objectif | Jalon |
|---|---|---|
| 1 | Cadrage, audit de l'existant, maquettes, prototype RTSP → détection → reconnaissance | Le prototype reconnaît des visages sur un flux réel |
| 2 | Enrôlement, pipeline temps réel, moteur de présence, backend, squelette Next.js | Une présence est enregistrée automatiquement de bout en bout |
| 3 | Les quatre portails, anti-usurpation, notifications | Les quatre portails fonctionnent sur des données de test |
| 4 | Tests sur site, réglage des seuils, sécurité, documentation, formation, démonstration | Démonstration, livraison, dossier de licence |

**Priorités si le temps manque**

- **Indispensable** : enrôlement, reconnaissance au portail, présences automatiques, portail délégué, alerte intrus, portail parents (présences), supervision de base, sécurité de base, consentement.
- **Important** : suivi des paiements, silhouette, rapports PDF/Excel, notifications SMS/push, indicateurs avancés.
- **Si possible** : multi-sites, double authentification pour tous, tests de charge.
- **Après la v2.0** : paiement en ligne, application mobile native.

Le délai d'un mois ne garantit **pas** l'obtention des autorisations réglementaires.

## 10. Les documents du projet

| Fichier | Contenu |
|---|---|
| `SENTINEL_Consolide_16p.pdf` | Cahier des charges v2.0 et son complément (conformité, limites, recette) |
| `ABOUT.md` | Ce document : vue d'ensemble pour l'équipe |
| `DESIGN.md` | Conception : composants, contrats d'événements, flux, mode dégradé, sécurité |
| `architecture.excalidraw` | Schéma d'architecture (ouvrir avec l'extension VS Code *Excalidraw*) |
| `flux_et_approche_reconnaissance_faciale.md` | Explication simplifiée du flux de données |

En cas de conflit entre deux documents, **le complément du cahier des charges prévaut** (conformité et limites fonctionnelles).

## 11. À obtenir de l'ESGAE avant de coder

- Références exactes des caméras et NVR, firmwares, licences, accès aux flux RTSP/ONVIF.
- Autorisation écrite pour désactiver la reconnaissance embarquée Hikvision.
- Spécifications des serveurs (CPU, RAM, GPU, stockage) et du réseau.
- Documentation de l'application scolaire : API (REST ou SOAP), matricules, emplois du temps, paiements.
- Qualité des photos de la base (résolution, nombre par étudiant).
- Moyens de notification (SMS, e-mail) et accès des parents hors de l'école.
- Responsable du traitement, autorité compétente, procédure d'autorisation, durées de conservation.
- Interlocuteurs technique et juridique, et conditions de la licence.

## 12. Équipe

Six membres, qui travaillent **ensemble** : Nathan, Sakina, Gercilyadalmeida, Wilson, Précieux, Axel.

Aucune répartition nominative n'est imposée : l'équipe s'organise elle-même. Les décisions d'architecture, de sécurité et de conformité sont documentées et validées collectivement. Chaque jour : un point de 15 minutes. Chaque fin de semaine : une démonstration.

## 13. Petit glossaire

| Terme | Sens |
|---|---|
| **Embedding / empreinte** | Suite de nombres qui représente un visage. On compare des empreintes, pas des images. |
| **RTSP / ONVIF** | Façons standard de lire le flux vidéo d'une caméra IP. |
| **pgvector** | Extension de PostgreSQL qui trouve les empreintes les plus proches. |
| **Redis Stream** | File de messages : le moteur y dépose des événements, le backend les lit. |
| **Consumer group** | Groupe de lecteurs d'un Stream ; chaque message est traité puis acquitté. |
| **VLAN** | Réseau isolé. Les caméras y sont placées pour les protéger. |
| **Dewarping** | Correction de la déformation d'une caméra 360° (fisheye). |
| **Anti-usurpation** | Détection d'une photo ou d'un écran présenté devant la caméra. |
| **PWA** | Site web installable sur téléphone comme une application. |
| **RBAC** | Droits d'accès selon le rôle de l'utilisateur. |
| **Faux rejet / fausse acceptation** | Personne connue non reconnue / personne confondue avec une autre. |
