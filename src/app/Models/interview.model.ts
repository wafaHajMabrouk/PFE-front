export interface Interview {
  id?: number;
  candidatureId?: number;
  recruteurId?: number;
  candidateName?: string;
  recruteurName?: string;
  type: string;
  statut?: string;
  dateHeure: string;
  feedback?: string;
  score?: number;
}
