import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class MarcaService {
    private readonly baseUrl = 'http://localhost:3000/marcas';

    constructor(private http: HttpClient) { }

    obtenerMarcas(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}`);
    }

    crearMarca(dto: { nombre: string }): Observable<any> {
        return this.http.post<any>(this.baseUrl, dto);
    }

    actualizarMarca(id: number, dto: { nombre: string }): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/${id}`, dto);
    }
}