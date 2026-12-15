import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ProveedorService {
    private readonly baseUrl = 'http://localhost:3000/proveedores';

    constructor(private http: HttpClient) { }

    obtenerProveedores(): Observable<any[]> {
        return this.http.get<any[]>(this.baseUrl);
    }

    crearProveedor(dto: { nombre: string }): Observable<any> {
        return this.http.post<any>(this.baseUrl, dto);
    }

    actualizarProveedor(id: number, dto: { nombre: string }): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/${id}`, dto);
    }
}