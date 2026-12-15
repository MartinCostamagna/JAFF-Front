import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CuentaDestinoService {
    private readonly baseUrl = 'http://localhost:3000/cuentas-destino';

    constructor(private http: HttpClient) { }

    obtenerCuentasDestino(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}`);
    }
}