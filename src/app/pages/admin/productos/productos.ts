import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../../services/producto.service';
import { MarcaService } from '../../../services/marca.service';
import { CategoriaService } from '../../../services/categoria.service';
import { ProveedorService } from '../../../services/proveedor.service';
import { ProductoProveedorService } from '../../../services/producto-proveedor.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css']
})
export class Productos implements OnInit {
  productoForm!: FormGroup;
  proveedorCostoForm!: FormGroup;

  listaProductos: any[] = [];
  productosFiltrados: any[] = [];
  listaMarcas: any[] = [];
  listaCategorias: any[] = [];
  listaProveedores: any[] = [];
  costosPorProveedor: any[] = [];

  filtroTexto: string = '';
  productoEditando: any = null;
  costoProveedorEditando: any = null;

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoService,
    private marcaService: MarcaService,
    private categoriaService: CategoriaService,
    private proveedorService: ProveedorService,
    private productoProveedorService: ProductoProveedorService
  ) { }

  ngOnInit(): void {
    this.productoForm = this.fb.group({
      codigoDeBarras: ['', Validators.required],
      descripcion: ['', Validators.required],
      idMarca: [null, Validators.required],
      idCategoria: [null, Validators.required],
      unidadMedida: ['Unidad', Validators.required],
      costoReferencia: [0, [Validators.min(0)]],
      porcentajeGanancia: [0, [Validators.required, Validators.min(0)]],
      precioVenta: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      stockMinimo: [0, [Validators.required, Validators.min(0)]],
      esElaborado: [false]
    });

    this.proveedorCostoForm = this.fb.group({
      idProveedor: [null, Validators.required],
      precioCosto: [0, [Validators.required, Validators.min(0)]]
    });

    this.configurarCalculoBidireccional();
    this.cargarCatalogos();
    this.cargarProductos();
  }

  private configurarCalculoBidireccional(): void {
    const redondear = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

    this.productoForm.get('costoReferencia')?.valueChanges.subscribe((costoVal) => {
      const costo = Number(costoVal) || 0;
      const porcentaje = Number(this.productoForm.get('porcentajeGanancia')?.value) || 0;
      if (costo > 0) {
        const nuevoPrecio = redondear(costo * (1 + porcentaje / 100));
        this.productoForm.get('precioVenta')?.setValue(nuevoPrecio, { emitEvent: false });
      }
    });

    this.productoForm.get('porcentajeGanancia')?.valueChanges.subscribe((porcVal) => {
      const costo = Number(this.productoForm.get('costoReferencia')?.value) || 0;
      const porcentaje = Number(porcVal) || 0;
      if (costo > 0) {
        const nuevoPrecio = redondear(costo * (1 + porcentaje / 100));
        this.productoForm.get('precioVenta')?.setValue(nuevoPrecio, { emitEvent: false });
      }
    });

    this.productoForm.get('precioVenta')?.valueChanges.subscribe((precioVal) => {
      const costo = Number(this.productoForm.get('costoReferencia')?.value) || 0;
      const precioVenta = Number(precioVal) || 0;
      if (costo > 0) {
        const nuevoPorcentaje = redondear(((precioVenta - costo) / costo) * 100);
        this.productoForm
          .get('porcentajeGanancia')
          ?.setValue(nuevoPorcentaje >= 0 ? nuevoPorcentaje : 0, { emitEvent: false });
      }
    });
  }

  cargarCatalogos(): void {
    this.marcaService.obtenerMarcas().subscribe({
      next: (marcas) => (this.listaMarcas = marcas)
    });

    this.categoriaService.obtenerCategorias().subscribe({
      next: (categorias) => (this.listaCategorias = categorias)
    });

    this.proveedorService.obtenerProveedores().subscribe({
      next: (proveedores) => (this.listaProveedores = proveedores)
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

  cargarCostosProveedor(idProducto: string): void {
    this.productoProveedorService.obtenerPorProducto(idProducto).subscribe({
      next: (lista) => {
        this.costosPorProveedor = lista;
        if (lista.length > 0 && !Number(this.productoForm.get('costoReferencia')?.value)) {
          this.productoForm
            .get('costoReferencia')
            ?.setValue(Number(lista[0].precioCosto), { emitEvent: false });
        }
      },
      error: () => (this.costosPorProveedor = [])
    });
  }

  obtenerNombreProveedor(pp: any): string {
    if (pp.proveedor?.nombre) return pp.proveedor.nombre;
    const encontrado = this.listaProveedores.find((p) => p.idProveedor === pp.idProveedor);
    return encontrado?.nombre || `Proveedor #${pp.idProveedor}`;
  }

  usarCostoParaCalculo(pp: any): void {
    const costo = Number(pp.precioCosto) || 0;
    this.productoForm.get('costoReferencia')?.setValue(costo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  guardarCostoProveedor(): void {
    if (!this.productoEditando || this.proveedorCostoForm.invalid) return;

    const raw = this.proveedorCostoForm.getRawValue();
    const precioCosto = Number(raw.precioCosto);

    if (this.costoProveedorEditando) {
      this.productoProveedorService
        .actualizar(this.costoProveedorEditando.idProductoProveedor, { precioCosto })
        .subscribe({
          next: () => {
            this.cancelarEdicionCosto();
            this.cargarCostosProveedor(this.productoEditando.codigoDeBarras);
          },
          error: (err) => alert(err.error?.message || 'Error al actualizar el costo.')
        });
    } else {
      const dto = {
        idProducto: this.productoEditando.codigoDeBarras,
        idProveedor: Number(raw.idProveedor),
        precioCosto
      };

      this.productoProveedorService.crear(dto).subscribe({
        next: () => {
          this.proveedorCostoForm.reset({ idProveedor: null, precioCosto: 0 });
          this.cargarCostosProveedor(this.productoEditando.codigoDeBarras);
        },
        error: (err) => alert(err.error?.message || 'Error al asociar el proveedor.')
      });
    }
  }

  editarCostoProveedor(pp: any): void {
    this.costoProveedorEditando = pp;
    this.proveedorCostoForm.get('idProveedor')?.disable();
    this.proveedorCostoForm.patchValue({
      idProveedor: pp.idProveedor,
      precioCosto: Number(pp.precioCosto)
    });
  }

  cancelarEdicionCosto(): void {
    this.costoProveedorEditando = null;
    this.proveedorCostoForm.get('idProveedor')?.enable();
    this.proveedorCostoForm.reset({ idProveedor: null, precioCosto: 0 });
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
    this.productoForm.patchValue(
      {
        codigoDeBarras: prod.codigoDeBarras,
        descripcion: prod.descripcion,
        idMarca: prod.marca?.idMarca ?? null,
        idCategoria: prod.categoria?.idCategoria ?? null,
        unidadMedida: prod.unidadMedida,
        costoReferencia: 0,
        porcentajeGanancia: prod.porcentajeGanancia,
        precioVenta: prod.precioVenta,
        stock: prod.stock,
        stockMinimo: prod.stockMinimo,
        esElaborado: prod.esElaborado
      },
      { emitEvent: false }
    );
    this.cancelarEdicionCosto();
    this.cargarCostosProveedor(prod.codigoDeBarras);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.productoEditando = null;
    this.costosPorProveedor = [];
    this.cancelarEdicionCosto();
    this.productoForm.get('codigoDeBarras')?.enable();
    this.productoForm.get('stock')?.enable();
    this.resetearFormulario();
  }

  private resetearFormulario(): void {
    this.productoForm.reset(
      {
        codigoDeBarras: '',
        descripcion: '',
        idMarca: null,
        idCategoria: null,
        unidadMedida: 'Unidad',
        costoReferencia: 0,
        porcentajeGanancia: 0,
        precioVenta: 0,
        stock: 0,
        stockMinimo: 0,
        esElaborado: false
      },
      { emitEvent: false }
    );
  }
}
