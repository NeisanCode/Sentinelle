import numpy as np
from insightface.app import FaceAnalysis


class FaceEngine:
    """Encapsule les modèles InsightFace et expose detection / embedding / comparaison."""

    def __init__(self, model_name: str = 'buffalo_l', det_size=(640, 640)):
        self.app = FaceAnalysis(
            name=model_name,
            providers=[
                ('CUDAExecutionProvider', {'device_id': 0}),
                'CPUExecutionProvider',   # fallback
            ],
        )
        self.app.prepare(ctx_id=0, det_size=det_size)   # 0 = first GPU (was -1 = CPU)

    # ------------------------------------------------------------------
    # 1. DÉTECTION
    # ------------------------------------------------------------------
    def detect_faces(self, image: np.ndarray):
        """
        Détecte tous les visages dans une image BGR (format OpenCV).

        Retourne une liste de dicts :
            {
                'bbox': [x1, y1, x2, y2],       # int
                'det_score': float,             # confiance de détection
                'kps': np.ndarray (5, 2),       # points clés (yeux, nez, bouche)
            }
        """
        raw_faces = self.app.get(image)
        return [
            {
                'bbox': f.bbox.astype(int).tolist(),
                'det_score': float(f.det_score),
                'kps': f.kps,
            }
            for f in raw_faces
        ]

    # ------------------------------------------------------------------
    # 2. GÉNÉRATION D'EMBEDDING
    # ------------------------------------------------------------------
    def get_embeddings(self, image: np.ndarray):
        """
        Détecte les visages ET calcule leur embedding (vecteur 512D normalisé).

        Retourne une liste de dicts :
            {
                'bbox': [x1, y1, x2, y2],
                'det_score': float,
                'embedding': np.ndarray (512,),  # normalisé (norme = 1)
            }

        On utilise `normed_embedding` fourni par InsightFace : il est déjà
        normalisé L2, ce qui rend la similarité cosinus réductible à un simple
        produit scalaire (plus rapide et numériquement stable).
        """
        raw_faces = self.app.get(image)
        results = []
        for f in raw_faces:
            if f.normed_embedding is None:
                continue
            results.append({
                'bbox': f.bbox.astype(int).tolist(),
                'det_score': float(f.det_score),
                'embedding': f.normed_embedding.astype(np.float32),
            })
        return results

    # ------------------------------------------------------------------
    # 3. COMPARAISON
    # ------------------------------------------------------------------
    @staticmethod
    def compute_similarity(emb1: np.ndarray, emb2: np.ndarray) -> float:
        """
        Similarité cosinus entre deux embeddings DÉJÀ normalisés.
        Résultat entre -1 et 1 (en pratique entre 0 et 1 pour des visages).
        """
        return float(np.dot(emb1, emb2))

    @staticmethod
    def find_match(query_emb: np.ndarray, known_faces: dict, threshold: float = 0.5):
        """
        Cherche le meilleur candidat parmi les visages connus.

        Args:
            query_emb   : embedding normalisé du visage à identifier
            known_faces : dict { nom: embedding_normalisé }
            threshold   : seuil de similarité cosinus.
                          ~0.4 = permissif, ~0.5 = équilibré, ~0.6 = strict

        Retourne :
            (nom, score) si un match dépasse le seuil, sinon (None, meilleur_score)
        """
        best_name = None
        best_score = -1.0

        for name, emb in known_faces.items():
            score = float(np.dot(query_emb, emb))
            if score > best_score:
                best_score = score
                best_name = name

        if best_score >= threshold:
            return best_name, best_score
        return None, best_score
