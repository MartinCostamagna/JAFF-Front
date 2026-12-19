import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ProductoService {
    private readonly baseUrl = `${environment.apiUrl}/productos`;

    constructor(private http: HttpClient) { }

    obtenerProductos(): Observable<any[]> {
        return this.http.get<any[]>(this.baseUrl);
    }

    obtenerPorCodigo(codigoDeBarras: string): Observable<any> {
        return this.http.get<any>(`${this.baseUrl}/${codigoDeBarras}`);
    }

    crearProducto(dto: any): Observable<any> {
        return this.http.post<any>(this.baseUrl, dto);
    }

    actualizarProducto(codigoDeBarras: string, dto: any): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/${codigoDeBarras}`, dto);
    }
}