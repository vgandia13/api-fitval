import { Injectable, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { GymClass, GymClassRow, toGymClass } from './gym-class';

// La consulta base: la clase + el nombre del monitor (JOIN)
const SELECT_CLASS = `SELECT c.id, c.activity, c.room, c.starts_at, c.spots, t.name AS trainer_name
  FROM classes c
  JOIN trainers t ON t.id = c.trainer_id`;

@Injectable()
export class ClassesService {
  constructor(private readonly pool: Pool) {}

  // GET /api/classes[?activity=yoga]: por fecha, con filtro opcional
  async findAll(activity?: string): Promise<GymClass[]> {
    const result = await this.pool.query<GymClassRow>(
      `${SELECT_CLASS}
       WHERE ($1::text IS NULL OR c.activity ILIKE '%' || $1 || '%')
       ORDER BY c.starts_at`,
      [activity ?? null],
    );
    return result.rows.map(toGymClass);
  }

  // GET /api/classes/:id
  async findOne(id: number): Promise<GymClass> {
    const result = await this.pool.query<GymClassRow>(
      `${SELECT_CLASS} WHERE c.id = $1`,
      [id],
    );
    if (result.rows.length === 0) {
      throw new NotFoundException('Clase no encontrada'); // → 404
    }
    return toGymClass(result.rows[0]);
  }
}
