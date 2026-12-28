export type TipoMovimiento = 'Venta' | 'Pago';

export interface MovimientoCuentaCorriente {
    idMovimiento: number;
    fecha: string;
    tipo: TipoMovimiento;
    monto: number | string;
    idCliente: number;
    idVenta?: number | null;
}

export interface CreateMovimientoCuentaCorrienteDto {
    fecha: string;
    tipo: TipoMovimiento;
    monto: number;
    idCliente: number;
    idVenta?: number;
}
