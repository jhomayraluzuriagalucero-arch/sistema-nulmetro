
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClientData {
  id?: number;
  nombre: string;
  apellido: string;
  telefono: string;
  direccion: string;
  estado: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class Client {
  private apiUrl = 'http://localhost:3001/api/clients';

  constructor(private http: HttpClient) {}

  getClients(): Observable<ClientData[]> {
    return this.http.get<ClientData[]>(this.apiUrl);
  }

  createClient(data: ClientData): Observable<ClientData> {
    return this.http.post<ClientData>(this.apiUrl, data);
  }

  updateClient(id: number, data: ClientData): Observable<ClientData> {
    return this.http.patch<ClientData>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  deleteClient(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
