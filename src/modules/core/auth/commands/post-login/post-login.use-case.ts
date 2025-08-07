import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PostLoginDto } from './post-login.dto';
import { PostValidateUserUseCase } from '../post-validate-user/post-validate-user.use-case';
import { AuthPayloadDto } from '../../dtos/auth-payload.dto';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PostLoginUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly postValidateUserUseCase: PostValidateUserUseCase,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    try {
      // Validate the user credentials.
      const user = await this.postValidateUserUseCase.execute(postLoginDto);

      // NO LLEGA HASTA AQUI
      if (!user) {
        throw new UnauthorizedException(
          `Invalid credentials. requestId : ${this.request.requestId}`,
        );
      }

      // Generate JWT token.
      const payload: AuthPayloadDto = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };

      // Sign the payload and return the access token.
      const accessToken = this.jwtService.sign(payload);

      // Return the access token.
      return { accessToken };
    } catch (error) {
      throw error;
    }
  }
}
