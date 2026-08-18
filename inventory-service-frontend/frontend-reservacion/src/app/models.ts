export type Role = 'USER' | 'ADMIN';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface AuthResponse { token: string; type: string; email: string; name: string; role: Role; }
export interface Reservation { id: number; area: string; date: string; time: string; status: ReservationStatus; notes?: string; userEmail: string; userName: string; createdAt?: string; updatedAt?: string; }
export interface ReservationRequest { area: string; date: string; time: string; notes: string; }
export interface User { id: number; name: string; email: string; role: 'USER' | 'ADMIN'; createdAt?: string; enabled: boolean; }
