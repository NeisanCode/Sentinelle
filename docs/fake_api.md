```markdown
# API externe — Schéma, champs et approche

> Document unique pour l'API externe (fake) de Sentinel.
> Base PostgreSQL : `sentinel_backend`.
> Trois tables : `cameras`, `settings`, `students`.
> Le module de reconnaissance consomme `cameras` et `settings` ; `students` reste interne à l'API externe.

---

## 1. SQL complet

```sql
-- =====================================================================
-- API EXTERNE — PostgreSQL (base : sentinel_backend)
-- =====================================================================

-- Caméras (configuration lue par le module de reconnaissance)
CREATE TABLE public.cameras (
    camera_id   TEXT PRIMARY KEY,
    zone_id     TEXT NOT NULL,
    role        TEXT NOT NULL
                CHECK (role IN ('entrance', 'exit', 'interior', 'room')),
    rtsp_ref    TEXT NOT NULL,
    enabled     BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX idx_cameras_enabled ON public.cameras(enabled);

-- Paramètres globaux (seuils, modèle courant)
CREATE TABLE public.settings (
    key                TEXT PRIMARY KEY,
    value              TEXT NOT NULL,
    threshold_version  INTEGER NOT NULL DEFAULT 1,
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.settings (key, value, threshold_version) VALUES
    ('T_high', '0.75', 1),
    ('T_low', '0.55', 1),
    ('margin', '0.15', 1),
    ('current_model_version', 'face-2026.12-a', 1);

-- Référentiel étudiants (jointure person_id → nom)
CREATE TABLE public.students (
    id          TEXT PRIMARY KEY,
    matricule   TEXT UNIQUE NOT NULL,
    first_name  TEXT NOT NULL,
    last_name   TEXT NOT NULL,
    class_id    TEXT NOT NULL,
    active      BOOLEAN NOT NULL DEFAULT true,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 2. Rôle des tables

| Table | Rôle | Consommée par |
|---|---|---|
| `cameras` | Configuration des flux à ingérer | Module de reconnaissance |
| `settings` | Seuils de décision et modèle actif | Module de reconnaissance |
| `students` | Référentiel d'identité pour la jointure | API externe elle-même |

**Le module lit** `cameras` **et** `settings` (via vue ou Redis). `students` **reste interne** : le module ne connaît que `person_id`, l'API externe joint avec le nom.

---

## 3. Champs des tables

### Table `cameras`

| Champ | Type | Rôle |
|---|---|---|
| `camera_id` | `TEXT` (PK) | Identifiant lisible et stable (ex. `cam-portail-1`). Apparaît dans chaque événement de détection JSON. |
| `zone_id` | `TEXT NOT NULL` | Zone physique où se trouve la caméra. **Indispensable** pour interpréter une détection : entrée, présence en cours, déplacement. |
| `role` | `TEXT NOT NULL` avec `CHECK` | Sémantique métier : `entrance`, `exit`, `interior`, `room`. Donne le **sens** au passage. |
| `rtsp_ref` | `TEXT NOT NULL` | **Référence** vers le flux RTSP (ex. `vault://cameras/cam-portail-1`). Les credentials vont dans un coffre de secrets. |
| `enabled` | `BOOLEAN NOT NULL DEFAULT true` | Contrôle si le module ingère la caméra. On désactive au lieu de supprimer pour garder l'historique interprétable. |

### Table `settings`

| Champ | Type | Rôle |
|---|---|---|
| `key` | `TEXT` (PK) | Nom du paramètre : `T_high`, `T_low`, `margin`, `current_model_version`. |
| `value` | `TEXT NOT NULL` | Valeur du paramètre (convertie selon le type attendu). |
| `threshold_version` | `INTEGER NOT NULL` | Numéro de version des seuils, incrémenté à chaque modification. Repris dans chaque événement de détection pour expliquer a posteriori une décision. |
| `updated_at` | `TIMESTAMPTZ NOT NULL` | Date de dernière modification. Traçabilité. |

**Rôle des clés :**

- `T_high` — seuil au-dessus duquel une détection est `confirmed`.
- `T_low` — seuil en dessous duquel une détection est `unknown`.
- `margin` — écart minimum entre le premier et le deuxième candidat pour accepter `confirmed`.
- `current_model_version` — version du modèle de reconnaissance active. Le module filtre ses gabarits sur cette valeur.

### Table `students`

| Champ | Type | Rôle |
|---|---|---|
| `id` | `TEXT` (PK) | Identifiant interne (`etu-000001`). C'est le `person_id` que le module renvoie. **Stable, jamais réutilisé.** |
| `matricule` | `TEXT UNIQUE NOT NULL` | Matricule scolaire visible par l'école. |
| `first_name` | `TEXT NOT NULL` | Prénom. |
| `last_name` | `TEXT NOT NULL` | Nom. |
| `class_id` | `TEXT NOT NULL` | Classe rattachée (`cls-001`). |
| `active` | `BOOLEAN NOT NULL DEFAULT true` | `false` = étudiant parti, suspendu ou retiré. |
| `updated_at` | `TIMESTAMPTZ NOT NULL` | Date de dernière modification, pour la synchro incrémentale. |

---

## 4. Pourquoi enregistrer les caméras

La table `cameras` est **le point d'administration** des caméras. L'administrateur, depuis le portail :

- déclare une nouvelle caméra (`camera_id`, `zone_id`, `role`, `rtsp_ref`) ;
- change son rôle (`interior` → `exit` si déplacée) ;
- la désactive (panne, maintenance, retrait).

Sans elle, le module ne saurait **pas quelles caméras ingérer**, ni **comment interpréter** chaque flux. C'est elle qui porte le **contexte** dont le module a besoin.

### Pourquoi `zone_id` est `NOT NULL`

La `zone_id` dit **où** se trouve la caméra. C'est ce qui permet à l'API externe de donner un **sens** à une détection :

- `zone-portail-principal` + rôle `entrance` → **entrée** ;
- `zone-salle-a12` + rôle `room` → **présence en cours** ;
- `zone-couloir-a` + rôle `interior` → **déplacement**, pas une présence.

Sans `zone_id`, une détection est **inexploitable**.

### Pourquoi `role` avec quatre valeurs

| Rôle | Signification |
|---|---|
| `entrance` | Détection = entrée sur le campus |
| `exit` | Détection = sortie (normale ou anticipée) |
| `interior` | Déplacement interne (pas une présence cours) |
| `room` | Présence en cours (niveau 2) |

Le `CHECK` garantit que l'API externe, le module et les événements JSON **partagent le même vocabulaire**. Un changement de rôle se répercute immédiatement sur l'interprétation des détections futures.

### Pourquoi `rtsp_ref` et pas l'URL en clair

`rtsp_ref` contient une **référence** vers le flux (ex. `vault://cameras/cam-portail-1`), pas les credentials. Les mots de passe vont dans un coffre de secrets. **Raison** : `public.cameras` est lisible par `backend_app` ; si les credentials y étaient en clair, une faille de l'API externe les exposerait.

### Pourquoi `enabled` et pas une suppression

`enabled = false` désactive la caméra **sans supprimer la ligne**. Raison : les événements historiques contiennent `camera_id`. Si la ligne était supprimée, un événement pointerait vers une caméra inexistante et l'API externe ne pourrait plus interpréter `zone_id` ni `role`. On garde la ligne pour que **l'historique reste interprétable**.

---

## 5. Contraintes

| Contrainte | Où | Pourquoi |
|---|---|---|
| `PRIMARY KEY` | `camera_id`, `key`, `id` | Unicité et stabilité des identifiants. |
| `UNIQUE` | `students.matricule` | Un matricule scolaire est unique. |
| `CHECK (role IN (...))` | `cameras.role` | Vocabulaire fermé : impossible de saisir `"entree"` ou `"porte"`. |
| `NOT NULL` sur `zone_id`, `role`, `rtsp_ref` | `cameras` | Une caméra sans zone ou sans rôle est inexploitable. |
| `NOT NULL DEFAULT true` sur `enabled` | `cameras` | Une caméra est active par défaut. |
| `NOT NULL DEFAULT 1` sur `threshold_version` | `settings` | Version initiale à 1. |
| `NOT NULL DEFAULT true` sur `active` | `students` | Un étudiant est actif par défaut. |

---

## 6. Approche de communication

### Caméras et paramètres → module

Deux options selon le déploiement :

**Option A — même instance PostgreSQL** : le module lit deux vues en lecture seule que lui seul contrôle :

```sql
CREATE VIEW recognition.v_cameras AS
SELECT camera_id, zone_id, role, rtsp_ref
FROM public.cameras
WHERE enabled = true;

CREATE VIEW recognition.v_settings AS
SELECT key, value, threshold_version
FROM public.settings
WHERE key IN ('T_high', 'T_low', 'margin', 'current_model_version');
```

**Option B — bases séparées** : l'API externe publie sur Redis à chaque modification :

```
sentinel:config.cameras   (API externe → module)
sentinel:config.settings  (API externe → module)
```

Le module consomme et met à jour son cache local (`recognition.camera_config`, `recognition.settings_cache`).

### Étudiants → module (enrôlement)

Le module appelle la Fake API en HTTP (`GET /students?updated_since=...`, `GET /students/{id}/photo`). La table `public.students` de l'API externe reste **interne** : elle sert à l'API externe pour jointure `person_id → nom` quand une détection arrive.

### Détection → API externe

Le module publie un événement JSON sur Redis (`sentinel:detections`). L'API externe le consomme et fait la jointure :

```
person_id (dans l'événement) → students.id (dans public.students)
```

C'est ainsi que le portail affiche le nom sans que le module ne l'ait jamais connu.

---

## 7. Le lien entre les tables

```
students (id, matricule, nom, classe)
        │
        │  jointure au moment de la détection
        │  person_id → students.id
        ▼
événement de détection JSON (person_id, score, camera_id)
        ▲
        │  publié par le module
        │
cameras + settings (contexte de la détection : zone, rôle, seuils)
```

**Le module ne voit jamais** `students`**.** Il publie un `person_id` dans ses événements ; l'API externe fait la jointure avec `students` pour afficher le nom dans les portails.

**Le module lit** `cameras` **et** `settings` (via vue ou Redis) pour savoir quoi ingérer et comment classer ses détections.

---

## 8. Le principe à retenir

**L'API externe possède la configuration et l'identité. Le module possède les gabarits biométriques.** Le module lit `cameras` et `settings`, publie des événements sur Redis, et l'API externe consomme et joint `person_id → students`. Aucun des deux ne déborde sur le rôle de l'autre.