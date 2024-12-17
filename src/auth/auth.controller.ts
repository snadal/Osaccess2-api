
import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    if (!this.authService.validateUser(body.email, body.password)) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return { message: 'Login successful' };
  }
}
