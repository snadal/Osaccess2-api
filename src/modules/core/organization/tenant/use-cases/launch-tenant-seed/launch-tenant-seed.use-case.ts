import { Injectable, Scope } from '@nestjs/common';
import { CreateBuildingUseCase } from 'src/modules/core/facilities/buildings/use-cases/create-building/create-building.use-case';
import { CreateFloorUseCase } from 'src/modules/core/facilities/floors/use-cases/create-floor/create-floor.use-case';
import { CreateLockSlotUseCase } from 'src/modules/core/facilities/lock-slots/use-cases/create-lock-slot/create-lock-slot.use-case';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/spaces/entities/space.entity';
import { CreateSpaceUseCase } from 'src/modules/core/facilities/spaces/use-cases/create-space/create-space.use-case';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/sub-spaces/entities/sub-space.entity';
import { CreateSubSpaceUseCase } from 'src/modules/core/facilities/sub-spaces/use-cases/create-sub-space/create-sub-space.use-case';
import { CreateUserUseCase } from 'src/modules/core/iam/users/use-cases/create-user/create-user.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { LaunchTenantSeedDto } from './launch-tenant-seed.dto';

/**
 * This use case is used to create a tenant seed.
 * 1. Create Root User.
 * 2. Create Admin User.
 * 3. Create Example Building.
 * 4. Create Example Floor.
 * 5. Create Example Space Type Room.
 * 6. Create Example Space Type CommonArea.
 */

@Injectable({ scope: Scope.REQUEST })
export class LaunchTenantSeedUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly createBuildingUseCase: CreateBuildingUseCase,
    private readonly createFloorUseCase: CreateFloorUseCase,
    private readonly postSpaceUseCase: CreateSpaceUseCase,
    private readonly createSubSpaceUseCase: CreateSubSpaceUseCase,
    private readonly createLockSlotUseCase: CreateLockSlotUseCase,
  ) {}

  // This generates a random alphanumeric password in base 36 (0-9, a-z), of exactly 8 characters and always in uppercase.
  generateRandomPassword(): string {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  async execute(launchTenantSeedDto: LaunchTenantSeedDto): Promise<{
    message: string;
    data: {
      rootUserPassword: string;
      adminUserPassword: string;
      rootUser: any;
      adminUser: any;
      infrastructure: any;
    };
  }> {
    try {
      // 1. Create Root Role.

      // 2. Create Admin Role.

      // 1. Create Root User.

      const rootUserPassword = this.generateRandomPassword();

      const rootUser = await this.createUserUseCase.execute({
        //roleId: rootRole.id,
        extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
        name: launchTenantSeedDto.rootUserName,
        email: launchTenantSeedDto.rootUserEmail,
        password: rootUserPassword,
        hasOSAccessAccount: true,
        hasUpkeyAccount: true,
        hasRentandpassAccount: true,
      });

      // 2. Create Admin User.

      const adminUserPassword = this.generateRandomPassword();

      const adminUser = await this.createUserUseCase.execute({
        //roleId: adminRole.id,
        extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
        name: launchTenantSeedDto.adminUserName,
        email: launchTenantSeedDto.adminUserEmail,
        password: adminUserPassword,
        hasOSAccessAccount: true,
        hasUpkeyAccount: true,
        hasRentandpassAccount: true,
      });

      // INFRASTRUCTURE

      const infrastructureResponse: any = {
        spaces: [],
        subSpaces: [],
        lockSlots: [],
      };

      try {
        // 3. Create Example Building.

        const exampleBuildingResponse =
          await this.createBuildingUseCase.execute({
            name: 'Building',
            description: 'Main',
          });
        const exampleBuilding = exampleBuildingResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example building created: ${JSON.stringify(exampleBuilding)}`,
        );

        infrastructureResponse.building = exampleBuilding;

        // 4. Create Example Floor.

        const exampleFloorResponse = await this.createFloorUseCase.execute({
          name: 'Basement',
          description: 'Access floor',
          buildingId: exampleBuilding.id,
        });
        const exampleFloor = exampleFloorResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example floor created: ${JSON.stringify(exampleFloor)}`,
        );

        infrastructureResponse.floor = exampleFloor;

        // 5. Create Example Space Type Room.

        const exampleSpaceTypeRoomResponse =
          await this.postSpaceUseCase.execute({
            type: SPACE_ENTITY_TYPE_ENUM.ROOM,
            code: 1,
            description: 'Comfort room - Double bed',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeRoom = exampleSpaceTypeRoomResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example space type room created: ${JSON.stringify(exampleSpaceTypeRoom)}`,
        );

        infrastructureResponse.spaces.push(exampleSpaceTypeRoom);

        // 5. Create Sub Space for Example Space Type Room.

        const exampleSubSpaceResponse =
          await this.createSubSpaceUseCase.execute({
            type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
            //description: 'Comfort room - Double bed default',
            spaceId: exampleSpaceTypeRoom.id,
          });
        const exampleSubSpace = exampleSubSpaceResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example sub space created: ${JSON.stringify(exampleSubSpace)}`,
        );

        infrastructureResponse.subSpaces.push(exampleSubSpace);

        // 6. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse =
          await this.createLockSlotUseCase.execute({
            subSpaceId: exampleSubSpace.id,
          });
        const exampleLockSlot = exampleLockSlotResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example lock slot created: ${JSON.stringify(exampleLockSlot)}`,
        );

        infrastructureResponse.lockSlots.push(exampleLockSlot);

        // 7. Create Example Space Type CommonArea.

        const exampleSpaceTypeCommonAreaResponse =
          await this.postSpaceUseCase.execute({
            type: SPACE_ENTITY_TYPE_ENUM.COMMON_AREA,
            code: 1,
            description: 'Reception',
            floorId: exampleFloor.id,
          });
        const exampleSpaceTypeCommonArea =
          exampleSpaceTypeCommonAreaResponse.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example space type common area created: ${JSON.stringify(exampleSpaceTypeCommonArea)}`,
        );

        infrastructureResponse.spaces.push(exampleSpaceTypeCommonArea);

        // 8. Create Sub Space for Example Space Type CommonArea.

        const exampleSubSpaceResponse2 =
          await this.createSubSpaceUseCase.execute({
            type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
            //description: 'Reception default',
            spaceId: exampleSpaceTypeCommonArea.id,
          });
        const exampleSubSpace2 = exampleSubSpaceResponse2.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example sub space 2 created: ${JSON.stringify(exampleSubSpace2)}`,
        );

        infrastructureResponse.subSpaces.push(exampleSubSpace2);

        // 9. Create Lock Slot for Example Sub Space.

        const exampleLockSlotResponse2 =
          await this.createLockSlotUseCase.execute({
            subSpaceId: exampleSubSpace2.id,
          });
        const exampleLockSlot2 = exampleLockSlotResponse2.data;

        this.logger.info(
          'POST /tenant-seed',
          `Example lock slot 2 created: ${JSON.stringify(exampleLockSlot2)}`,
        );

        infrastructureResponse.lockSlots.push(exampleLockSlot2);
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
          rootUserPassword: rootUserPassword,
          adminUserPassword: adminUserPassword,
          rootUser: rootUser.data,
          adminUser: adminUser.data,
          infrastructure: infrastructureResponse,
        },
      };
    } catch (error) {
      this.logger.error('Error creating tenant seed', error);
      throw error;
    }
  }
}
