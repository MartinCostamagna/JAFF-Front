import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MovimientoCuentaCorriente, CreateMovimientoCuentaCorrienteDto } from '../interfaces/movimiento-cta-corriente.interface';

@Injectable({
    providedIn: 'root'
})
export class MovimientoCuentaCorrienteService {
    private readonly baseUrl = `${environment.apiUrl}/movimientos-cuenta-corriente`;

    constructor(private http: HttpClient) { }

    obtenerPorCliente(idCliente: number): Observable<MovimientoCuentaCorriente[]> {
        const params = new HttpParams().set('idCliente', idCliente.toString());
        return this.http.get<MovimientoCuentaCorriente[]>(this.baseUrl, { params });
    }

    registrarMovimiento(dto: CreateMovimientoCuentaCorrienteDto): Observable<MovimientoCuentaCorriente> {
        return this.http.post<MovimientoCuentaCorriente>(this.baseUrl, dto);
    }
}
