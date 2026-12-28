import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Inicio } from './pages/inicio/inicio';
import { authGuard } from './guards/auth.guard';
import { RegistrarVenta } from './pages/registrar-venta/registrar-venta';
import { Admin } from './pages/admin/admin';
import { Marcas } from './pages/admin/marcas/marcas';
import { Categorias } from './pages/admin/categorias/categorias';
import { Proveedores } from './pages/admin/proveedores/proveedores';
import { Productos } from './pages/admin/productos/productos';
import { Turnos } from './pages/turnos/turnos';
import { Promociones } from './pages/admin/promociones/promociones';
import { Clientes } from './pages/admin/clientes/clientes';
import { CuentasDestino } from './pages/admin/cuentas-destino/cuentas-destino';
import { MetodosPago } from './pages/admin/metodos-pago/metodos-pago';
import { Usuarios } from './pages/admin/usuarios/usuarios';
import { ClienteDetalle } from './pages/admin/clientes-detalle/clientes-detalle';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: Login },
    { path: 'inicio', component: Inicio, canActivate: [authGuard] },
    { path: 'RegistrarVenta', component: RegistrarVenta, canActivate: [authGuard] },
    { path: 'turnos', component: Turnos, canActivate: [authGuard] },
    { path: 'admin', component: Admin, canActivate: [authGuard] },
    { path: 'admin/productos', component: Productos, canActivate: [authGuard] },
    { path: 'admin/categorias', component: Categorias, canActivate: [authGuard] },
    { path: 'admin/marcas', component: Marcas, canActivate: [authGuard] },
    { path: 'admin/promociones', component: Promociones, canActivate: [authGuard] },
    { path: 'admin/metodosPago', component: MetodosPago, canActivate: [authGuard] },
    { path: 'admin/cuentasDestino', component: CuentasDestino, canActivate: [authGuard] },
    { path: 'admin/clientes', component: Clientes, canActivate: [authGuard] },
    { path: 'admin/clientes/:id', component: ClienteDetalle, canActivate: [authGuard] },
    { path: 'admin/proveedores', component: Proveedores, canActivate: [authGuard] },
    { path: 'admin/usuarios', component: Usuarios, canActivate: [authGuard] },
];