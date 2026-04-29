import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenRevocationService {
  private readonly revokedTokens = new Map<string, number>();

  revokeToken(token: string): void {
    if (!token) return;

    const expMs = this.extractTokenExpirationMs(token);
    this.revokedTokens.set(token, expMs);
    this.cleanupExpired();
  }

  isTokenRevoked(token: string): boolean {
    if (!token) return false;

    this.cleanupExpired();
    return this.revokedTokens.has(token);
  }

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [token, expMs] of this.revokedTokens.entries()) {
      if (expMs <= now) {
        this.revokedTokens.delete(token);
      }
    }
  }

  private extractTokenExpirationMs(token: string): number {
    try {
      const tokenParts = token.split('.');
      if (tokenParts.length < 2) return Date.now() + 24 * 60 * 60 * 1000;

      const payloadBase64 = tokenParts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      const payloadJson = Buffer.from(payloadBase64, 'base64').toString('utf8');
      const payload = JSON.parse(payloadJson) as { exp?: number };

      if (typeof payload.exp === 'number') {
        return payload.exp * 1000;
      }
    } catch {
      // If parsing fails, keep a short defensive TTL.
    }

    return Date.now() + 24 * 60 * 60 * 1000;
  }
}
