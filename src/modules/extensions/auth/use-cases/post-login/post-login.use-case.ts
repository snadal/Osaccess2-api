import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthPayloadDto } from 'src/modules/extensions/auth/dtos/auth-payload.dto';
import { PostLoginDto } from 'src/modules/extensions/auth/use-cases/post-login/post-login.dto';
import { PostValidateUserUseCase } from 'src/modules/extensions/auth/use-cases/post-validate-user/post-validate-user.use-case';

@Injectable()
export class PostLoginUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly postValidateUserUseCase: PostValidateUserUseCase,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    // Validate the user credentials.
    const user = await this.postValidateUserUseCase.execute(postLoginDto);

    // NO LLEGA HASTA AQUI
    if (!user) {
      throw new UnauthorizedException(`Invalid credentials.`);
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
  }
}
