import { Injectable, Scope, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'crypto';

import { AuthPayloadDto } from '../../dtos/auth-payload.dto';
import { PostValidateUserUseCase } from '../post-validate-user/post-validate-user.use-case';
import { PostLoginDto } from './post-login.dto';

@Injectable({ scope: Scope.REQUEST })
export class PostLoginUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly postValidateUserUseCase: PostValidateUserUseCase,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<{ accessToken: string }> {
    // Validate the user accessCredentials.
    const user = await this.postValidateUserUseCase.execute(postLoginDto);

    // NO LLEGA HASTA AQUI
    if (!user) {
      throw new UnauthorizedException(`Invalid access-credentials.`);
    }

    // Generate JWT token.
    const payload: AuthPayloadDto = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role?.name,
    };

    // Sign the payload and return the access token.
    const accessToken = this.jwtService.sign(payload, {
      jwtid: randomUUID(),
    });

    // Return the access token.
    return { accessToken };
  }
}
