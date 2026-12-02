export interface Space {
  id: string;
  name: string;
  type: 'Sala' | 'Cubículo' | 'PC';
  capacity: number;
  price: number;
  description: string;
  amenities: string[];
  tone: string;
}

export const spaces: Space[] = [
  { id: 'sala-norte', name: 'Sala Norte', type: 'Sala', capacity: 8, price: 180, description: 'Un espacio para compartir ideas. Ideal para reuniones de equipo y sesiones de trabajo.', amenities: ['Wi-Fi', 'Pantalla', 'Pizarrón', 'Aire acondicionado'], tone: 'sage' },
  { id: 'cubiculo-01', name: 'Cubículo 01', type: 'Cubículo', capacity: 2, price: 80, description: 'Tu rincón para concentrarte, estudiar o tener una videollamada con tranquilidad.', amenities: ['Wi-Fi', 'Escritorio', 'Contactos eléctricos'], tone: 'sand' },
  { id: 'pc-01', name: 'Estación PC 01', type: 'PC', capacity: 1, price: 50, description: 'Todo listo para trabajar. Una estación individual con equipo de cómputo.', amenities: ['Wi-Fi', 'Computadora', 'Escritorio'], tone: 'blue' },
];

export interface Booking {
  id: string;
  spaceId: string;
  date: string;
  hour: string;
  duration: number;
  people: number;
  status: 'Pendiente' | 'Confirmada' | 'Cancelada' | 'Completada';
}

export function localDate(offset = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const initialBookings: Booking[] = [
  { id: 'CN-1042', spaceId: 'cubiculo-01', date: localDate(1), hour: '10:00', duration: 2, people: 1, status: 'Confirmada' },
  { id: 'CN-1030', spaceId: 'sala-norte', date: localDate(-3), hour: '09:00', duration: 1, people: 6, status: 'Completada' },
];

export const money = (value: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
export const dateLabel = (value: string) => new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
export const endHour = (hour: string, duration: number) => `${String(Number(hour.split(':')[0]) + duration).padStart(2, '0')}:00`;
