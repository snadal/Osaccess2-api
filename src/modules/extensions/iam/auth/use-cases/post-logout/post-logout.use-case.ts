import { Injectable, Scope, UnauthorizedException } from '@nestjs/common';
import { TokenRevocationService } from 'src/shared/auth/services/token-revocation.service';

import { PostLogoutDto } from './post-logout.dto';

@Injectable({ scope: Scope.REQUEST })
export class PostLogoutUseCase {
  constructor(
    private readonly tokenRevocationService: TokenRevocationService,
  ) {}

  execute(dto: PostLogoutDto, authorization?: string): { ok: true } {
    const tokenFromHeader = this.extractBearerToken(authorization);
    const tokenFromBody = dto.accessToken?.trim();
    const accessToken = tokenFromHeader ?? tokenFromBody;

    if (!accessToken) {
      throw new UnauthorizedException(
        'Authorization Bearer token is required for logout.',
      );
    }

    this.tokenRevocationService.revokeToken(accessToken);

    return { ok: true };
  }

  private extractBearerToken(authorization?: string): string | null {
    if (typeof authorization !== 'string') {
      return null;
    }

    if (!authorization.startsWith('Bearer ')) {
      return null;
    }

    const token = authorization.slice('Bearer '.length).trim();
    return token || null;
  }
}
