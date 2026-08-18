import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { AuthService } from './auth.service';
import { ReservationService } from './reservation.service';
import { Reservation, User } from './models';
import { UserService } from './user.service';

@Component({ selector: 'app-root', imports: [CommonModule, FormsModule], templateUrl: './app.html', styleUrl: './app.css' })
export class App {
   readonly mode = signal<'login' | 'register'>('login'); readonly loading = signal(false); readonly reservations = signal<Reservation[]>([]); readonly active = computed(() => this.reservations().filter(r => r.status !== 'CANCELLED')); readonly pending = computed(() => this.reservations().filter(r => r.status === 'PENDING')); readonly confirmed = computed(() => this.reservations().filter(r => r.status === 'CONFIRMED')); readonly cancelled = computed(() => this.reservations().filter(r => r.status === 'CANCELLED' && this.isWithinOneDay(r))); readonly adminUsers = signal<User[]>([]);
   private isWithinOneDay(r: Reservation): boolean { const reservationDateTime = new Date(`${r.date}T${r.time}`); const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000); return reservationDateTime > oneDayAgo; }
  email = ''; password = ''; name = ''; area = ''; date = ''; time = ''; notes = '';
  readonly areas = ['Administración', 'Recursos Humanos', 'Cómputo', 'Gestión', 'Sala de reuniones', 'Departamento de Operaciones', 'Otro'];
  areaCustom = '';
  constructor(readonly auth: AuthService, private readonly reservationsApi: ReservationService, private readonly userService: UserService) { if (auth.session()) this.loadReservations(); }
  submitAuth(): void {
  this.loading.set(true);
  const request = this.mode() === 'login' ? this.auth.login(this.email, this.password) : this.auth.register(this.name, this.email, this.password);
  request.subscribe({
    next: () => {
      this.loading.set(false);
      this.loadReservations();
    },
    error: e => {
      this.loading.set(false);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e.error?.message ?? 'No se pudo completar la operación.',
        timer: 5000,
        timerProgressBar: true
      });
    }
  });
}
createReservation(): void {
  const selectedArea = this.area === 'Otro' ? this.areaCustom : this.area;
  this.reservationsApi.create({ area: selectedArea, date: this.date, time: this.time, notes: this.notes }).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: '¡Reserva creada!',
        text: 'Tu reserva fue creada exitosamente.',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      });
      this.area = '';
      this.areaCustom = '';
      this.date = '';
      this.time = '';
      this.notes = '';
      this.loadReservations();
    },
    error: e => {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e.error?.message ?? 'No se pudo crear la reserva.',
        timer: 5000,
        timerProgressBar: true
      });
    }
  });
}
  cancel(id: number): void {
  Swal.fire({
    title: '¿Estás seguro?',
    text: '¡No podrás revertir esto!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      this.reservationsApi.cancel(id).subscribe({
        next: () => {
          Swal.fire('Cancelada!', 'La reserva ha sido cancelada.', 'success');
          this.loadReservations();
        },
        error: e => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: e.error?.message ?? 'No se pudo cancelar la reserva.',
            timer: 5000,
            timerProgressBar: true
          });
        }
      });
    }
  });
}
  approve(id: number): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Quieres aprobar esta reserva?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, aprobar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsApi.approve(id).subscribe({
          next: () => {
            Swal.fire('¡Aprobada!', 'La reserva ha sido confirmada.', 'success');
            this.loadReservations();
          },
          error: e => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: e.error?.message ?? 'No se pudo aprobar la reserva.',
              timer: 5000,
              timerProgressBar: true
            });
          }
        });
      }
    });
  }
  reject(id: number): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Quieres rechazar esta reserva?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, rechazar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsApi.reject(id).subscribe({
          next: () => {
            Swal.fire('¡Rechazada!', 'La reserva ha sido rechazada.', 'success');
            this.loadReservations();
          },
          error: e => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: e.error?.message ?? 'No se pudo rechazar la reserva.',
              timer: 5000,
              timerProgressBar: true
            });
          }
        });
      }
    });
  }
  removeReservation(id: number): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: '¡Esta acción eliminará la reserva definitivamente!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsApi.delete(id).subscribe({
          next: () => {
            Swal.fire('¡Eliminada!', 'La reserva ha sido eliminada.', 'success');
            this.loadReservations();
          },
          error: e => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: e.error?.message ?? 'No se pudo eliminar la reserva.',
              timer: 5000,
              timerProgressBar: true
            });
          }
        });
      }
    });
  }
  logout(): void { this.auth.logout(); this.reservations.set([]); }
  loadReservations(): void {
  const request = this.auth.session()?.role === 'ADMIN' ? this.reservationsApi.all() : this.reservationsApi.mine();
  request.subscribe({
    next: (data: Reservation[]) => {
      if (this.auth.session()?.role !== 'ADMIN') {
        const prev = JSON.parse(localStorage.getItem('reservation-status') || '{}');
        data.forEach(r => {
          const prevStatus = prev[r.id];
          if (prevStatus === 'PENDING' && r.status === 'CONFIRMED') {
            Swal.fire({ icon: 'success', title: '¡Reserva aceptada!', html: `<p>Tu reserva de <strong>${r.area}</strong> ha sido aceptada por el administrador.</p>`, timer: 5000, timerProgressBar: true });
          } else if (prevStatus === 'PENDING' && r.status === 'CANCELLED') {
            Swal.fire('Reserva rechazada', `Tu reserva de ${r.area} ha sido rechazada.`, 'warning');
          }
        });
      }
      const current: Record<number, string> = {};
      data.forEach(r => current[r.id] = r.status);
      localStorage.setItem('reservation-status', JSON.stringify(current));
      this.reservations.set(data);
      if (this.auth.session()?.role === 'ADMIN') this.loadUsers();
    },
    error: () => {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar las reservas.',
        timer: 5000,
        timerProgressBar: true
      });
    }
  });
}
   loadUsers(): void {
     this.userService.all().subscribe({
       next: (users: User[]) => this.adminUsers.set(users),
       error: () => {}
     });
   }
}
