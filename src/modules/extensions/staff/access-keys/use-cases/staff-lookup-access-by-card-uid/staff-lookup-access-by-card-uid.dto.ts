import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

/** Query params for resolving staff access by a physical keycard UID (decimal string). */
export class StaffLookupAccessByCardUidDto {
  @ApiProperty({
    description:
      'Physical card UID as a decimal string (same format stored on KEYCARD_ONLINE access keys).',
    example: '1234567890',
  })
  @IsString()
  @IsNotEmpty()
  value: string;
}
