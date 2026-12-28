import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClienteService } from '../../../services/cliente.service';
import { Cliente, CreateClienteDto } from '../../../interfaces/cliente.interface';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './clientes.html',
  styleUrls: ['./clientes.css']
})
export class Clientes implements OnInit {
  clienteForm!: FormGroup;
  listaClientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];
  filtroTexto: string = '';
  clienteEditando: Cliente | null = null;

  constructor(
    private fb: FormBuilder,
    private clienteService: ClienteService
  ) { }

  ngOnInit(): void {
    this.clienteForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.cargarClientes();
  }

  cargarClientes(): void {
    this.clienteService.obtenerClientes().subscribe({
      next: (clientes) => {
        this.listaClientes = clientes;
        this.filtrarClientes();
      },
      error: () => alert('Error al cargar los clientes.')
    });
  }

  filtrarClientes(): void {
    const termino = this.filtroTexto.trim().toLowerCase();
    if (!termino) {
      this.clientesFiltrados = [...this.listaClientes];
    } else {
      this.clientesFiltrados = this.listaClientes.filter((c) =>
        c.nombre.toLowerCase().includes(termino)
      );
    }
  }

  obtenerSaldoNumerico(cliente: Cliente): number {
    return Number(cliente.saldoActual) || 0;
  }

  guardarCliente(): void {
    if (this.clienteForm.invalid) return;

    const dto: CreateClienteDto = { nombre: this.clienteForm.value.nombre.trim() };

    if (this.clienteEditando) {
      this.clienteService.actualizarCliente(this.clienteEditando.idCliente, dto).subscribe({
        next: () => {
          this.cancelarEdicion();
          this.cargarClientes();
        },
        error: (err) => alert(err.error?.message || 'Error al actualizar el cliente.')
      });
    } else {
      this.clienteService.crearCliente(dto).subscribe({
        next: () => {
          this.clienteForm.reset();
          this.cargarClientes();
        },
        error: (err) => alert(err.error?.message || 'Error al registrar el cliente.')
      });
    }
  }

  seleccionarParaEditar(cliente: Cliente): void {
    this.clienteEditando = cliente;
    this.clienteForm.patchValue({ nombre: cliente.nombre });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.clienteEditando = null;
    this.clienteForm.reset();
  }
}
