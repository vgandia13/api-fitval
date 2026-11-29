import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

// Quita los espacios a los lados (solo si es texto)
const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateClassDto {
  @Transform(trim)
  @IsString()
  @MinLength(1) // VARCHAR(50) en la tabla
  @MaxLength(50)
  activity: string;

  @Transform(trim)
  @IsString()
  @MinLength(1) // VARCHAR(30) en la tabla
  @MaxLength(30)
  room: string;

  @IsDateString() // fecha y hora en formato ISO
  startsAt: string;

  @IsInt()
  @Min(1) // CHECK (spots > 0)
  spots: number;

  @IsInt()
  @Min(1)
  trainerId: number; // además, tiene que existir en trainers (lo comprueba el servicio)
}
