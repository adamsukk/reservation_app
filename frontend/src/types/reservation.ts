export interface ReservationFormData {
  email: string;
  phone: string;
  ticketCount: number;
}

export interface ReservationResponse {
  code: string;
  email: string;
  phone: string;
  ticketCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface EventConfig {
  eventName: string;
  eventDate: string;
  totalSeats: number;
  availableSeats: number;
  maxTicketsPerReservation: number;
}

export type WizardMode = 'create' | 'edit' | 'delete';
export type WizardStep = 'welcome' | 'form' | 'confirmation';
