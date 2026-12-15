import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TurnoService } from '../../services/turno.service';

@Component({
  selector: 'app-inicio',
  imports: [CommonModule, RouterLink],
  templateUrl: './inicio.html',
  styleUrls: ['./inicio.css']
})

export class Inicio implements OnInit {
  nombreUsuario: string = '';
  rolUsuario: string = '';
  turnoAbierto: boolean = false;
  turnoActual: any = null;

  constructor(
    private authService: AuthService,
    private turnoService: TurnoService
  ) { }

  ngOnInit(): void {
    this.cargarDatosUsuario();
    this.consultarEstadoTurno();
  }

  private cargarDatosUsuario(): void {
    const usuario = this.authService.getUsuario();
    if (usuario) {
      this.nombreUsuario = usuario.nombre || 'Usuario';
      this.rolUsuario = usuario.rol;
    }
  }

  private consultarEstadoTurno(): void {
    this.turnoService.verificarTurnoActivo().subscribe({
      next: (turno) => {
        if (turno) {
          this.turnoAbierto = true;
          this.turnoActual = turno;
        } else {
          this.turnoAbierto = false;
        }
      },
      error: (err) => {
        console.log('No hay turno activo o error al consultar:', err);
        this.turnoAbierto = false;
      }
    });
  }
}