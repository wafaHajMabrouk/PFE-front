export interface Offre {
  id?: number;
  titre: string;
  description: string;
  categorie: string;
  motCle: string;
  dateLimite?: string;          // format YYYY-MM-DD (ex: "2026-12-31")
  maxCandidatures?: number;     // null = pas de limite
  statut?: string;              // "OUVERT" ou "FERME" (retourné par le backend)
}
