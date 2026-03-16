import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateIncidenceReportDto {
  @ApiProperty({
    type: String,
    description: 'Trace identifier',
  })
  @IsString()
  @IsNotEmpty()
  traceId: string;

  @ApiProperty({
    type: String,
    description: 'Incidence message',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}
