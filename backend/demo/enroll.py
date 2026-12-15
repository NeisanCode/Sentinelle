"""
1. Enrôle un visage depuis une image fixe (écrit dans faces_db.json).
2. Ouvre la webcam et reconnaît les visages en temps réel.
3. Affiche 'Inconnu' si le visage n'est pas dans la base.

Usage :
    uv run python enroll_then_recognize.py <nom> <chemin_image>
"""

import os
import sys

import cv2
import numpy as np
from face_engine import FaceEngine
from face_store import JsonFaceStore

# Chemin de l'image à enrôler (votre fichier)
IMAGE_PATH = "C:/Users/miste/OneDrive/Images/Camera Roll/WIN_20261210_10_26_31_Pro.jpg"
DB_PATH = "faces_db.json"

# Seuil de similarité cosinus. Ajustez si nécessaire.
# 0.5 = équilibré, 0.4 = permissif, 0.6 = strict
THRESHOLD = 0.5


def enroll_from_image(engine: FaceEngine, store: JsonFaceStore, name: str, image_path: str):
    """
    Charge l'image, extrait l'embedding du visage le plus grand,
    et l'enregistre dans le store sous le nom donné.
    """
    image = cv2.imread(image_path)
    if image is None:
        raise SystemExit(f"Impossible de lire l'image : {image_path}")

    print(f"Image chargée : shape={image.shape}, dtype={image.dtype}")

    faces = engine.get_embeddings(image)
    if not faces:
        raise SystemExit("Aucun visage détecté dans l'image d'enrôlement.")

    # Prend le visage le plus grand (le plus proche de la caméra)
    biggest = max(
        faces,
        key=lambda f: (f['bbox'][2] - f['bbox'][0]) * (f['bbox'][3] - f['bbox'][1])
    )

    print(f"Visage retenu : bbox={biggest['bbox']}, det_score={biggest['det_score']:.3f}")

    try:
        store.add(name, biggest['embedding'], overwrite=False)
        print(f"'{name}' enrôlé avec succès dans {DB_PATH}.")
    except ValueError:
        answer = input(f"'{name}' existe déjà. Écraser ? (o/n) : ").strip().lower()
        if answer == 'o':
            store.add(name, biggest['embedding'], overwrite=True)
            print(f"'{name}' mis à jour.")
        else:
            print("Enrôlement annulé.")


def recognize_from_webcam(engine: FaceEngine, store: JsonFaceStore):
    """
    Ouvre la webcam et reconnaît les visages en temps réel.
    Affiche le nom si reconnu, 'Inconnu' sinon.
    """
    known = store.get_all()
    if not known:
        print("Base vide : tout visage sera 'Inconnu'.")
    else:
        print(f"Base chargée : {list(known.keys())}")

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise SystemExit("Impossible d'ouvrir la caméra.")

    print("Webcam ouverte. Appuyez sur 'q' pour quitter.")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        faces = engine.get_embeddings(frame)

        for face in faces:
            x1, y1, x2, y2 = face['bbox']

            if known:
                name, score = engine.find_match(face['embedding'], known, THRESHOLD)
            else:
                name, score = None, 0.0

            if name:
                color = (0, 255, 0)   # vert = reconnu
                label = f"{name} ({score:.2f})"
            else:
                color = (0, 0, 255)   # rouge = inconnu
                label = f"Inconnu (best: {score:.2f})"

            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            cv2.putText(frame, label, (x1, y1 - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

        cv2.imshow('Reconnaissance faciale', frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()


def main():
    # ------------------------------------------------------------------
    # 1. Initialisation unique du moteur (chargement buffalo_l)
    # ------------------------------------------------------------------
    print("Chargement du moteur InsightFace...")
    engine = FaceEngine(model_name='buffalo_l')
    store = JsonFaceStore(DB_PATH)

    # ------------------------------------------------------------------
    # 2. Enrôlement depuis l'image fixe
    # ------------------------------------------------------------------
    # Le nom vient de l'argument, ou "Moi" par défaut
    name = sys.argv[1] if len(sys.argv) > 1 else "Moi"
    image_path = sys.argv[2] if len(sys.argv) > 2 else IMAGE_PATH

    if not os.path.isfile(image_path):
        raise SystemExit(f"Fichier introuvable : {image_path}")

    enroll_from_image(engine, store, name, image_path)

    # ------------------------------------------------------------------
    # 3. Reconnaissance webcam
    # ------------------------------------------------------------------
    recognize_from_webcam(engine, store)


if __name__ == "__main__":
    main()