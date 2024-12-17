
import { Module } from '@nestjs/common';
import { TenancyModule } from './tenancy/tenancy.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './core/users/users.module';

@Module({
  imports: [TenancyModule, AuthModule, UsersModule],
})
export class AppModule {}
