import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Alerte {
  pompeId: number;
  energieUtilisee: number;
  dateAlerte: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AlerteService {
  private apiUrl = 'http://localhost:30099/water/alertes/all'; // Via Gateway

  constructor(private http: HttpClient) {}

  getAlertes(): Observable<Alerte[]> {
    return this.http.get<Alerte[]>(this.apiUrl);
  }
}
