import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StatistiquesEnergie {
  energieTotale: number;
  energieMoyenne: number;
  energieMin: number;
  energieMax: number;
  nombreMesures: number;
  dureeTotale: number;
}

export interface TendanceEnergie {
  periode: string;
  energieConsommee: number;
  nombreMesures: number;
  dureeTotale: number;
}

export interface ComparaisonPompes {
  pompeId: number;
  pompeReference: string;
  energieTotale: number;
  energieMoyenne: number;
  nombreMesures: number;
  efficacite: number;
}

export interface DashboardStats {
  aujourdhui: StatistiquesEnergie;
  derniereSemaine: StatistiquesEnergie;
  dernierMois: StatistiquesEnergie;
  total: StatistiquesEnergie;
  nombrePompes: number;
  nombreMesures: number;
}

@Injectable({
  providedIn: 'root'
})
export class SuiviEnergiqueService {
  private apiUrl = 'http://localhost:30099/energy/consommations/consommation';

  constructor(private http: HttpClient) { }

  /**
   * Historique complet des consommations
   */
  getHistoriqueComplet(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/historique`);
  }

  /**
   * Historique par pompe
   */
  getHistoriqueByPompe(pompeId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/historique/pompe/${pompeId}`);
  }

  /**
   * Statistiques par période
   */
  getStatistiquesPeriode(debut: Date, fin: Date, pompeId?: number): Observable<StatistiquesEnergie> {
    let params = new HttpParams()
      .set('debut', debut.toISOString())
      .set('fin', fin.toISOString());
    
    if (pompeId) {
      params = params.set('pompeId', pompeId.toString());
    }

    return this.http.get<StatistiquesEnergie>(`${this.apiUrl}/statistiques/periode`, { params });
  }

  /**
   * Tendances énergétiques
   * @param granularite - 'jour', 'semaine', ou 'mois'
   */
  getTendances(debut: Date, fin: Date, granularite: string = 'jour', pompeId?: number): Observable<TendanceEnergie[]> {
    let params = new HttpParams()
      .set('debut', debut.toISOString())
      .set('fin', fin.toISOString())
      .set('granularite', granularite);
    
    if (pompeId) {
      params = params.set('pompeId', pompeId.toString());
    }

    return this.http.get<TendanceEnergie[]>(`${this.apiUrl}/tendances`, { params });
  }

  /**
   * Comparaison entre pompes
   */
  comparerPompes(debut: Date, fin: Date): Observable<ComparaisonPompes[]> {
    const params = new HttpParams()
      .set('debut', debut.toISOString())
      .set('fin', fin.toISOString());

    return this.http.get<ComparaisonPompes[]>(`${this.apiUrl}/comparaison-pompes`, { params });
  }

  /**
   * Statistiques rapides pour dashboard
   */
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard`);
  }

  /**
   * Méthodes utilitaires pour les périodes prédéfinies
   */
  
  getStatsAujourdhui(pompeId?: number): Observable<StatistiquesEnergie> {
    const debut = new Date();
    debut.setHours(0, 0, 0, 0);
    const fin = new Date();
    return this.getStatistiquesPeriode(debut, fin, pompeId);
  }

  getStatsSemaine(pompeId?: number): Observable<StatistiquesEnergie> {
    const fin = new Date();
    const debut = new Date();
    debut.setDate(debut.getDate() - 7);
    return this.getStatistiquesPeriode(debut, fin, pompeId);
  }

  getStatsMois(pompeId?: number): Observable<StatistiquesEnergie> {
    const fin = new Date();
    const debut = new Date();
    debut.setMonth(debut.getMonth() - 1);
    return this.getStatistiquesPeriode(debut, fin, pompeId);
  }

  getTendancesJournalieres(jours: number = 30, pompeId?: number): Observable<TendanceEnergie[]> {
    const fin = new Date();
    const debut = new Date();
    debut.setDate(debut.getDate() - jours);
    return this.getTendances(debut, fin, 'jour', pompeId);
  }

  getTendancesHebdomadaires(semaines: number = 12, pompeId?: number): Observable<TendanceEnergie[]> {
    const fin = new Date();
    const debut = new Date();
    debut.setDate(debut.getDate() - (semaines * 7));
    return this.getTendances(debut, fin, 'semaine', pompeId);
  }

  getTendancesMensuelles(mois: number = 12, pompeId?: number): Observable<TendanceEnergie[]> {
    const fin = new Date();
    const debut = new Date();
    debut.setMonth(debut.getMonth() - mois);
    return this.getTendances(debut, fin, 'mois', pompeId);
  }
}
