import { Injectable } from '@nestjs/common';
import { PostTenantSeedDto } from './post-tenant-seed.dto';
import { PostUserUseCase } from 'src/modules/core/user/commands/post-user/post-user.use-case';
import {
  SPACE_ENTITY_TYPE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/enum.constant';
import { PostSpaceUseCase } from 'src/modules/core/space/commands/post-space/post-space.use-case';
import { PostZoneUseCase } from 'src/modules/core/zone/commands/post-zone/post-zone.use-case';
import { PostFloorUseCase } from 'src/modules/core/floor/commands/post-floor/post-floor.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { PostLockSlotUseCase } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.use-case';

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
    private readonly postSubSpaceUseCase: PostSubSpaceUseCase,
    private readonly postLockSlotUseCase: PostLockSlotUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(postTenantSeedDto: PostTenantSeedDto): Promise<any> {
    try {
      // 1. Create Root User.

      const rootUser = await this.postUserUseCase.execute({
        role: USER_ENTITY_ROLE_ENUM.ROOT,
        extension: USER_ENTITY_EXTENSION_ENUM.STAFF_MANAGEMENT,
        name: postTenantSeedDto.rootUserName,
        email: postTenantSeedDto.rootUserEmail,
        password: postTenantSeedDto.rootUserPassword,
        hasOSAccessAccount: true,
        hasUpkeyAccount: true,
        hasRentandpassAccount: true,
      });

      // 2. Create Admin User.

      const adminUser = await this.postUserUseCase.execute({
        role: USER_ENTITY_ROLE_ENUM.ADMIN,
        extension: USER_ENTITY_EXTENSION_ENUM.STAFF_MANAGEMENT,
        name: postTenantSeedDto.adminUserName,
        email: postTenantSeedDto.adminUserEmail,
        password: postTenantSeedDto.adminUserPassword,
        hasOSAccessAccount: true,
        hasUpkeyAccount: true,
        hasRentandpassAccount: true,
      });

      // INFRASTRUCTURE

      try {
        // 3. Create Example Zone.

        const exampleZone = await this.postZoneUseCase.execute({
          name: 'Example Zone',
          description: 'Example Zone',
        });

        console.log('exampleZone', exampleZone);

        // 4. Create Example Floor.

        const exampleFloorResponse = await this.postFloorUseCase.execute({
          name: 'Example Floor',
          description: 'Example Floor',
          zoneId: exampleZone.id,
        });
        const exampleFloor = exampleFloorResponse.data;

        console.log('exampleFloor', exampleFloor);

        // 5. Create Example Space Type Room.

        const exampleSpaceTypeRoomResponse =
          await this.postSpaceUseCase.execute({
            type: SPACE_ENTITY_TYPE_ENUM.ROOM,
            code: 1,
            description: 'Example room',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeRoom = exampleSpaceTypeRoomResponse.data;

        console.log('exampleSpaceTypeRoom', exampleSpaceTypeRoom);

        // 5. Create Sub Space for Example Space Type Room.

        const exampleSubSpaceResponse = await this.postSubSpaceUseCase.execute({
          type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
          description: 'Example sub space',
          spaceId: exampleSpaceTypeRoom.id,
        });
        const exampleSubSpace = exampleSubSpaceResponse.data;

        console.log('exampleSubSpace', exampleSubSpace);

        // 6. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse = await this.postLockSlotUseCase.execute({
          subSpaceId: exampleSubSpace.id,
        });
        const exampleLockSlot = exampleLockSlotResponse.data;

        console.log('exampleLockSlot', exampleLockSlot);

        // 7. Create Example Space Type CommonArea.

        const exampleSpaceTypeCommonAreaResponse =
          await this.postSpaceUseCase.execute({
            type: SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
            code: 1,
            description: 'Example common area',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeCommonArea =
          exampleSpaceTypeCommonAreaResponse.data;

        console.log('exampleSpaceTypeCommonArea', exampleSpaceTypeCommonArea);

        // 8. Create Sub Space for Example Space Type CommonArea.

        const exampleSubSpaceResponse2 = await this.postSubSpaceUseCase.execute(
          {
            type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
            description: 'Example sub space',
            spaceId: exampleSpaceTypeCommonArea.id,
          },
        );
        const exampleSubSpace2 = exampleSubSpaceResponse2.data;

        console.log('exampleSubSpace2', exampleSubSpace2);

        // 9. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse2 = await this.postLockSlotUseCase.execute(
          {
            subSpaceId: exampleSubSpace2.id,
          },
        );
        const exampleLockSlot2 = exampleLockSlotResponse2.data;

        console.log('exampleLockSlot2', exampleLockSlot2);
      } catch (error) {
        this.logger.error('Error creating example infrastructure', error);
      }

      // 7. Create and setup selected extensions.

      // IMPORTANT:
      // Every extension need a initializer use case.

      // Create encoder for CardOSAccess V2 if hasCardOSAccessV2PluginExtension is true.
      //TODO: Implement this.

      // RESPONSE

      return {
        message: 'Tenant seed created',
        data: {
          rootUser: rootUser.data,
          adminUser: adminUser.data,
        },
      };
    } catch (error) {
      this.logger.error('Error creating tenant seed', error);
      throw error;
    }
  }
}
