import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservoir } from '../models/reservoir.model';

@Injectable({
  providedIn: 'root'
})
export class ReservoirService {
  private apiUrl = 'http://localhost:30099/water/reservoirs/reservoir';

  constructor(private http: HttpClient) { }

  getAll(): Observable<Reservoir[]> {
    return this.http.get<Reservoir[]>(`${this.apiUrl}/all`);
  }

  getById(id: number): Observable<Reservoir> {
    return this.http.get<Reservoir>(`${this.apiUrl}/${id}`);
  }

  create(reservoir: Reservoir): Observable<Reservoir> {
    return this.http.post<Reservoir>(`${this.apiUrl}/create`, reservoir);
  }

  getTauxRemplissage(id: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/${id}/tauxRemplissage`);
  }

  updateVolume(id: number, volume: number): Observable<Reservoir> {
    return this.http.post<Reservoir>(`${this.apiUrl}/${id}/volume`, volume);
  }

  update(reservoir: Reservoir): Observable<Reservoir> {
    return this.http.put<Reservoir>(`${this.apiUrl}/update`, reservoir);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`);
  }
}
