export interface Candidature {
  id: number;
  candidateId: number;
  candidateName: string; // Nom complet du candidat
  offreId: number;
  offreTitle: string;
  status: string;
  score?: number | null;
  decision?: string | null;
}
