import axios from 'axios';
import type { EventConfig, ReservationFormData, ReservationResponse } from '../types/reservation';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5126',
});

export const getEventConfig = (): Promise<EventConfig> =>
  api.get<EventConfig>('/api/event/config').then(r => r.data);

export const getReservation = (code: string): Promise<ReservationResponse> =>
  api.get<ReservationResponse>(`/api/reservations/${code}`).then(r => r.data);

export const createReservation = (data: ReservationFormData): Promise<ReservationResponse> =>
  api.post<ReservationResponse>('/api/reservations', data).then(r => r.data);

export const updateReservation = (code: string, data: ReservationFormData): Promise<ReservationResponse> =>
  api.put<ReservationResponse>(`/api/reservations/${code}`, data).then(r => r.data);

export const deleteReservation = (code: string): Promise<void> =>
  api.delete(`/api/reservations/${code}`).then(() => undefined);
