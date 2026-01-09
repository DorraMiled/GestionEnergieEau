import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pompe } from '../models/pompe.model';

@Injectable({
  providedIn: 'root'
})
export class PompeService {
  private apiUrl = 'http://localhost:30099/energy/pompes/pompe';

  constructor(private http: HttpClient) { }

  getAll(): Observable<Pompe[]> {
    return this.http.get<Pompe[]>(`${this.apiUrl}/all`);
  }

  getById(id: number): Observable<Pompe> {
    return this.http.get<Pompe>(`${this.apiUrl}/get/${id}`);
  }

  create(pompe: Pompe): Observable<Pompe> {
    return this.http.post<Pompe>(`${this.apiUrl}/create`, pompe);
  }

  update(id: number, pompe: Pompe): Observable<Pompe> {
    return this.http.put<Pompe>(`${this.apiUrl}/update/${id}`, pompe);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`);
  }

  isPompeDisponible(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/disponible/${id}`);
  }
}
