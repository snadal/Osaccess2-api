import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyDto } from './get-key.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { KEY_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getKeyDto: GetKeyDto): Promise<Key> {
    try {
      // DTO VALIDATION.

      //console.log('GetKeyUseCase with getKeyDto:', getKeyDto);

      const { id, type, value, fields, include, ...rest } = getKeyDto;

      // REPOSITORY.

      const keyRepository: Repository<Key> =
        await this.tenantRepositoryService.getRepository(Key);

      // QUERY BUILDER.

      const queryBuilder = keyRepository.createQueryBuilder('Key');

      // FILTERS.

      // Apply filters for identifier (id, name, or type and index).
      if (id) {
        queryBuilder.where('Key.id = :id', { id });
      } else if (type && value) {
        queryBuilder.where('Key.type = :type AND Key.value = :value', {
          type,
          value,
        });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id, or type and value.',
        );
      }

      // isActive filter.

      // OPTIONS.

      // Select fields.
      if (fields && fields.length > 0) {
        const selectedFields = fields.map(field => `Key.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included.
        if (!selectedFields.includes('Key.id')) {
          queryBuilder.addSelect('Key.id');
        }
      } else {
        queryBuilder.select('Key');
      }

      // Include related entities.
      if (include && include.length > 0) {
        /* if (
          !include.includes(KEY_ENTITY_INCLUDE_ENUM.SPACES) &&
          !include.includes(KEY_ENTITY_INCLUDE_ENUM.SUB_SPACES) &&
          !include.includes(KEY_ENTITY_INCLUDE_ENUM.PERMISSIONS) &&
          !include.includes(KEY_ENTITY_INCLUDE_ENUM.METHODS) &&
          !include.includes(KEY_ENTITY_INCLUDE_ENUM.KEYS) &&
          !include.includes(KEY_ENTITY_INCLUDE_ENUM.ACCESS)
        ) {
          throw new BadRequestException(
            `Invalid include field. Allowed values are 'spaces', 'sub-spaces', 'permissions', 'methods', 'key', or 'access'.`,
          );
        } */
        /* if (include.includes(KEY_ENTITY_INCLUDE_ENUM.SPACES)) {
          queryBuilder.leftJoinAndSelect('Key.zoneSpaces', 'zoneSpaces');
          queryBuilder.leftJoinAndSelect('Key.floorSpaces', 'floorSpaces');
        } */
        // sub-spaces
        // permissions
        // methods
        // key
        // access
      }

      // Include relations dynamically
      const validRelations = Object.values(KEY_ENTITY_INCLUDE_ENUM);

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`Key.${relation}`, relation);
          }
        });
      }

      // QUERY EXECUTION.

      const key = await queryBuilder.getOne();

      // RESPONSE.

      if (!key) {
        throw new NotFoundException(
          `Key not found. Please provide a valid identifier.`,
        );
      }

      return key;
    } catch (error) {
      throw error;
    }
  }
}
