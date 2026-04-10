import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { authCookieName, JWT_SECRET } from 'src/config';

import { AuthPayloadDto } from '../../../modules/extensions/auth/dtos/auth-payload.dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // Extract from Authorization header (Bearer token)
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        // Extract from query parameter (accessToken)
        ExtractJwt.fromUrlQueryParameter('accessToken'),
        // Extract from HttpOnly cookie (must return null, not undefined, for passport-jwt)
        (request: { cookies?: Record<string, string> } | undefined) =>
          request?.cookies?.[authCookieName] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  async validate(payload: AuthPayloadDto): Promise<any> {
    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      authType: 'jwt', // Add authType for consistency
    };
  }
}
