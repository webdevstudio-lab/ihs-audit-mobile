/**
 * src/api/photos.api.js
 * Upload et gestion des photos d'audit.
 * Utilise multipart/form-data — requis par le backend Elysia.
 */

import { api } from "./clients";

// Mapping step key → category backend (PHOTO_CATEGORY dans constants)
export const STEP_TO_CATEGORY = {
  general: "general",
  compteur: "general", // pas de catégorie dédiée compteur → general
  generator: "generator",
  rectifier: "rectifier",
  battery: "battery",
  solar: "solar",
  fuelTank: "fuel_tank",
  earthing: "earthing",
};

/**
 * Upload une seule photo pour un audit
 * @param {string} auditId   - ID de l'audit
 * @param {string} uri       - URI local de la photo (file://)
 * @param {string} category  - Catégorie (generator, battery, etc.)
 * @returns {Promise}        - Photo créée côté serveur
 */
export async function uploadSinglePhoto(auditId, uri, category = "general") {
  // Récupère le nom du fichier depuis l'URI
  const filename = uri.split("/").pop() || `photo_${Date.now()}.jpg`;

  // Crée le FormData — React Native accepte { uri, name, type }
  const formData = new FormData();
  formData.append("photo", {
    uri,
    name: filename,
    type: "image/jpeg",
  });
  formData.append("category", category);

  return api.post(`/photos/${auditId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    // Timeout plus long pour l'upload
    timeout: 30000,
  });
}

/**
 * Upload toutes les photos d'une section en parallèle
 * @param {string}   auditId  - ID de l'audit
 * @param {string[]} uris     - Liste d'URIs locaux
 * @param {string}   stepKey  - Clé de l'étape (general, generator, etc.)
 * @returns {Promise<{uploaded: number, failed: number}>}
 */
export async function uploadStepPhotos(auditId, uris, stepKey) {
  if (!uris || uris.length === 0) return { uploaded: 0, failed: 0 };

  const category = STEP_TO_CATEGORY[stepKey] || "general";

  const results = await Promise.allSettled(
    uris.map((uri) => uploadSinglePhoto(auditId, uri, category)),
  );

  const uploaded = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;

  if (failed > 0) {
    console.warn(`[Photos] ${failed} photo(s) n'ont pas pu être uploadées`);
  }

  return { uploaded, failed };
}
