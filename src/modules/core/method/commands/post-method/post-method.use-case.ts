import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostMethodDto } from './post-method.dto';
import { Method } from '../../entities/method.entity';
import { GetBlockUseCase } from 'src/modules/core/block/queries/get-block/get-block.use-case';
import { Block } from 'src/modules/core/block/entities/block.entity';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import { PostKeyUseCase } from 'src/modules/core/key/commands/post-key/post-key.use-case';
import { GetLockSlotListByInfrastructureUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import {
  KEY_ENTITY_COMMAND_ENUM,
  METHOD_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';

@Injectable({ scope: Scope.REQUEST })
export class PostMethodUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getBlockUseCase: GetBlockUseCase,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
    private readonly postKeyUseCase: PostKeyUseCase,
  ) {}

  async execute(postMethodDto: PostMethodDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('PostMethodUseCase with postMethodDto:', postMethodDto);

      // Descructure DTO fields.
      const {
        userCreatorId,
        userOwnerId,
        type,
        startAt,
        endAt,
        spaceIds,
        subSpaceIds,
        ...rest
      } = postMethodDto;

      // Validate the required fields.
      if (!userCreatorId || !userOwnerId || !type || !startAt || !endAt) {
        throw new BadRequestException(
          'Missing required fields. Please provide required fields.',
        );
      }

      if (
        (!Array.isArray(spaceIds) || spaceIds.length === 0) &&
        (!Array.isArray(subSpaceIds) || subSpaceIds.length === 0)
      ) {
        throw new BadRequestException(
          'Missing required fields. Please provide at least one spaceId or subSpaceId.',
        );
      }

      if (startAt >= endAt) {
        // Check if startAt is before endAt.
        throw new BadRequestException(
          'The startAt date must be before the endAt date.',
        );
      }

      // USER CREATOR AND USER OWNER.

      let userCreator: User = null;
      let userOwner: User = null;

      try {
        userCreator = await this.getUserUseCase.execute({ id: userCreatorId });
      } catch (error) {
        throw new NotFoundException(
          `User Creator with id ${userCreatorId} not found.`,
        );
      }

      try {
        userOwner = await this.getUserUseCase.execute({ id: userOwnerId });
      } catch (error) {
        throw new NotFoundException(
          `User Owner with id ${userOwnerId} not found.`,
        );
      }

      // LOCK SLOTS BY INFRASTRUCRE.

      // Get LockSlots from Blocks, Spaces and SubSpaces.
      let lockSlots: LockSlot[] = [];

      lockSlots = await this.getLockSlotListByInfrastructureUseCase.execute({
        spaceIds: spaceIds,
        subSpaceIds: subSpaceIds,
      });

      // Filter LockSlots with Lock. IN FUTURE, can return an error "Some LockSlots do not have Lock."
      const filteredLocks = lockSlots.filter(item => item.lock !== null);

      //console.log('filteredLocks', filteredLocks.length, filteredLocks);

      // BUILDING AND FLOOR.

      let building: Block = null;
      let floor: Block = null;
      //TODO.

      // SPACE AND SUBSPACE.

      let spaceListEntities: Space[] = [];
      let subSpaceListEntities: SubSpace[] = [];

      // Get entities.
      //Todo.

      // REPOSITORY.

      // Retrieve the Method repository dynamically.
      const MethodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // Create the new Method.
      const createdMethod = MethodRepository.create({
        ...postMethodDto,
        startAt: CTU.convertEpochToISO(startAt),
        endAt: CTU.convertEpochToISO(endAt),
      });

      // Assign User Creator and User Owner.
      createdMethod.userCreator = userCreator;
      createdMethod.userOwner = userOwner;

      // Assign Infrastructure fields.
      createdMethod.spaces = spaceListEntities;
      createdMethod.subSpaces = subSpaceListEntities;

      // Save the Method.
      const savedMethod = await MethodRepository.save(createdMethod);

      // CREATE KEYS. -----------------------------------------------------------

      // For each LockSlot, create a Key.
      if (filteredLocks && filteredLocks.length > 0) {
        for (const lockSlot of filteredLocks) {
          try {
            const key = await this.postKeyUseCase.execute({
              methodId: savedMethod.id,
              lockSlotId: lockSlot.id,
              command: KEY_ENTITY_COMMAND_ENUM.ADD,
            });
          } catch (error) {
            console.error(
              `Error creating key for lockSlot ${lockSlot.id}:`,
              error,
            );
          }
        }
      } else {
        throw new BadRequestException(
          'There is no one LockSlot with Lock to send a key.',
        );
      }

      // Reconsult the Method before returning it to the client.  // Replace with GetMethodUseCase.
      const updatedMethod = await MethodRepository.findOne({
        where: { id: savedMethod.id },
        relations: ['userCreator', 'userOwner', 'keys', 'spaces', 'subSpaces'],
      });

      if (!updatedMethod) {
        throw new NotFoundException(
          `Method with id ${savedMethod.id} not found.`,
        );
      }

      return updatedMethod;
    } catch (error) {
      throw error;
    }
  }
}
