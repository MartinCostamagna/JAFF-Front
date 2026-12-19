import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class VentaService {
    private readonly baseUrl = `${environment.apiUrl}/ventas`;

    constructor(private http: HttpClient) { }

    registrarVenta(ventaDto: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}`, ventaDto);
    }

}