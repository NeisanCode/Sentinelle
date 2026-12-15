import json
import os

import numpy as np


class JsonFaceStore:
    """Stocke les embeddings dans un fichier JSON, sous forme de listes de floats."""

    def __init__(self, path: str = "faces_db.json"):
        self.path = path
        self._data: dict[str, np.ndarray] = {}
        self._load()

    def _load(self):
        if not os.path.exists(self.path):
            self._data = {}
            return
        with open(self.path, "r+", encoding="utf-8") as f:
            raw = json.load(f)
        # Conversion listes -> np.ndarray float32 normalisé
        self._data = {
            name: np.asarray(vec, dtype=np.float32) for name, vec in raw.items()
        }

    def _save(self):
        raw = {name: emb.tolist() for name, emb in self._data.items()}
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(raw, f, indent=2)

    def add(self, name: str, embedding: np.ndarray, overwrite: bool = False):
        if name in self._data and not overwrite:
            raise ValueError(f"'{name}' existe déjà. Utilisez overwrite=True.")
        self._data[name] = embedding.astype(np.float32)
        self._save()

    def remove(self, name: str):
        if name in self._data:
            del self._data[name]
            self._save()

    def get_all(self) -> dict[str, np.ndarray]:
        return dict(self._data)

    def list_names(self) -> list[str]:
        return list(self._data.keys())

    def __len__(self):
        return len(self._data)
