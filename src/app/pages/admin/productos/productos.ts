import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../../services/producto.service';
import { MarcaService } from '../../../services/marca.service';
import { CategoriaService } from '../../../services/categoria.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css']
})
export class Productos implements OnInit {
  productoForm!: FormGroup;
  listaProductos: any[] = [];
  productosFiltrados: any[] = [];
  listaMarcas: any[] = [];
  listaCategorias: any[] = [];

  filtroTexto: string = '';
  productoEditando: any = null;

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoService,
    private marcaService: MarcaService,
    private categoriaService: CategoriaService
  ) { }

  ngOnInit(): void {
    this.productoForm = this.fb.group({
      codigoDeBarras: ['', Validators.required],
      descripcion: ['', Validators.required],
      idMarca: [null, Validators.required],
      idCategoria: [null, Validators.required],
      unidadMedida: ['Unidad', Validators.required],
      porcentajeGanancia: [0, [Validators.required, Validators.min(0)]],
      precioVenta: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      stockMinimo: [0, [Validators.required, Validators.min(0)]],
      esElaborado: [false]
    });

    this.cargarCatalogos();
    this.cargarProductos();
  }

  cargarCatalogos(): void {
    this.marcaService.obtenerMarcas().subscribe({
      next: (marcas) => (this.listaMarcas = marcas)
    });

    this.categoriaService.obtenerCategorias().subscribe({
      next: (categorias) => (this.listaCategorias = categorias)
    });
  }

  cargarProductos(): void {
    this.productoService.obtenerProductos().subscribe({
      next: (productos) => {
        this.listaProductos = productos;
        this.filtrarProductos();
      },
      error: () => alert('Error al cargar los productos.')
    });
  }

  filtrarProductos(): void {
    const termino = this.filtroTexto.trim().toLowerCase();
    if (!termino) {
      this.productosFiltrados = [...this.listaProductos];
    } else {
      this.productosFiltrados = this.listaProductos.filter(
        (p) =>
          p.codigoDeBarras.toLowerCase().includes(termino) ||
          p.descripcion.toLowerCase().includes(termino) ||
          (p.marca?.nombre || '').toLowerCase().includes(termino) ||
          (p.categoria?.nombre || '').toLowerCase().includes(termino)
      );
    }
  }

  guardarProducto(): void {
    if (this.productoForm.invalid) return;

    const raw = this.productoForm.getRawValue();
    const dtoBase = {
      descripcion: raw.descripcion.trim(),
      idMarca: Number(raw.idMarca),
      idCategoria: Number(raw.idCategoria),
      unidadMedida: raw.unidadMedida,
      porcentajeGanancia: Number(raw.porcentajeGanancia),
      precioVenta: Number(raw.precioVenta),
      stockMinimo: Number(raw.stockMinimo),
      esElaborado: Boolean(raw.esElaborado)
    };

    if (this.productoEditando) {
      this.productoService
        .actualizarProducto(this.productoEditando.codigoDeBarras, dtoBase)
        .subscribe({
          next: () => {
            this.cancelarEdicion();
            this.cargarProductos();
          },
          error: (err) => alert(err.error?.message || 'Error al actualizar el producto.')
        });
    } else {
      const createDto = {
        codigoDeBarras: raw.codigoDeBarras.trim(),
        stock: Number(raw.stock),
        ...dtoBase
      };

      this.productoService.crearProducto(createDto).subscribe({
        next: () => {
          this.resetearFormulario();
          this.cargarProductos();
        },
        error: (err) => alert(err.error?.message || 'Error al registrar el producto.')
      });
    }
  }

  seleccionarParaEditar(prod: any): void {
    this.productoEditando = prod;
    this.productoForm.get('codigoDeBarras')?.disable();
    this.productoForm.get('stock')?.disable();
    this.productoForm.patchValue({
      codigoDeBarras: prod.codigoDeBarras,
      descripcion: prod.descripcion,
      idMarca: prod.marca?.idMarca ?? null,
      idCategoria: prod.categoria?.idCategoria ?? null,
      unidadMedida: prod.unidadMedida,
      porcentajeGanancia: prod.porcentajeGanancia,
      precioVenta: prod.precioVenta,
      stock: prod.stock,
      stockMinimo: prod.stockMinimo,
      esElaborado: prod.esElaborado
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.productoEditando = null;
    this.productoForm.get('codigoDeBarras')?.enable();
    this.productoForm.get('stock')?.enable();
    this.resetearFormulario();
  }

  private resetearFormulario(): void {
    this.productoForm.reset({
      codigoDeBarras: '',
      descripcion: '',
      idMarca: null,
      idCategoria: null,
      unidadMedida: 'Unidad',
      porcentajeGanancia: 0,
      precioVenta: 0,
      stock: 0,
      stockMinimo: 0,
      esElaborado: false
    });
  }
}