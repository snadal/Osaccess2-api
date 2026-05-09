import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateSpaceGroupDto {
  @ApiProperty({
    type: String,
  })
  @IsString()
  name: string;
}
