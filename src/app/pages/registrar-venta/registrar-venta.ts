import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto.service';
import { VentaService } from '../../services/venta.service';
import { TurnoService } from '../../services/turno.service';
import { ClienteService } from '../../services/cliente.service';
import { MetodoPagoService } from '../../services/metodo-pago.service';
import { CuentaDestinoService } from '../../services/cuenta-destino.service';

@Component({
  selector: 'app-registrar-venta',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './registrar-venta.html',
  styleUrls: ['./registrar-venta.css']
})
export class RegistrarVenta implements OnInit {
  busquedaProductoForm!: FormGroup;
  inputsDatosForm!: FormGroup;
  registroVentaForm!: FormGroup;

  productoActual: any = null;
  productoEncontrado: boolean = false;
  turnoActivo: any = null;

  listaProductos: any[] = [];
  listaClientes: any[] = [];
  listaMetodosPago: any[] = [];
  listaCuentasDestino: any[] = [];

  totalVenta: number = 0;
  saldoCuentaCorriente: number = 0;
  vueltoCalculado: number = 0;

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoService,
    private ventaService: VentaService,
    private turnoService: TurnoService,
    private clienteService: ClienteService,
    private metodoPagoService: MetodoPagoService,
    private cuentaDestinoService: CuentaDestinoService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarDatosIniciales();
    this.escucharCambiosCobro();
  }

  private inicializarFormularios(): void {
    this.busquedaProductoForm = this.fb.group({
      codigoDeBarras: ['', Validators.required]
    });

    this.inputsDatosForm = this.fb.group({
      descripcion: [{ value: '', disabled: true }],
      marca: [{ value: '', disabled: true }],
      stock: [{ value: 0, disabled: true }],
      precioVenta: [{ value: 0, disabled: true }],
      cantidad: [1, [Validators.required, Validators.min(1)]]
    });

    this.registroVentaForm = this.fb.group({
      tipoCobro: ['TOTAL'],
      idMetodoPago: [null],
      idCuentaDestino: [null],
      idCliente: [null],
      montoAbonado: [0],
      pagaCon: [0],
      vueltoEntregado: [0]
    });
  }

  private cargarDatosIniciales(): void {
    this.turnoService.verificarTurnoActivo().subscribe({
      next: (turno) => {
        if (!turno) {
          alert('No hay un turno abierto. Abrí un turno antes de registrar ventas.');
          this.router.navigate(['/inicio']);
          return;
        }
        this.turnoActivo = turno;
      },
      error: () => alert('Error al verificar el turno activo.')
    });

    this.clienteService.obtenerClientes().subscribe({
      next: (clientes) => (this.listaClientes = clientes)
    });

    this.metodoPagoService.obtenerMetodosPago().subscribe({
      next: (metodos) => {
        this.listaMetodosPago = metodos;
        const efectivo = metodos.find((m) => m.nombre?.toLowerCase().includes('efectivo'));
        if (efectivo) {
          this.registroVentaForm.patchValue({ idMetodoPago: efectivo.idMetodoPago });
        }
      }
    });

    this.cuentaDestinoService.obtenerCuentasDestino().subscribe({
      next: (cuentas) => {
        this.listaCuentasDestino = cuentas;
        if (cuentas.length > 0) {
          this.registroVentaForm.patchValue({ idCuentaDestino: cuentas[0].idCuentaDestino });
        }
      }
    });
  }

  private escucharCambiosCobro(): void {
    this.registroVentaForm.valueChanges.subscribe(() => {
      this.recalcularCobro();
    });

    // Autocompletar el vuelto entregado cuando cambia "Abona con"
    this.registroVentaForm.get('pagaCon')?.valueChanges.subscribe((pagaCon) => {
      const montoACubrir = this.obtenerMontoACubrirHoy();
      const vuelto = Math.max(0, (Number(pagaCon) || 0) - montoACubrir);
      this.vueltoCalculado = vuelto;
      this.registroVentaForm.patchValue({ vueltoEntregado: vuelto }, { emitEvent: false });
    });
  }

  esEfectivo(): boolean {
    const idSeleccionado = this.registroVentaForm.get('idMetodoPago')?.value;
    const metodo = this.listaMetodosPago.find((m) => m.idMetodoPago === idSeleccionado);
    return metodo?.nombre?.toLowerCase().includes('efectivo') ?? false;
  }

  submitBusquedaProducto(): void {
    const codigo = this.busquedaProductoForm.get('codigoDeBarras')?.value?.trim();
    if (!codigo) return;

    this.productoService.obtenerPorCodigo(codigo).subscribe({
      next: (prod) => {
        this.productoActual = prod;
        this.productoEncontrado = true;
        this.inputsDatosForm.patchValue({
          descripcion: prod.descripcion,
          marca: prod.marca?.nombre || prod.marca || '',
          stock: prod.stock,
          precioVenta: prod.precioVenta,
          cantidad: 1
        });
      },
      error: (err) => {
        this.productoEncontrado = false;
        this.productoActual = null;
        alert(err.error?.message || 'Producto no encontrado.');
      }
    });
  }

  submitAgregarALista(): void {
    if (!this.productoActual || this.inputsDatosForm.invalid) return;

    const cantidad = Number(this.inputsDatosForm.get('cantidad')?.value);
    const existente = this.listaProductos.find(
      (p) => p.codigoDeBarras === this.productoActual.codigoDeBarras
    );
    const cantidadTotal = (existente ? existente.cantidadVenta : 0) + cantidad;

    if (cantidadTotal > Number(this.productoActual.stock)) {
      alert(`Stock insuficiente. Disponible: ${this.productoActual.stock}`);
      return;
    }

    if (existente) {
      existente.cantidadVenta = cantidadTotal;
      existente.subtotal = existente.cantidadVenta * Number(existente.precioVenta);
    } else {
      this.listaProductos.push({
        ...this.productoActual,
        cantidadVenta: cantidad,
        subtotal: cantidad * Number(this.productoActual.precioVenta)
      });
    }

    this.actualizarTotal();
    this.productoEncontrado = false;
    this.productoActual = null;
    this.busquedaProductoForm.reset();
  }

  quitarProducto(index: number): void {
    this.listaProductos.splice(index, 1);
    this.actualizarTotal();
  }

  private actualizarTotal(): void {
    this.totalVenta = this.listaProductos.reduce((acc, p) => acc + p.subtotal, 0);
    this.recalcularCobro();
  }

  private obtenerMontoACubrirHoy(): number {
    const tipoCobro = this.registroVentaForm.get('tipoCobro')?.value;
    if (tipoCobro === 'CUENTA_CORRIENTE') return 0;
    if (tipoCobro === 'MIXTO') {
      return Number(this.registroVentaForm.get('montoAbonado')?.value) || 0;
    }
    return this.totalVenta;
  }

  private recalcularCobro(): void {
    const form = this.registroVentaForm.value;
    const montoACubrir = this.obtenerMontoACubrirHoy();

    if (form.tipoCobro === 'CUENTA_CORRIENTE') {
      this.saldoCuentaCorriente = this.totalVenta;
      this.vueltoCalculado = 0;
    } else if (form.tipoCobro === 'MIXTO') {
      this.saldoCuentaCorriente = Math.max(0, this.totalVenta - montoACubrir);
    } else {
      this.saldoCuentaCorriente = 0;
    }

    if (form.tipoCobro !== 'CUENTA_CORRIENTE' && this.esEfectivo()) {
      const pagaCon = Number(form.pagaCon) || 0;
      this.vueltoCalculado = Math.max(0, pagaCon - montoACubrir);
    }
  }

  confirmarVenta(): void {
    if (this.listaProductos.length === 0 || !this.turnoActivo) return;

    const form = this.registroVentaForm.value;
    const montoACubrir = this.obtenerMontoACubrirHoy();

    if (form.tipoCobro !== 'TOTAL' && !form.idCliente) {
      alert('Seleccioná un cliente para cargar el saldo a Cuenta Corriente.');
      return;
    }

    if (form.tipoCobro === 'MIXTO' && (montoACubrir <= 0 || montoACubrir >= this.totalVenta)) {
      alert('En pago mixto, el monto entregado hoy debe ser mayor a $0 y menor al total.');
      return;
    }

    let montoRedondeo = 0;
    let montoPagoNeto = montoACubrir;

    if (form.tipoCobro !== 'CUENTA_CORRIENTE') {
      if (!form.idMetodoPago || !form.idCuentaDestino) {
        alert('Seleccioná el medio de pago y la cuenta destino.');
        return;
      }

      if (this.esEfectivo()) {
        const pagaCon = Number(form.pagaCon) || 0;
        const vueltoEntregado = Number(form.vueltoEntregado) || 0;

        if (pagaCon < montoACubrir) {
          alert('El monto con el que abona el cliente no cubre el importe a pagar hoy.');
          return;
        }

        // Diferencia entre vuelto sugerido y vuelto realmente entregado (ej: $120 - $100 = $20)
        montoRedondeo = Math.max(0, this.vueltoCalculado - vueltoEntregado);
        // Lo que realmente ingresa en caja
        montoPagoNeto = pagaCon - vueltoEntregado;
      }
    }

    const payload: any = {
      idTurno: this.turnoActivo.idTurno,
      detalles: this.listaProductos.map((p) => ({
        idProducto: p.codigoDeBarras,
        cantidad: p.cantidadVenta
      })),
      pagos:
        form.tipoCobro === 'CUENTA_CORRIENTE'
          ? []
          : [
            {
              idMetodoPago: form.idMetodoPago,
              idCuentaDestino: form.idCuentaDestino,
              monto: montoPagoNeto
            }
          ]
    };

    if (form.tipoCobro !== 'TOTAL' && form.idCliente) {
      payload.idCliente = form.idCliente;
    }

    if (montoRedondeo > 0) {
      payload.montoRedondeo = montoRedondeo;
    }

    this.ventaService.registrarVenta(payload).subscribe({
      next: () => {
        alert('¡Venta registrada con éxito!');
        this.router.navigate(['/inicio']);
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error al registrar la venta.');
      }
    });
  }
}