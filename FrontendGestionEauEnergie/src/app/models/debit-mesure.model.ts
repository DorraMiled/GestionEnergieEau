import { Pompe } from './pompe.model';

export interface DebitMesure {
  id: number;
  debit: number;
  dateMesure: string | Date;
  unite: string;
  pompeId: number;
  pompe?: Pompe;
}
