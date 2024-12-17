
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  validateUser(email: string, password: string): boolean {
    return email === 'test@example.com' && password === 'password';
  }
}
