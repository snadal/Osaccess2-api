import { Injectable, Scope, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthPayloadDto } from 'src/modules/extensions/auth/dtos/auth-payload.dto';
import { PostLoginDto } from 'src/modules/extensions/auth/use-cases/post-login/post-login.dto';
import { PostValidateUserUseCase } from 'src/modules/extensions/auth/use-cases/post-validate-user/post-validate-user.use-case';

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
    const accessToken = this.jwtService.sign(payload);

    // Return the access token.
    return { accessToken };
  }
}
