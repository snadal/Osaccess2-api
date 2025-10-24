import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JWT_EXPIRES_IN, JWT_SECRET } from 'src/config';
import { LogModule } from 'src/modules/core/log/log.module';
import { UserModule } from 'src/modules/core/user/user.module';
import { PostLoginController } from 'src/modules/extension/auth/commands/post-login/post-login.controller';
import { PostLoginUseCase } from 'src/modules/extension/auth/commands/post-login/post-login.use-case';
import { PostValidateUserUseCase } from 'src/modules/extension/auth/commands/post-validate-user/post-validate-user.use-case';
import { ApiKeyAuthGuard } from 'src/modules/extension/auth/guards/api-key-auth.guard';
import { JwtAuthGuard } from 'src/modules/extension/auth/guards/jwt-auth.guard';
import { ApiKeyStrategy } from 'src/modules/extension/auth/strategies/api-key.strategy';
import { JwtStrategy } from 'src/modules/extension/auth/strategies/jwt.strategy';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [
    RepositoryModule,
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),
    UserModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: JWT_SECRET,
        signOptions: {
          expiresIn: JWT_EXPIRES_IN as any,
        },
      }),
    }),
    LogModule,
  ],
  controllers: [PostLoginController],
  providers: [
    PostLoginUseCase,
    PostValidateUserUseCase,
    JwtStrategy,
    ApiKeyStrategy,
    JwtAuthGuard,
    ApiKeyAuthGuard,
  ],
  exports: [JwtAuthGuard, ApiKeyAuthGuard],
})
export class AuthModule {}
