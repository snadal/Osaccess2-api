import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JWT_EXPIRES_IN, JWT_SECRET } from 'src/config';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { ApiKeyAuthGuard } from 'src/shared/auth/guards/api-key-auth.guard';
import { ApiKeyOrJwtGuard } from 'src/shared/auth/guards/api-key-or-jwt.guard';
import { JwtAuthGuard } from 'src/shared/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/shared/auth/guards/roles.guard';
import { ApiKeyStrategy } from 'src/shared/auth/strategies/api-key.strategy';
import { JwtStrategy } from 'src/shared/auth/strategies/jwt.strategy';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { PostLoginController } from './use-cases/post-login/post-login.controller';
import { PostLoginUseCase } from './use-cases/post-login/post-login.use-case';
import { PostLogoutController } from './use-cases/post-logout/post-logout.controller';
import { PostLogoutUseCase } from './use-cases/post-logout/post-logout.use-case';
import { PostValidateUserUseCase } from './use-cases/post-validate-user/post-validate-user.use-case';

@Module({
  imports: [
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),
    UsersModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: JWT_SECRET,
        signOptions: {
          expiresIn: JWT_EXPIRES_IN as any,
        },
      }),
    }),
    ConsoleLoggerModule,
  ],
  controllers: [PostLoginController, PostLogoutController],
  providers: [
    PostLoginUseCase,
    PostLogoutUseCase,
    PostValidateUserUseCase,
    JwtStrategy,
    ApiKeyStrategy,
    JwtAuthGuard,
    ApiKeyAuthGuard,
    ApiKeyOrJwtGuard,
    RolesGuard,
  ],
  exports: [JwtAuthGuard, ApiKeyAuthGuard, ApiKeyOrJwtGuard, RolesGuard],
})
export class AuthExtensionModule {}
