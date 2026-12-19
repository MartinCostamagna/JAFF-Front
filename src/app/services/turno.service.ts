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
}