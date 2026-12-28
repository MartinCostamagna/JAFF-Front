import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class TurnoService {
    private readonly baseUrl = `${environment.apiUrl}/turnos`;

    constructor(private http: HttpClient) { }

    verificarTurnoActivo(): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/activo`);
    }

    obtenerTurnos(): Observable<any[]> {
        return this.http.get<any[]>(this.baseUrl);
    }

    abrirTurno(dto: { fechaInicio: string; horaInicio: string; idUsuario: number; montoInicial: number; }): Observable<any> {
        return this.http.post<any>(this.baseUrl, dto);
    }

    cerrarTurno(idTurno: number, montoEfectivoContado: number): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/${idTurno}/cerrar`, {
            montoEfectivoContado
        });
    }
}