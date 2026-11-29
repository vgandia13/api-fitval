// Una fila del JOIN entre trainers, trainer_specialties y specialties
export interface TrainerRow {
  id: number;
  name: string;
  email: string;
  specialty: string;
  photo_url: string | null;
}

// Un monitor con sus especialidades dentro (sin el DNI: es un dato personal)
export interface Trainer {
  id: number;
  name: string;
  email: string;
  specialties: string[];
  photoUrl: string | null;
}

// Varias filas (una por especialidad) → un solo monitor con su array
export function toTrainer(rows: TrainerRow[]): Trainer {
  return {
    id: rows[0].id, // el id, el nombre y el correo se repiten: los cogemos de la primera
    name: rows[0].name,
    email: rows[0].email,
    photoUrl: rows[0].photo_url,
    specialties: rows.map((row) => row.specialty),
  };
}
