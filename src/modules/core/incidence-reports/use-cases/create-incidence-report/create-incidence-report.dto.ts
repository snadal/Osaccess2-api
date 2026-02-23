import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateIncidenceReportDto {
  @ApiProperty({
    type: String,
    description: 'Trace identifier',
  })
  @IsString()
  traceId: string;

  @ApiProperty({
    type: String,
    description: 'Incidence message',
  })
  @IsString()
  message: string;
}
