import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class VentaService {
    private readonly baseUrl = 'http://localhost:3000/ventas';

    constructor(private http: HttpClient) { }

    registrarVenta(ventaDto: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}`, ventaDto);
    }

}