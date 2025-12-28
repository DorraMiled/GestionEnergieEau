import { Pompe } from './pompe.model';

export interface ConsommationElectrique {
  id?: number;
  energieUtilisee: number;
  duree: number;
  dateMesure: string | Date;
  pompe?: Partial<Pompe>;
}
