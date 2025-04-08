import { Injectable, Scope } from '@nestjs/common';

import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserListDto } from './get-user-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetUserListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getUserListDto: GetUserListDto): Promise<any> {
    try {
      console.log('Fetching User list with query:', getUserListDto);

      // Descructure DTO fields.
      const {
        status,
        role,
        fields,
        include,
        // usarlo dentro normamente porque se ha extendido.
        page,
        limit,
        sort,
        order,
        startDate,
        endDate,
      } = getUserListDto;



      // Retrieve the User repository dynamically.
      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // Build the query using TypeORM query builder.
      const queryBuilder = userRepository.createQueryBuilder('User');

      // Filter by status (default to 'active' if not provided).
      if (status && status.length > 0) {
        const statuses = status.split(',');
        if (statuses.includes('all')) {
          queryBuilder.andWhere('User.status IN (:...statuses)', {
            statuses: ['active', 'inactive'],
          });
        }
        if (statuses.includes('active')) {
          queryBuilder.andWhere('User.status = :status', {
            status: 'active',
          });
        }
        if (statuses.includes('inactive')) {
          queryBuilder.andWhere('User.status = :status', {
            status: 'inactive',
          });
        }
      } else {
        queryBuilder.andWhere('User.status = :status', {
          status: 'active',
        });
      }

      // Filter by User role.
      if (role) {
        queryBuilder.andWhere('User.role = :role', { role });
      }

      // Select specific fields (if specified).
      if (fields && fields.length > 0) {
        const selectedFields = fields.split(',').map(field => `User.${field}`);
        queryBuilder.select(selectedFields);

        // Ensure id and others are always included.
        if (!selectedFields.includes('User.id')) {
          queryBuilder.addSelect('User.id');
        }
        if (!selectedFields.includes('User.role')) {
          queryBuilder.addSelect('User.role');
        }
        if (!selectedFields.includes('User.email')) {
          queryBuilder.addSelect('User.email');
        }
        if (!selectedFields.includes('User.name')) {
          queryBuilder.addSelect('User.name');
        }
      } else {
        // Select all fields by default.
        queryBuilder.select('User');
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

      // Pagination (if provided).
      if (limit) {
        const pageToUse = page ?? 1;
        const limitToUse = limit ?? 10;

        queryBuilder.skip((pageToUse - 1) * limitToUse);
        queryBuilder.take(limitToUse);
      }

      // Sorting (if provided).
      if (sort) {
        queryBuilder.orderBy(
          `User.${sort}`,
          order ? (order.toUpperCase() as 'ASC' | 'DESC') : 'ASC', // Default to 'ASC' if no order is provided.
        );
      } else if (order && order.toUpperCase() === 'DESC') {
        // If there is an order but no sort, order by createdAt DESC by default.
        queryBuilder.orderBy('User.createdAt', 'DESC');
      } else {
        // Default sorting: createdAt ASC.
        queryBuilder.orderBy('User.createdAt', 'ASC');
      }

      // Date range filter (if provided).
      if (startDate && endDate) {
        queryBuilder.andWhere(
          'User.createdAt BETWEEN :startDate AND :endDate',
          {
            startDate,
            endDate,
          },
        );
      }

      // Execute the query and retrieve the userList.
      const userList: User[] = await queryBuilder.getMany();

      // If the 'password' field is not requested in 'fields', remove it.
      if (!fields || (fields && !fields.includes('password'))) {
        userList.forEach(User => {
          delete User.password;
        });
      }

      // Avoid null fields (if specified).
      if (getUserListDto.avoidNull) {
        userList.forEach(User => {
          Object.keys(User).forEach(key => {
            if (User[key] === null) {
              delete User[key];
            }
          });
        });
      }

      // Return the userList.
      return userList;
    } catch (error) {
      throw error;
    }
  }
}
