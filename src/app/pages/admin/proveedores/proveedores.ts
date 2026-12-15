import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProveedorService } from '../../../services/proveedor.service';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './proveedores.html',
  styleUrls: ['./proveedores.css']
})
export class Proveedores implements OnInit {
  proveedorForm!: FormGroup;
  listaProveedores: any[] = [];
  proveedoresFiltrados: any[] = [];
  filtroTexto: string = '';
  proveedorEditando: any = null;

  constructor(
    private fb: FormBuilder,
    private proveedorService: ProveedorService
  ) { }

  ngOnInit(): void {
    this.proveedorForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.proveedorService.obtenerProveedores().subscribe({
      next: (proveedores) => {
        this.listaProveedores = proveedores;
        this.filtrarProveedores();
      },
      error: () => alert('Error al cargar los proveedores.')
    });
  }

  filtrarProveedores(): void {
    const termino = this.filtroTexto.trim().toLowerCase();
    if (!termino) {
      this.proveedoresFiltrados = [...this.listaProveedores];
    } else {
      this.proveedoresFiltrados = this.listaProveedores.filter((p) =>
        p.nombre.toLowerCase().includes(termino)
      );
    }
  }

  guardarProveedor(): void {
    if (this.proveedorForm.invalid) return;

    const dto = { nombre: this.proveedorForm.value.nombre.trim() };

    if (this.proveedorEditando) {
      this.proveedorService.actualizarProveedor(this.proveedorEditando.idProveedor, dto).subscribe({
        next: () => {
          this.cancelarEdicion();
          this.cargarProveedores();
        },
        error: (err) => alert(err.error?.message || 'Error al actualizar el proveedor.')
      });
    } else {
      this.proveedorService.crearProveedor(dto).subscribe({
        next: () => {
          this.proveedorForm.reset();
          this.cargarProveedores();
        },
        error: (err) => alert(err.error?.message || 'Error al registrar el proveedor.')
      });
    }
  }

  seleccionarParaEditar(proveedor: any): void {
    this.proveedorEditando = proveedor;
    this.proveedorForm.patchValue({ nombre: proveedor.nombre });
  }

  cancelarEdicion(): void {
    this.proveedorEditando = null;
    this.proveedorForm.reset();
  }
}