import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PostLoginDto } from '../post-login/post-login.dto';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { USER_ENTITY_FIELDS_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { User } from 'src/modules/core/user/entities/user.entity';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PostValidateUserUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly logger: ConsoleLoggerUseCase,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    // Fetch user by email with the password field for validation.
    let user: User = null;

    try {
      user = await this.getUserUseCase.execute({
        email: postLoginDto.email,
        fields: [
          USER_ENTITY_FIELDS_ENUM.EMAIL,
          USER_ENTITY_FIELDS_ENUM.PASSWORD,
          USER_ENTITY_FIELDS_ENUM.NAME,
          USER_ENTITY_FIELDS_ENUM.ROLE,
        ], // Must include the password field.
      });
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /auth/login', error.message);
        throw error; // Service Unavailable.
      }
    }

    if (!user) {
      throw new UnprocessableEntityException(
        `Invalid credentials. requestId : ${this.request.requestId}`,
      );
    }

    // Verify the password.
    const isPasswordValid = await bcrypt.compare(
      postLoginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        `Invalid credentials. ${this.request.requestId}`,
      );
    }

    // Exclude password from the returned user object.
    const { password, ...result } = user;
    return result;
  }
}
