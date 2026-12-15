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

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: Login },
    { path: 'inicio', component: Inicio, canActivate: [authGuard] },
    { path: 'RegistrarVenta', component: RegistrarVenta, canActivate: [authGuard] },
    { path: 'admin', component: Admin, canActivate: [authGuard] },
    { path: 'admin/marcas', component: Marcas, canActivate: [authGuard] },
    { path: 'admin/categorias', component: Categorias, canActivate: [authGuard] },
    { path: 'admin/proveedores', component: Proveedores, canActivate: [authGuard] },
    { path: 'admin/productos', component: Productos, canActivate: [authGuard] },
];