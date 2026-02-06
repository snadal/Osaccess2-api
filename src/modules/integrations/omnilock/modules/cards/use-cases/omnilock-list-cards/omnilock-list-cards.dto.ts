import { IsOptional, IsString } from 'class-validator';

export class OmnilockListCardsDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  ID: string;

  @IsOptional()
  @IsString()
  firstPage: string;

  @IsOptional()
  @IsString()
  itemsPerPage: string;
}

export interface OmnilockListCardsResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: Array<{
    lockId?: number;
    cardName?: string;
    endDate?: number;
    cardId?: number;
    cardType?: number;
    cardNumber?: string;
    startDate?: number;
    senderUsername?: string;
    status?: number;
  }>;
}

// Example response
/*
{
    "total": 1,
    "pages": 1,
    "pageNo": 1,
    "pageSize": 1,
    "list": [
        {
            "lockId": 8278629,
            "cardName": "Test Update",
            "endDate": 1765929600000,
            "cardId": 1802609,
            "cardType": 1,
            "cardNumber": "2418355488",
            "startDate": 1765843200000,
            "senderUsername": "danielbarreto",
            "status": 1
        }
    ]
}
*/
