import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { GetMethodDto } from './get-method.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getMethodDto: GetMethodDto): Promise<Method> {
    try {
      // Destructure DTO fields
      const { id, fields, include, status } = getMethodDto;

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

      // Apply filter by ID
      queryBuilder.where('method.id = :id', { id });

      // Filter by status (default to 'active' if not provided)
      if (status?.length) {
        queryBuilder.andWhere('method.status IN (:...statuses)', {
          statuses: status,
        });
      } else {
        queryBuilder.andWhere('method.status = :status', { status: 'active' });
      }

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `method.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure 'id' is always included
        if (!selectedFields.includes('method.id')) {
          queryBuilder.addSelect('method.id');
        }
      } else {
        queryBuilder.select('method');
      }

      // Include relations dynamically
      const validRelations = [
        'userCreator',
        'userOwner',
        'spaces',
        'subSpaces',
        'keys',
      ];

      if (include?.length) {
        include.forEach(relation => {
          if (validRelations.includes(relation)) {
            queryBuilder.leftJoinAndSelect(`method.${relation}`, relation);
          }
        });
      }

      // Execute the query and retrieve the Method
      const method = await queryBuilder.getOne();

      // Check if the Method was found
      if (!method) {
        throw new NotFoundException(
          `Method not found. Please provide a valid identifier.`,
        );
      }

      // Return the Method
      return method;
    } catch (error) {
      throw error;
    }
  }
}
