import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoriaService } from '../../../services/categoria.service';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './categorias.html',
  styleUrls: ['./categorias.css']
})
export class Categorias implements OnInit {
  categoriaForm!: FormGroup;
  listaCategorias: any[] = [];
  categoriasFiltradas: any[] = [];
  filtroTexto: string = '';
  categoriaEditando: any = null;

  constructor(
    private fb: FormBuilder,
    private categoriaService: CategoriaService
  ) { }

  ngOnInit(): void {
    this.categoriaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.categoriaService.obtenerCategorias().subscribe({
      next: (categorias) => {
        this.listaCategorias = categorias;
        this.filtrarCategorias();
      },
      error: () => alert('Error al cargar las categorías.')
    });
  }

  filtrarCategorias(): void {
    const termino = this.filtroTexto.trim().toLowerCase();
    if (!termino) {
      this.categoriasFiltradas = [...this.listaCategorias];
    } else {
      this.categoriasFiltradas = this.listaCategorias.filter((c) =>
        c.nombre.toLowerCase().includes(termino)
      );
    }
  }

  guardarCategoria(): void {
    if (this.categoriaForm.invalid) return;

    const dto = { nombre: this.categoriaForm.value.nombre.trim() };

    if (this.categoriaEditando) {
      this.categoriaService.actualizarCategoria(this.categoriaEditando.idCategoria, dto).subscribe({
        next: () => {
          this.cancelarEdicion();
          this.cargarCategorias();
        },
        error: (err) => alert(err.error?.message || 'Error al actualizar la categoría.')
      });
    } else {
      this.categoriaService.crearCategoria(dto).subscribe({
        next: () => {
          this.categoriaForm.reset();
          this.cargarCategorias();
        },
        error: (err) => alert(err.error?.message || 'Error al registrar la categoría.')
      });
    }
  }

  seleccionarParaEditar(categoria: any): void {
    this.categoriaEditando = categoria;
    this.categoriaForm.patchValue({ nombre: categoria.nombre });
  }

  cancelarEdicion(): void {
    this.categoriaEditando = null;
    this.categoriaForm.reset();
  }
}