import cv2
import numpy as np
from face_engine import FaceEngine
from face_store import JsonFaceStore


def main():
    print("Chargement du moteur...")
    engine = FaceEngine(model_name="buffalo_l")
    store = JsonFaceStore("faces_db.json")
    print(f"Base chargée : {len(store)} visage(s) connu(s) -> {store.list_names()}")

    THRESHOLD = 0.5

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Erreur : caméra inaccessible.")
        return

    print("\nCommandes :")
    print("  [e] Enrôler le visage le plus grand de la frame (demande un nom)")
    print("  [d] Supprimer un nom de la base")
    print("  [q] Quitter\n")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # 1. Détection + embedding en un seul passage
        faces = engine.get_embeddings(frame)
        known = store.get_all()

        # 2. Pour chaque visage, tenter la reconnaissance
        for face in faces:
            x1, y1, x2, y2 = face["bbox"]

            if known:
                name, score = engine.find_match(face["embedding"], known, THRESHOLD)
            else:
                name, score = None, 0.0

            # Couleur : vert si reconnu, orange sinon
            color = (0, 255, 0) if name else (0, 165, 255)
            label = f"{name} ({score:.2f})" if name else f"Inconnu ({score:.2f})"

            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            cv2.putText(
                frame, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2
            )

        cv2.imshow("Reconnaissance faciale", frame)

        key = cv2.waitKey(1) & 0xFF

        if key == ord("q"):
            break

        # --- Enrôlement ---
        elif key == ord("e"):
            if not faces:
                print("Aucun visage détecté, impossible d'enrôler.")
                continue

            # Choisit le visage avec la plus grande bbox (le plus proche de la caméra)
            biggest = max(
                faces,
                key=lambda f: (f["bbox"][2] - f["bbox"][0])
                * (f["bbox"][3] - f["bbox"][1]),
            )

            name = input("Nom à enrôler : ").strip()
            if not name:
                print("Nom vide, annulé.")
                continue

            try:
                store.add(name, biggest["embedding"], overwrite=False)
                print(f"'{name}' enrôlé avec succès.")
            except ValueError as e:
                overwrite = input(f"{e} Écraser ? (o/n) : ").strip().lower()
                if overwrite == "o":
                    store.add(name, biggest["embedding"], overwrite=True)
                    print(f"'{name}' mis à jour.")

        # --- Suppression ---
        elif key == ord("d"):
            name = input("Nom à supprimer : ").strip()
            if name in store.list_names():
                store.remove(name)
                print(f"'{name}' supprimé.")
            else:
                print(f"'{name}' introuvable.")

    cap.release()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
