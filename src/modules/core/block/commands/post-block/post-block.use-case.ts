import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { PostBlockDto } from './post-block.dto';
import { Block } from '../../entities/block.entity';
import { GetBlockUseCase } from '../../queries/get-block/get-block.use-case';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class PostBlockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getBlockUseCase: GetBlockUseCase,
  ) {}

  async execute(postBlockDto: PostBlockDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('PostBlockUseCase with postBlockDto:', postBlockDto);

      // Descructure DTO fields.
      const { type, index, name, ...rest } = postBlockDto;

      // Validate the required fields.
      if (!type || !name) {
        throw new BadRequestException(
          'Missing required fields. Please provide type and name.',
        );
      }

      // Validate the optional fields. Floor type requires an index.
      if (type === BLOCK_ENTITY_TYPE_ENUM.FLOOR && !index) {
        throw new BadRequestException(
          'Missing required field. Please provide index for floor type.',
        );
      }

      // BLOCK VALIDATION.

      // Check if the requested block conflicts with existing blocks.
      let existingBlock: Block | null = null;

      // Check if a Block with the same name already exists.
      try {
        existingBlock = await this.getBlockUseCase.execute({ name });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (existingBlock) {
        throw new ConflictException(`Block with name ${name} already exists.`);
      }

      // Check if a block with the same type and index already exists.
      try {
        existingBlock = await this.getBlockUseCase.execute({ type, index });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (existingBlock) {
        throw new ConflictException(
          `Block with type ${type} and index ${index} already exists.`,
        );
      }

      // REPOSITORY.

      // Retrieve the Block repository dynamically.
      const BlockRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // Create the new Block.
      const createdBlock = BlockRepository.create(postBlockDto);

      // Save the new Block.
      const savedBlock = await BlockRepository.save(createdBlock);

      // RESPONSE.

      // Return the saved block.
      return savedBlock;
    } catch (error) {
      throw error;
    }
  }
}
