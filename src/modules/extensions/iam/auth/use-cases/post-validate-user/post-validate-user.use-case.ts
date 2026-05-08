import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { PostLoginDto } from 'src/modules/extensions/iam/auth/use-cases/post-login/post-login.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class PostValidateUserUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(postLoginDto: PostLoginDto): Promise<Omit<User, 'password'>> {
    // Fetch user by email with the password field for validation.
    let user: User = null;

    try {
      const response = await this.getUserUseCase.execute({
        email: postLoginDto.email,
        includeSensitiveFields: true,
      });
      user = response.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn('POST /auth/login', error.message);
        throw error; // Service Unavailable.
      }
    }
    if (!user) {
      throw new UnauthorizedException(
        `Invalid access-credentials. User not found.`,
      );
    }

    // Check if user has a password set.
    if (!user.password) {
      throw new UnauthorizedException(
        `Invalid access-credentials. Password is not set for this user.`,
      );
    }

    // Verify the password.
    const isPasswordValid = await bcrypt.compare(
      postLoginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        `Invalid access-credentials. Password is incorrect.`,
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
