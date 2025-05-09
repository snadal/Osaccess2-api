import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetMethodListDto } from './get-method-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getMethodListDto: GetMethodListDto): Promise<any> {
    try {
      // Destructure DTO fields
      const { ids, fields, include, page = 1, limit = 1 } = getMethodListDto;

      // ============================================================================
      // REVISAR  PORQUE NO ME DEJA HACER  LA LLAMDA
      // ============================================================================

      // Validate identifier
      // if (!ids) {
      //   throw new BadRequestException(
      //     'No identifier was provided. Please provide a valid identifier.',
      //   );
      // }

      // Retrieve the Method repository dynamically
      const methodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // Create a QueryBuilder from the repository
      const queryBuilder = methodRepository.createQueryBuilder('method');

      queryBuilder
        .leftJoinAndSelect('method.userCreator', 'userCreator')
        .leftJoinAndSelect('method.userOwner', 'userOwner');

      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      const [data, total] = await queryBuilder.getManyAndCount();

      if (!data.length) {
        throw new NotFoundException('No methods found.');
      }

      return {
        data,
        pagination: {
          resource: 'method',
          total,
          page,
          limit,
          lastPage: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
