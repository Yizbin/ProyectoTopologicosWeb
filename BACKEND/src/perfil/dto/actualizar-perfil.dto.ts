import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  ValidateIf,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ActualizarPerfilDto {
  @ApiPropertyOptional()
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre?: string;

  @ApiPropertyOptional()
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  correo?: string;

  @ApiPropertyOptional()
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MaxLength(25)
  @Matches(/^[+\d\s()-]+$/)
  @Matches(/^(?:\D*\d){10,15}\D*$/, {
    message: 'El teléfono debe contener entre 10 y 15 dígitos.',
  })
  telefono?: string;
}
