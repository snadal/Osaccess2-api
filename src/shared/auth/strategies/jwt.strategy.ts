import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { authCookieName, JWT_SECRET } from 'src/config';
import { TokenRevocationService } from 'src/shared/auth/services/token-revocation.service';

import { AuthPayloadDto } from '../../../modules/extensions/iam/auth/dtos/auth-payload.dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly tokenRevocationService: TokenRevocationService) {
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
      passReqToCallback: true,
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  async validate(req: Request, payload: AuthPayloadDto): Promise<any> {
    const rawToken = this.extractRawToken(req);
    if (rawToken && this.tokenRevocationService.isTokenRevoked(rawToken)) {
      throw new UnauthorizedException('Token has been revoked.');
    }

    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      authType: 'jwt', // Add authType for consistency
    };
  }

  private extractRawToken(req: Request): string | null {
    const authHeader = req?.headers?.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      return authHeader.slice('Bearer '.length).trim();
    }

    const queryAccessToken =
      typeof req?.query?.accessToken === 'string'
        ? req.query.accessToken
        : null;
    if (queryAccessToken) {
      return queryAccessToken;
    }

    const cookieToken =
      req?.cookies && typeof req.cookies[authCookieName] === 'string'
        ? req.cookies[authCookieName]
        : null;
    if (cookieToken) {
      return cookieToken;
    }

    return null;
  }
}
