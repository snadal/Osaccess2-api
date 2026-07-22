import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class OmnilockWebhookRecordDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  owner?: string;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  electricQuantity?: number;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  serverDate: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  lockAlias?: string;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  recordType: number;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  success: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  keyboardPwd?: string;

  /** Alternate pin field used by some Omnilock history / webhook payloads. */
  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  accessKeyboardPwd?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  lockDate: number;
}

export class OmnilockWebhookDto {
  @ApiProperty({
    type: String,
  })
  @IsString()
  lockId: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  notifyType: string;

  @ApiProperty({
    type: Object,
    description:
      'Records object with numeric access-keys (can be array or object)',
    additionalProperties: { type: 'object' },
  })
  @Transform(({ value }) => {
    // Convert array to object if needed (Omnilock sometimes sends array)
    if (Array.isArray(value)) {
      const recordsObj: Record<string, OmnilockWebhookRecordDto> = {};
      value.forEach((record, index) => {
        recordsObj[String(index)] = record;
      });
      return recordsObj;
    }
    // Already an object, return as is
    return value;
  })
  @IsObject()
  records: Record<string, OmnilockWebhookRecordDto>;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  lockMac?: string;
}

/* 
Sample payload for Omnilock webhook:
{
  "lockId": "8194047",
  "notifyType": "1",
  "records": {
    "0": {
      "lockId": 8194047,
      "owner": "hospitalviladecans",
      "electricQuantity": 47,
      "serverDate": 1763561999027,
      "lockAlias": "01020",
      "recordType": 7,
      "success": 1,
      "accessKeyboardPwd": "3401315971",
      "username": "",
      "lockDate": 1763562274000
    }
  },
  "lockMac": "C0:2A:A4:FD:76:67"
} 
*/
