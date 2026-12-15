import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ClienteService {
    private readonly baseUrl = 'http://localhost:3000/clientes';

    constructor(private http: HttpClient) { }

    obtenerClientes(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}`);
    }

}