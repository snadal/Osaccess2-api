import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostSpaceDto } from './post-space.dto';
import { Space } from '../../entities/space.entity';
import { GetSpaceUseCase } from '../../queries/get-space/get-space.use-case';
import { GetBlockUseCase } from 'src/modules/core/block/queries/get-block/get-block.use-case';
import { Block } from 'src/modules/core/block/entities/block.entity';
import { PostSubSpaceUseCase } from 'src/modules/core/sub-space/commands/post-sub-space/post-sub-space.use-case';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { PostLockSlotUseCase } from 'src/modules/core/lock-slot/commands/post-lock-slot/post-lock-slot.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostSpaceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getBlockUseCase: GetBlockUseCase,
    private readonly postSubSpaceUseCase: PostSubSpaceUseCase,
    private readonly postLockSlotUseCase: PostLockSlotUseCase,
  ) {}

  async execute(postSpaceDto: PostSpaceDto): Promise<any> {
    try {
      //console.log('PostSpaceUseCase with postSpaceDto:', postSpaceDto);

      // Descructure DTO fields.
      const { type, name, zoneId, floorId, ...rest } = postSpaceDto;

      // Validate the required fields.
      if (!type || !name || !zoneId || !floorId) {
        throw new BadRequestException(
          'Missing required fields. Please provide type, name, zoneId, and floorId.',
        );
      }

      // Check if the requested Space conflicts with existing Spaces.
      let existingSpace: Space | null = null;

      // Check if a Space with the same name already exists.
      try {
        existingSpace = await this.getSpaceUseCase.execute({ type, name });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (existingSpace) {
        throw new ConflictException(`Space with name ${name} already exists.`);
      }

      // Get zone and Floor Blocks.
      let zoneBlock: Block = null;
      let floorBlock: Block = null;

      // Get zone Block.
      try {
        zoneBlock = await this.getBlockUseCase.execute({
          id: zoneId,
        });
      } catch (error) {
        throw new NotFoundException(`zone with id ${zoneId} not found.`);
      }

      // Get Floor Block.
      try {
        floorBlock = await this.getBlockUseCase.execute({
          id: floorId,
        });
      } catch (error) {
        throw new NotFoundException(`Floor with id ${floorId} not found.`);
      }

      // Check if the zone and floor blocks have been found.
      if (!zoneBlock || !floorBlock) {
        throw new NotFoundException(
          'Zone and Floor Blocks are required to create a Space.',
        );
      }

      // Check if the zone and floor blocks are of the correct type.
      if (zoneBlock.type !== 'zone') {
        throw new NotFoundException(
          'The provided zoneId are not of type "zone".',
        );
      }

      if (floorBlock.type !== 'floor') {
        throw new NotFoundException(
          'The provided floorId are not of type "floor".',
        );
      }

      // Retrieve the Space repository dynamically.
      const spaceRepository: Repository<Space> =
        await this.tenantRepositoryService.getRepository(Space);

      // Create the new Space.
      const createdSpace = spaceRepository.create(postSpaceDto);

      // Set the zone and Floor Blocks to Space.
      createdSpace.zone = zoneBlock;
      createdSpace.floor = floorBlock;

      // Save the Space.
      const savedSpace = await spaceRepository.save(createdSpace);

      // Create and associate a SubSpace.
      let savedSubSpace: SubSpace = null;

      try {
        savedSubSpace = await this.postSubSpaceUseCase.execute({
          type: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
          spaceId: savedSpace.id,
        });
      } catch (error) {
        console.log('ERROR: Subspace no created.', error);
        // Do nothing...
      }

      // Create and associate a LockSlor. PASARLO A SUBSPACE.
      let savedLockSlot: LockSlot = null;

      if (savedSubSpace) {
        try {
          savedLockSlot = await this.postLockSlotUseCase.execute({
            subSpaceId: savedSubSpace.id,
            name: 'Main Door',
          });
        } catch (error) {
          console.log('ERROR: Subspace no created.', error);
          // Do nothing...
        }
      }

      // Return the saved Space.
      return savedSpace;
    } catch (error) {
      throw error;
    }
  }
}
