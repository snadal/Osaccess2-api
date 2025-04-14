import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { USER_ENTITY_FIELDS_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getUserDto: GetUserDto): Promise<User> {
    try {
      // Destructure DTO fields
      const { id, email, include, fields, status } = getUserDto;

      // Retrieve the User repository dynamically
      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // Create a QueryBuilder from the repository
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

      // Filter by status (default to 'active' if not provided)
      if (status?.length) {
        queryBuilder.andWhere('user.status IN (:...statuses)', {
          statuses: status,
        });
      } else {
        queryBuilder.andWhere('user.status = :status', { status: 'active' });
      }

      // Select specific fields (if specified)
      if (fields?.length) {
        const selectedFields = fields.map(field => `user.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure required fields are always included
        ['id', 'name', 'email', 'role'].forEach(requiredField => {
          if (!selectedFields.includes(`user.${requiredField}`)) {
            queryBuilder.addSelect(`user.${requiredField}`);
          }
        });
      } else {
        queryBuilder.select('user');
      }

      // Include relations (if specified)
      // if (include?.length) {
      //   include.forEach(relation => {
      //     queryBuilder.leftJoinAndSelect(`user.${relation}`, relation);
      //   });
      // }

      // Execute the query and retrieve the User
      const user = await queryBuilder.getOne();

      // Check if the user was found
      if (!user) {
        const identifierValue = id || email;
        throw new NotFoundException(
          `User not found with the provided identifier: ${identifierValue}`,
        );
      }

      // Remove password field if not explicitly requested
      if (!fields || !fields.includes(USER_ENTITY_FIELDS_ENUM.PASSWORD)) {
        Reflect.deleteProperty(user, 'password');
      }

      // Return the user
      return user;
    } catch (error) {
      throw error;
    }
  }
}
