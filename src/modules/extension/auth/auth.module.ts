import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UserModule } from '../../core/user/user.module';
import { PostLoginController } from './commands/post-login/post-login.controller';
import { PostLoginUseCase } from './commands/post-login/post-login.use-case';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PostValidateUserUseCase } from './commands/post-validate-user/post-validate-user.use-case';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JWT_EXPIRES_IN, JWT_SECRET } from 'src/config';
import { ApiKeyAuthGuard } from './guards/api-key-auth.guard';
import { ApiKeyStrategy } from './strategies/api-key.strategy';
import { LogModule } from '../../core/log/log.module';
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
          expiresIn: JWT_EXPIRES_IN,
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
