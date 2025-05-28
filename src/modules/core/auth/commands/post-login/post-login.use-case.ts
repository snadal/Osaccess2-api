import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PostLoginDto } from './post-login.dto';
import { PostValidateUserUseCase } from '../post-validate-user/post-validate-user.use-case';
import { AuthPayloadDto } from '../../dtos/auth-payload.dto';

@Injectable()
export class PostLoginUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly postValidateUserUseCase: PostValidateUserUseCase,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    try {
      //console.log('PostLoginUseCase with postLoginDto:', postLoginDto);

      // Validate the user credentials.
      const user = await this.postValidateUserUseCase.execute(postLoginDto);

      if (!user) {
        throw new UnauthorizedException('Invalid credentials.');
      }

      // Generate JWT token.
      const payload: AuthPayloadDto = {
        id: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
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
