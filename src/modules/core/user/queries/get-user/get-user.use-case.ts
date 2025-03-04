import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getUserDto: GetUserDto): Promise<User> {
    try {
      //console.log('GetUserUseCase with getUserDto:', getUserDto);

      // Descructure DTO fields.
      const { id, email, include, fields, status } = getUserDto;

      // Retrieve the User repository dynamically.
      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // Create a QueryBuilder from the repository.
      const queryBuilder = userRepository.createQueryBuilder('user');

      // Apply filters for identifier (id or email)
      if (id) {
        queryBuilder.where('user.id = :id', { id });
      } else if (email) {
        queryBuilder.where('user.email = :email', { email });
      } else {
        throw new BadRequestException(
          'No identifier was provided. Please provide either id or email.',
        );
      }

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        queryBuilder.andWhere('user.status IN (:...statuses)', { statuses });
      } else {
        queryBuilder.andWhere('user.status = :status', { status: 'active' });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields.split(',').map(field => `user.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id and others are always included.
        if (!selectedFields.includes('user.id')) {
          queryBuilder.addSelect('user.id');
        }
        if (!selectedFields.includes('user.name')) {
          queryBuilder.addSelect('user.name');
        }
        if (!selectedFields.includes('user.email')) {
          queryBuilder.addSelect('user.email');
        }
        if (!selectedFields.includes('user.role')) {
          queryBuilder.addSelect('user.role');
        }
      } else {
        queryBuilder.select('user');
      }

      // Include relations (if specified).
      if (include && include.length > 0) {
        const includedRelations = include.split(',');
        // Handle relations with leftJoinAndSelect or similar if needed.
        // Example:
        // if (includedRelations.includes('profile')) {
        //   queryBuilder.leftJoinAndSelect('user.profile', 'profile');
        // }
      }

      // Execute the query and retrieve the User.
      const user = await queryBuilder.getOne();

      // Check if the user was found.
      if (!user) {
        const identifierValue = id || email;
        throw new NotFoundException(
          `User not found with the provided identifier: ${identifierValue}`,
        );
      }

      // If the 'password' field is not requested in 'fields', remove it.
      if (!fields || !fields.includes('password')) {
        delete user.password;
      }

      // Return the user.
      return user;
    } catch (error) {
      throw error;
    }
  }
}
