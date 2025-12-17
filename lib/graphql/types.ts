

export enum UserRole {
  PATIENT = 'PATIENT',
  ADMIN = 'ADMIN',
}

export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: UserRole;
  dateOfBirth?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorSchedule {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  specialization: string;
  email: string;
  phoneNumber: string;
  schedule: DoctorSchedule[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  department: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patient: User;
  doctor: Doctor;
  service: Service;
  appointmentDate: string;
  appointmentTime: string;
  status: AppointmentStatus;
  queueNumber: number;
  notes?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QueueStatus {
  doctor: Doctor;
  currentQueueNumber: number | null;
  totalInQueue: number;
  estimatedWaitTime: number | null;
  appointments: Appointment[];
}


