import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MarcaService } from '../../../services/marca.service';

@Component({
  selector: 'app-marcas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './marcas.html',
  styleUrls: ['./marcas.css']
})
export class Marcas implements OnInit {
  marcaForm!: FormGroup;
  listaMarcas: any[] = [];
  marcasFiltradas: any[] = [];
  filtroTexto: string = '';
  marcaEditando: any = null;

  constructor(
    private fb: FormBuilder,
    private marcaService: MarcaService
  ) { }

  ngOnInit(): void {
    this.marcaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.cargarMarcas();
  }

  cargarMarcas(): void {
    this.marcaService.obtenerMarcas().subscribe({
      next: (marcas) => {
        this.listaMarcas = marcas;
        this.filtrarMarcas();
      },
      error: () => alert('Error al cargar las marcas.')
    });
  }

  filtrarMarcas(): void {
    const termino = this.filtroTexto.trim().toLowerCase();
    if (!termino) {
      this.marcasFiltradas = [...this.listaMarcas];
    } else {
      this.marcasFiltradas = this.listaMarcas.filter((m) =>
        m.nombre.toLowerCase().includes(termino)
      );
    }
  }

  guardarMarca(): void {
    if (this.marcaForm.invalid) return;

    const dto = { nombre: this.marcaForm.value.nombre.trim() };

    if (this.marcaEditando) {
      this.marcaService.actualizarMarca(this.marcaEditando.idMarca, dto).subscribe({
        next: () => {
          this.cancelarEdicion();
          this.cargarMarcas();
        },
        error: (err) => alert(err.error?.message || 'Error al actualizar la marca.')
      });
    } else {
      this.marcaService.crearMarca(dto).subscribe({
        next: () => {
          this.marcaForm.reset();
          this.cargarMarcas();
        },
        error: (err) => alert(err.error?.message || 'Error al registrar la marca.')
      });
    }
  }

  seleccionarParaEditar(marca: any): void {
    this.marcaEditando = marca;
    this.marcaForm.patchValue({ nombre: marca.nombre });
  }

  cancelarEdicion(): void {
    this.marcaEditando = null;
    this.marcaForm.reset();
  }
}