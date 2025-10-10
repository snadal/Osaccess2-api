import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy as CustomStrategy } from 'passport-custom';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(
  CustomStrategy,
  'api-key',
) {
  constructor() {
    super();
  }

  async validate(req: Request): Promise<any> {
    const apiKey = req.header('x-api-key');
    const _tenant = req.tenant;
    if (apiKey === '1234' /* tenant.apiKey */) {
      return { apiKey, role: USER_ENTITY_ROLE_ENUM.API_KEY_USER };
    }

    return null;
  }
}
