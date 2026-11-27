import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';

export class EdgeOfflineReconciliationEventDto {
  @ApiProperty({ example: '101' })
  @IsString()
  roomCode: string;

  @ApiPropertyOptional({ example: 'Room 101' })
  @IsOptional()
  @IsString()
  roomName?: string;

  @ApiProperty({
    example: '2026-10-20',
    description: 'Checkout date YYYY-MM-DD.',
  })
  @IsString()
  date: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  lockMacs?: string[];

  @ApiProperty({ example: '2026-10-19T13:22:00.000Z' })
  @IsString()
  recordedAt: string;

  @ApiPropertyOptional({
    description: 'Physical card UID. Card events without uid are skipped.',
  })
  @IsOptional()
  @IsString()
  uid?: string;

  @ApiPropertyOptional({
    description:
      'PIN already handed to the guest by Edge. Accepted so the body validates. Not stored as a new PIN credential.',
  })
  @IsOptional()
  @IsString()
  passcode?: string;

  @ApiPropertyOptional({
    description:
      'OSAccess user id of the person who encoded. Used as the stay author when that user can record a check-in. Otherwise the API key user is the author.',
  })
  @IsOptional()
  @IsString()
  operatorUserId?: string;

  @ApiPropertyOptional({
    description:
      'Login (email) of the person who encoded. Used when operatorUserId is missing or no longer valid.',
  })
  @IsOptional()
  @IsString()
  operatorLogin?: string;
}

export class EdgeOfflineReconciliationDto {
  @ApiPropertyOptional({ type: [EdgeOfflineReconciliationEventDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeOfflineReconciliationEventDto)
  passcodeEvents?: EdgeOfflineReconciliationEventDto[];

  @ApiPropertyOptional({ type: [EdgeOfflineReconciliationEventDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EdgeOfflineReconciliationEventDto)
  cardEvents?: EdgeOfflineReconciliationEventDto[];
}

export interface EdgeOfflineReconciliationResult {
  ok: true;
  processed: {
    passcodeEvents: number;
    cardEvents: number;
  };
}
