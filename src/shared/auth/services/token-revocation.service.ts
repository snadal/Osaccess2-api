import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenRevocationService {
  private readonly revokedJtis = new Map<string, number>();
  private readonly revokedTokens = new Map<string, number>();

  revokeToken(token: string): void {
    if (!token) {
      return;
    }

    const tokenData = this.extractTokenData(token);
    if (tokenData.jti) {
      this.revokedJtis.set(tokenData.jti, tokenData.expMs);
    } else {
      // Backwards compatibility: if token has no jti, revoke by raw token.
      this.revokedTokens.set(token, tokenData.expMs);
    }
    this.cleanupExpired();
  }

  isTokenRevoked(token: string): boolean {
    if (!token) {
      return false;
    }

    const tokenData = this.extractTokenData(token);
    this.cleanupExpired();

    if (tokenData.jti) {
      return this.revokedJtis.has(tokenData.jti);
    }

    return this.revokedTokens.has(token);
  }

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [jti, expMs] of this.revokedJtis.entries()) {
      if (expMs <= now) {
        this.revokedJtis.delete(jti);
      }
    }

    for (const [token, expMs] of this.revokedTokens.entries()) {
      if (expMs <= now) {
        this.revokedTokens.delete(token);
      }
    }
  }

  private extractTokenData(token: string): { expMs: number; jti?: string } {
    try {
      const tokenParts = token.split('.');
      if (tokenParts.length < 2) {
        return { expMs: Date.now() + 24 * 60 * 60 * 1000 };
      }

      const payloadBase64 = tokenParts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payloadJson = Buffer.from(payloadBase64, 'base64').toString('utf8');
      const payload = JSON.parse(payloadJson) as { exp?: number; jti?: string };

      const expMs =
        typeof payload.exp === 'number'
          ? payload.exp * 1000
          : Date.now() + 24 * 60 * 60 * 1000;
      const jti = typeof payload.jti === 'string' ? payload.jti : undefined;

      return { expMs, jti };
    } catch {
      // If parsing fails, keep a short defensive TTL.
    }

    return { expMs: Date.now() + 24 * 60 * 60 * 1000 };
  }
}
