import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClienteService } from '../../../services/cliente.service';
import { MovimientoCuentaCorrienteService } from '../../../services/movimiento-cuenta-corriente.service';
import { Cliente } from '../../../interfaces/cliente.interface';
import { MovimientoCuentaCorriente, CreateMovimientoCuentaCorrienteDto } from '../../../interfaces/movimiento-cta-corriente.interface';

@Component({
  selector: 'app-cliente-detalle',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './clientes-detalle.html',
  styleUrls: ['./clientes-detalle.css']
})
export class ClienteDetalle implements OnInit {
  pagoForm!: FormGroup;
  idCliente!: number;
  cliente: Cliente | null = null;
  movimientos: MovimientoCuentaCorriente[] = [];
  guardando = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private clienteService: ClienteService,
    private movimientoService: MovimientoCuentaCorrienteService
  ) { }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.idCliente = Number(idParam);

    this.pagoForm = this.fb.group({
      fecha: [this.fechaHoy(), Validators.required],
      monto: [null, [Validators.required, Validators.min(0.01)]]
    });

    if (this.idCliente) {
      this.cargarDatos();
    }
  }

  get saldoNumerico(): number {
    return Number(this.cliente?.saldoActual ?? 0) || 0;
  }

  obtenerMontoNumerico(mov: MovimientoCuentaCorriente): number {
    return Number(mov.monto) || 0;
  }

  private fechaHoy(): string {
    return new Date().toISOString().split('T')[0];
  }

  cargarDatos(): void {
    this.clienteService.obtenerPorId(this.idCliente).subscribe({
      next: (cliente) => (this.cliente = cliente),
      error: () => alert('Error al cargar los datos del cliente.')
    });

    this.movimientoService.obtenerPorCliente(this.idCliente).subscribe({
      next: (lista) => {
        this.movimientos = [...lista].sort((a, b) => b.idMovimiento - a.idMovimiento);
      },
      error: () => alert('Error al cargar el historial de movimientos.')
    });
  }

  registrarPago(): void {
    if (this.pagoForm.invalid || !this.idCliente) return;

    this.guardando = true;
    const dto: CreateMovimientoCuentaCorrienteDto = {
      fecha: this.pagoForm.value.fecha,
      tipo: 'Pago',
      monto: Number(this.pagoForm.value.monto),
      idCliente: this.idCliente
    };

    this.movimientoService.registrarMovimiento(dto).subscribe({
      next: () => {
        this.guardando = false;
        this.pagoForm.reset({ fecha: this.fechaHoy(), monto: null });
        this.cargarDatos();
      },
      error: (err) => {
        this.guardando = false;
        alert(err.error?.message || 'Error al registrar el pago.');
      }
    });
  }
}
