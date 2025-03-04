import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UserModule } from '../user/user.module';
import { PostLoginController } from './commands/post-login/post-login.controller';
import { PostLoginUseCase } from './commands/post-login/post-login.use-case';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { PostValidateUserUseCase } from './commands/post-validate-user/post-validate-user.use-case';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JWT_EXPIRES_IN, JWT_SECRET } from 'src/config';

@Module({
  imports: [
    PassportModule.register({
      defaultStrategy: 'jwt',
    }),
    UserModule,
    PassportModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: JWT_SECRET,
        signOptions: {
          expiresIn: JWT_EXPIRES_IN,
        },
      }),
    }),
  ],
  controllers: [PostLoginController],
  providers: [
    JwtStrategy,
    LocalStrategy,
    PostLoginUseCase,
    PostValidateUserUseCase,
    JwtAuthGuard,
  ],
  exports: [],
})
export class AuthModule {}
