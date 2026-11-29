import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEmail,
  IsInt,
  IsString,
  Length,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

// Quita los espacios a los lados (solo si es texto)
const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateTrainerDto {
  @Transform(trim)
  @IsString()
  @Length(9, 9) // 9 caracteres exactos
  dni: string;

  @Transform(trim)
  @IsString()
  @MinLength(1) // VARCHAR(100) en la tabla
  @MaxLength(100)
  name: string;

  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsArray()
  @ArrayMinSize(1) // al menos una especialidad
  @ArrayUnique() // sin repetir
  @IsInt({ each: true }) // each: la regla se aplica a CADA elemento
  @Min(1, { each: true })
  specialtyIds: number[];
}
