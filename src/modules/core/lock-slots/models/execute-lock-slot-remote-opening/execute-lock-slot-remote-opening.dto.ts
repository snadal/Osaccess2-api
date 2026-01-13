import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class ExecuteLockSlotRemoteOpeningDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number; // id del lock slot, procedel del path params de la url (se asigna en el controller)


  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockUsername?: string; // Solo para pruebas

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockPassword?: string; // Solo para pruebas
}

