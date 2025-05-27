import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Block } from '../../entities/block.entity';
import { GetBlockDto } from './get-block.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetBlockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getBlockDto: GetBlockDto): Promise<Block> {
    try {
      // INPUT DESTRUCTURE

      const {
        id,
        type,
        index,
        name,
        isActive = true,
        fields,
        include,
      } = getBlockDto;

      // INPUT VALIDATION

      if (!id && !name && !type && !index) {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, name, or type and index.',
        );
      }

      if (type === BLOCK_ENTITY_TYPE_ENUM.FLOOR && !index) {
        throw new BadRequestException(
          'Missing required field. Please provide index for floor type.',
        );
      }

      // REPOSITORY

      const blockRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // QUERY BUILDER

      const queryBuilder = blockRepository.createQueryBuilder('Block');

      // FILTERS

      if (id) {
        queryBuilder.where('Block.id = :id', { id });
      }
      if (name) {
        queryBuilder.orWhere('Block.name = :name', { name });
      }
      if (type && index) {
        queryBuilder.orWhere('Block.type = :type AND Block.index = :index', {
          type,
          index,
        });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Block.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Block.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Block.id')) {
          queryBuilder.addSelect('Block.id');
        }
      } else {
        queryBuilder.select('Block');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Block.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const block = await queryBuilder.getOne();

      if (!block) {
        throw new NotFoundException(
          `Block not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      return block;
    } catch (error) {
      throw error;
    }
  }
}
