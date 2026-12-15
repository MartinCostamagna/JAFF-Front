import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class MetodoPagoService {
    private readonly baseUrl = 'http://localhost:3000/metodos-pago';

    constructor(private http: HttpClient) { }

    obtenerMetodosPago(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}`);
    }

}
