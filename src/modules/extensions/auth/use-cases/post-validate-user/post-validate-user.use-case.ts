import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { USER_ENTITY_FIELDS_ENUM } from 'src/lib/constants/entity-enum.constant';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostLoginDto } from 'src/modules/extensions/auth/use-cases/post-login/post-login.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable()
export class PostValidateUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    // Fetch user by email with the password field for validation.
    let user: User = null;

    try {
      const response = await this.getUserUseCase.execute({
        email: postLoginDto.email,
        fields: [
          USER_ENTITY_FIELDS_ENUM.ROLE,
          USER_ENTITY_FIELDS_ENUM.NAME,
          USER_ENTITY_FIELDS_ENUM.EMAIL,
          USER_ENTITY_FIELDS_ENUM.PASSWORD,
          USER_ENTITY_FIELDS_ENUM.HAS_OSACCESS_ACCOUNT,
          USER_ENTITY_FIELDS_ENUM.HAS_UPKEY_ACCOUNT,
          USER_ENTITY_FIELDS_ENUM.HAS_RENTANDPASS_ACCOUNT,
        ], // Must include the password field.
      });
      user = response.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /auth/login', error.message);
        throw error; // Service Unavailable.
      }
    }
    if (!user) {
      throw new UnauthorizedException(`Invalid credentials. User not found.`);
    }

    // Check if user has a password set.
    if (!user.password) {
      throw new UnauthorizedException(
        `Invalid credentials. Password is not set for this user.`,
      );
    }

    // Verify the password.
    const isPasswordValid = await bcrypt.compare(
      postLoginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        `Invalid credentials. Password is incorrect.`,
      );
    }

    // If at least one account is true, allow; if all accounts are false, throw error.
    if (
      !(
        user.hasOSAccessAccount ||
        user.hasUpkeyAccount ||
        user.hasRentandpassAccount
      )
    ) {
      throw new ForbiddenException(
        `Invalid account. Please contact the administrator for assistance and make sure you have a valid account.`,
      );
    }

    // Exclude password from the returned user object.
    const { password, ...result } = user;
    return result;
  }
}
