import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class CuentaDestinoService {
    private readonly baseUrl = `${environment.apiUrl}/cuentas-destino`;

    constructor(private http: HttpClient) { }

    obtenerCuentasDestino(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}`);
    }
}