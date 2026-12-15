import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CategoriaService {
    private readonly baseUrl = 'http://localhost:3000/categorias';

    constructor(private http: HttpClient) { }

    obtenerCategorias(): Observable<any[]> {
        return this.http.get<any[]>(this.baseUrl);
    }

    crearCategoria(dto: { nombre: string }): Observable<any> {
        return this.http.post<any>(this.baseUrl, dto);
    }

    actualizarCategoria(id: number, dto: { nombre: string }): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/${id}`, dto);
    }
}