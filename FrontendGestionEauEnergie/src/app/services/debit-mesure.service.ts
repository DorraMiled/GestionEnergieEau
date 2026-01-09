import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DebitMesure } from '../models/debit-mesure.model';

@Injectable({
  providedIn: 'root'
})
export class DebitMesureService {
  private apiUrl = 'http://localhost:30099/water/debits/debit';

  constructor(private http: HttpClient) { }

  create(debit: DebitMesure): Observable<DebitMesure> {
    return this.http.post<DebitMesure>(this.apiUrl, debit);
  }

  getByPompe(pompeId: number): Observable<DebitMesure[]> {
    return this.http.get<DebitMesure[]>(`${this.apiUrl}/pompe/${pompeId}`);
  }

  getAll(): Observable<DebitMesure[]> {
    return this.http.get<DebitMesure[]>(`${this.apiUrl}/all`);
  }
  update(debit: DebitMesure): Observable<DebitMesure> {
    return this.http.put<DebitMesure>(`${this.apiUrl}/update`, debit);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`);
  }
}
