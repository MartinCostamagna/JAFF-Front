import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class TurnoService {
    private readonly baseUrl = 'http://localhost:3000/turnos';

    constructor(private http: HttpClient) { }

    verificarTurnoActivo(): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/activo`);
    }
}