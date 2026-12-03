import type { Courier } from '../types';
import { daysFromNow } from './base';

export const couriers: Courier[] = [
  { id: 'cur_marco', name: 'Marco Rinaldi', initials: 'MR', rating: 4.92, trips: 2318, vehicle: 'bike', vehicleName: 'Electric scooter · Red', vehicleModel: 'NIU MQi GT', vehicleColor: 'Red', plate: 'NY 4471-EB', verified: true, phone: '+19175550128', languages: ['English', 'Italian'], joinedAt: daysFromNow(-890), city: 'New York' },
  { id: 'cur_aisha', name: 'Aisha Bello', initials: 'AB', rating: 4.87, trips: 1146, vehicle: 'car', vehicleName: 'Hybrid hatchback · White', vehicleModel: 'Toyota Prius c', vehicleColor: 'White', plate: 'KHT-2291', verified: true, phone: '+17185550163', languages: ['English', 'Yoruba', 'French'], joinedAt: daysFromNow(-540), city: 'New York' },
  { id: 'cur_dmitri', name: 'Dmitri Alexandrovich Volkov', initials: 'DV', rating: 4.78, trips: 3904, vehicle: 'truck', vehicleName: 'Box truck · 3.5 t', vehicleModel: 'Isuzu NPR', vehicleColor: 'White', plate: 'TRK-8820', verified: true, phone: '+16465550104', languages: ['English', 'Russian'], joinedAt: daysFromNow(-1460), city: 'New York' },
  { id: 'cur_minji', name: 'Min-ji Park', initials: 'MP', rating: 4.95, trips: 847, vehicle: 'van', vehicleName: 'Panel van · Silver', vehicleModel: 'Ford Transit Connect', vehicleColor: 'Silver', plate: 'SF 7731-VN', verified: true, phone: '+14155550187', languages: ['English', 'Korean'], joinedAt: daysFromNow(-320), city: 'San Francisco' },
  { id: 'cur_elena', name: 'Elena Kowalski', initials: 'EK', rating: 4.9, trips: 612, vehicle: 'van', vehicleName: 'High-roof van · Blue', vehicleModel: 'Mercedes-Benz Sprinter', vehicleColor: 'Blue', plate: 'LK71 XRT', verified: true, phone: '+442079460120', languages: ['English', 'Polish'], joinedAt: daysFromNow(-275), city: 'London' },
];

export const courierById = (id: string) => couriers.find((c) => c.id === id);
