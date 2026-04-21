// src/app/Models/dashboard-stats.model.ts
export interface DashboardStats {
  totalCandidatures: number;
  candidaturesNouvelles: number;
  candidaturesAcceptees: number;      // ← AJOUTÉ
  entretiensPlanifies: number;
  offresOuvertes: number;             // ← AJOUTÉ
  offresFermees: number;              // ← AJOUTÉ
  notificationsEnvoyees: number;

  // Optionnel : pour les graphiques mensuels
  monthlyCandidatures?: number[];
  monthlyNewCandidatures?: number[];
}
