import { Module } from '@nestjs/common';
import { OmnilockModule } from './omnilock/omnilock.module';
import { AWSModule } from './aws/aws.module';
import { CardOSAccessModule } from './cardosaccess/cardosaccess.module';
import { OSAdminModule } from './osadmin/osadmin.module';

@Module({
  imports: [OSAdminModule, AWSModule, OmnilockModule, CardOSAccessModule],
  controllers: [],
  providers: [],
  exports: [OSAdminModule, AWSModule, OmnilockModule, CardOSAccessModule],
})
export class ServicesModule {}
