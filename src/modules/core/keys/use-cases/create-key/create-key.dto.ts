import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateKeyDto {
  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  methodId: number;

  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  lockSlotId: number;

  @ApiPropertyOptional({
    type: String,
    example: 'Passcode Code, Miffare Classic Card UID',
  })
  @IsOptional()
  @IsString()
  value?: string; // ID de la Ekey de omnilock  que esta dentro del raw

  //agregar raw 
  /*
   es la respuesta cruda tal cual te la devuleve omnilock 
  - Valee Es el valor final extraido
  */
}
