import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConsommationElectrique } from '../models/consommation-electrique.model';

@Injectable({
  providedIn: 'root'
})
export class ConsommationService {
  private apiUrl = 'http://localhost:30099/energy/consommations/consommation';

  constructor(private http: HttpClient) { }

  create(consommation: ConsommationElectrique): Observable<ConsommationElectrique> {
    return this.http.post<ConsommationElectrique>(`${this.apiUrl}/create`, consommation);
  }

  getByPompe(pompeId: number): Observable<ConsommationElectrique[]> {
    return this.http.get<ConsommationElectrique[]>(`${this.apiUrl}/pompe/${pompeId}`);
  }

  getAll(): Observable<ConsommationElectrique[]> {
    return this.http.get<ConsommationElectrique[]>(`${this.apiUrl}/all`);
  }

  getTotalEnergie(pompeId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/energieTotale/${pompeId}`);
  }

  update(consommation: ConsommationElectrique): Observable<ConsommationElectrique> {
    return this.http.put<ConsommationElectrique>(`${this.apiUrl}/update`, consommation);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`);
  }
}
