import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TurnoService } from '../../services/turno.service';

@Component({
  selector: 'app-turnos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './turnos.html',
  styleUrls: ['./turnos.css']
})
export class Turnos implements OnInit {
  abrirTurnoForm!: FormGroup;
  cerrarTurnoForm!: FormGroup;
  turnoActivo: any = null;
  ultimoTurnoCerrado: any = null;
  listaTurnos: any[] = [];

  constructor(
    private fb: FormBuilder,
    private turnoService: TurnoService
  ) { }

  ngOnInit(): void {
    this.abrirTurnoForm = this.fb.group({
      montoInicial: [0, [Validators.required, Validators.min(0)]]
    });

    this.cerrarTurnoForm = this.fb.group({
      montoEfectivoContado: [null, [Validators.required, Validators.min(0)]]
    });

    this.cargarDatos();
  }

  cargarDatos(): void {
    this.turnoService.verificarTurnoActivo().subscribe({
      next: (turno) => (this.turnoActivo = turno || null),
      error: () => (this.turnoActivo = null)
    });

    this.turnoService.obtenerTurnos().subscribe({
      next: (turnos) => {
        this.listaTurnos = [...turnos].sort((a, b) => b.idTurno - a.idTurno);
      },
      error: () => alert('Error al cargar el historial de turnos.')
    });
  }

  private obtenerIdUsuarioActual(): number | null {
    const usuarioGuardado = localStorage.getItem('jaff_usuario');
    if (usuarioGuardado) {
      try {
        const usuario = JSON.parse(usuarioGuardado);
        return Number(usuario.idUsuario);
      } catch {
      }
    }

    const token = localStorage.getItem('jaff_token');
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Number(payload.idUsuario ?? payload.sub);
    } catch {
      return null;
    }
  }

  abrirTurno(): void {
    if (this.abrirTurnoForm.invalid) return;

    const idUsuario = this.obtenerIdUsuarioActual();
    if (!idUsuario) {
      alert('No se pudo obtener el usuario logueado. Iniciá sesión nuevamente.');
      return;
    }

    const ahora = new Date();
    const dto = {
      fechaInicio: ahora.toISOString().split('T')[0],
      horaInicio: ahora.toTimeString().split(' ')[0],
      idUsuario,
      montoInicial: Number(this.abrirTurnoForm.value.montoInicial) || 0
    };

    this.turnoService.abrirTurno(dto).subscribe({
      next: (turno) => {
        this.ultimoTurnoCerrado = null;
        this.turnoActivo = turno;
        this.abrirTurnoForm.reset({ montoInicial: 0 });
        this.cargarDatos();
      },
      error: (err) => alert(err.error?.message || 'Error al abrir el turno.')
    });
  }

  cerrarTurno(): void {
    if (!this.turnoActivo || this.cerrarTurnoForm.invalid) return;

    const monto = Number(this.cerrarTurnoForm.value.montoEfectivoContado);
    if (!confirm(`¿Confirmás el cierre del Turno #${this.turnoActivo.idTurno} con $${monto} en caja?`)) {
      return;
    }

    this.turnoService.cerrarTurno(this.turnoActivo.idTurno, monto).subscribe({
      next: (turnoCerrado) => {
        this.ultimoTurnoCerrado = turnoCerrado;
        this.turnoActivo = null;
        this.cerrarTurnoForm.reset();
        this.cargarDatos();
      },
      error: (err) => alert(err.error?.message || 'Error al cerrar el turno.')
    });
  }
}
