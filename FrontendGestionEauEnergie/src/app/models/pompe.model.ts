export interface Pompe {
  id: number;
  reference: string;
  puissance: number;
  statut: string;
  dateMiseEnService: string | Date;
}
