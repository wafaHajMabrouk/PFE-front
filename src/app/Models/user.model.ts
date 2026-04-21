export interface User {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  password?: string;
  role: 'CANDIDATE' | 'RECRUTEUR' | 'RH' | 'ADMIN';

  status?: 'PENDING' | 'APPROVED' | 'REJECTED'; // ✅

  adresse?: string;
  competences?: string;
  niveauExperience?: string;
  departement?: string;
  niveauResponsabilite?: string;
  entreprise?: string;
  poste?: string;
  siteEntreprise?: string;
}
