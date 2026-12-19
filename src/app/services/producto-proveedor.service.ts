import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ProductoProveedorService {
    private readonly baseUrl = `${environment.apiUrl}/productos-proveedores`;

    constructor(private http: HttpClient) { }

    obtenerPorProducto(idProducto: string): Observable<any[]> {
        const params = new HttpParams().set('idProducto', idProducto);
        return this.http.get<any[]>(this.baseUrl, { params });
    }

    crear(dto: { idProducto: string; idProveedor: number; precioCosto: number }): Observable<any> {
        return this.http.post<any>(this.baseUrl, dto);
    }

    actualizar(idProductoProveedor: number, dto: { precioCosto: number }): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/${idProductoProveedor}`, dto);
    }
}
