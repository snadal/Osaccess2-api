import { Injectable } from '@nestjs/common';
import { PostTenantSeedDto } from './post-tenant-seed.dto';
import { PostUserUseCase } from 'src/modules/core/user/commands/post-user/post-user.use-case';
import {
  SPACE_ENTITY_TYPE_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/enum.constant';
import { PostSpaceUseCase } from 'src/modules/core/space/commands/post-space/post-space.use-case';
import { PostZoneUseCase } from 'src/modules/core/zone/commands/post-zone/post-zone.use-case';
import { PostFloorUseCase } from 'src/modules/core/floor/commands/post-floor/post-floor.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

/**
 * This use case is used to create a tenant seed.
 * 1. Create Master User.
 * 2. Create Admin User.
 * 3. Create Example Zone.
 * 4. Create Example Floor.
 * 5. Create Example Space Type Room.
 * 6. Create Example Space Type CommonArea.
 */

@Injectable()
export class PostTenantSeedUseCase {
  constructor(
    private readonly postUserUseCase: PostUserUseCase,
    private readonly postZoneUseCase: PostZoneUseCase,
    private readonly postFloorUseCase: PostFloorUseCase,
    private readonly postSpaceUseCase: PostSpaceUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postTenantSeedDto: PostTenantSeedDto): Promise<any> {
    try {
      // 1. Create Master User.

      const masterUser = await this.postUserUseCase.execute({
        name: postTenantSeedDto.masterUserName,
        email: postTenantSeedDto.masterUserEmail,
        password: postTenantSeedDto.masterUserPassword,
        role: USER_ENTITY_ROLE_ENUM.MASTER,
      });

      // 2. Create Admin User.

      const adminUser = await this.postUserUseCase.execute({
        name: postTenantSeedDto.adminUserName,
        email: postTenantSeedDto.adminUserEmail,
        password: postTenantSeedDto.adminUserPassword,
        role: USER_ENTITY_ROLE_ENUM.ADMIN,
      });

      // 3. Create Example Zone.

      const exampleZone = await this.postZoneUseCase.execute({
        name: 'Example Zone',
        description: 'Example Zone',
      });

      // 4. Create Example Floor.

      const exampleFloorResponse = await this.postFloorUseCase.execute({
        name: 'Example Floor',
        description: 'Example Floor',
        zoneId: exampleZone.id,
      });
      const exampleFloor = exampleFloorResponse.data;

      // 5. Create Example Space Type Room.

      const exampleSpaceTypeRoomResponse = await this.postSpaceUseCase.execute({
        type: SPACE_ENTITY_TYPE_ENUM.ROOM,
        code: 1,
        description: 'This is an example room',
        floorId: exampleFloor.id,
      });
      const exampleSpaceTypeRoom = exampleSpaceTypeRoomResponse.data;

      // 6. Create Example Space Type CommonArea.

      const exampleSpaceTypeCommonAreaResponse =
        await this.postSpaceUseCase.execute({
          type: SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
          code: 1,
          description: 'This is an example common area',
          floorId: exampleFloor.id,
        });
      const exampleSpaceTypeCommonArea =
        exampleSpaceTypeCommonAreaResponse.data;

      // 7. Create and setup selected extensions.

      // IMPORTANT:
      // Every extension need a initializer use case.

      // Create encoder for CardOSAccess V2 if hasCardOSAccessV2PluginExtension is true.
      //TODO: Implement this.

      // RESPONSE

      return {
        message: 'Tenant seed created',
        data: {
          masterUser: masterUser.data,
          adminUser: adminUser.data,
          exampleZone: exampleZone.data,
          exampleFloor: exampleFloor,
          exampleSpaceTypeRoom: exampleSpaceTypeRoom,
          exampleSpaceTypeCommonArea: exampleSpaceTypeCommonArea,
        },
      };
    } catch (error) {
      this.logger.error('Error creating tenant seed', error);
      return {
        message: 'Error creating tenant seed',
        error: error.message,
      };
    }
  }
}
