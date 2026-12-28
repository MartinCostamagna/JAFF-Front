export interface Cliente {
    idCliente: number;
    nombre: string;
    saldoActual: number | string;
}

export interface CreateClienteDto {
    nombre: string;
}

export type UpdateClienteDto = Partial<CreateClienteDto>;
