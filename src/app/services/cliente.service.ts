import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cliente, CreateClienteDto, UpdateClienteDto } from '../interfaces/cliente.interface';

@Injectable({
    providedIn: 'root'
})
export class ClienteService {
    private readonly baseUrl = `${environment.apiUrl}/clientes`;

    constructor(private http: HttpClient) { }

    obtenerClientes(): Observable<Cliente[]> {
        return this.http.get<Cliente[]>(this.baseUrl);
    }

    obtenerPorId(id: number): Observable<Cliente> {
        return this.http.get<Cliente>(`${this.baseUrl}/${id}`);
    }

    crearCliente(dto: CreateClienteDto): Observable<Cliente> {
        return this.http.post<Cliente>(this.baseUrl, dto);
    }

    actualizarCliente(id: number, dto: UpdateClienteDto): Observable<Cliente> {
        return this.http.patch<Cliente>(`${this.baseUrl}/${id}`, dto);
    }
}
