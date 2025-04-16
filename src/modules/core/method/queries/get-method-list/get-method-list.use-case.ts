import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetMethodDto } from './get-method-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getMethodDto: GetMethodDto): Promise<any> {
    try {
      // Destructure DTO fields
      const { id, fields, include, status,page = 1, limit = 1  } = getMethodDto;

      // Validate identifier
      if (!id) {
        throw new BadRequestException(
          'No identifier was provided. Please provide a valid identifier.',
        );
      }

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
