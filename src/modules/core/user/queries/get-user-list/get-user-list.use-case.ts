import { BadRequestException, Injectable, Scope } from '@nestjs/common';

import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserListDto } from './get-user-list.dto';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class GetUserListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) { }

  async execute(getUserListDto: GetUserListDto): Promise<any> {
    try {
      console.log('Fetching User list with query:', getUserListDto);

      // Destructure DTO fields.
      const {
        role,
        fields,
        avoidNull,
        include,
        //LINO:  usarlo dentro normamente porque se ha extendido.
        page = 1,
        limit = 10,
        sort,
        order,
        createdAtStart,
        createdAtEnd,
      } = getUserListDto;

      // --  NO NUMEROS NEGATIVOS
      if (page < 1 || limit < 1) {
        throw new BadRequestException(
          'La paginación no puede tener valores negativos o cero.',
        );
      }

      // Retrieve the User repository dynamically.
      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // Build the query using TypeORM query builder.
      const queryBuilder = userRepository.createQueryBuilder('User');

      // Filter by isActive (default to 'active' if not provided).

      //---  filtro por role
      if (role) {
        queryBuilder.andWhere('User.role = :role', { role });
      }

      // -- Hemos quitado campos especificos (fields)
        
    if (fields && fields.length > 0) {
      const selectedFields = fields.split(',').map(f => `user.${f}`);
      queryBuilder.select(selectedFields);
  
      if (!selectedFields.includes('user.id')) queryBuilder.addSelect('user.id');
      if (!selectedFields.includes('user.email')) queryBuilder.addSelect('user.email');
    }


        // -- Relaciones
        if (include && include.length > 0) {
          const includeRelations = include.split(',');
        }

        // -- Filtro por fechas
        if (createdAtStart && createdAtEnd) {
          queryBuilder.andWhere(
            'User.createdAt BETWEEN :createdAtStart AND :endDate',
            {
              createdAtStart,
              createdAtEnd,
            },
          );
        }

        // -- Ordenación
        if (sort) {
          queryBuilder.orderBy(
            `User.${sort}`,
            (order?.toUpperCase() as 'ASC' | 'DESC') || 'ASC',
          );
        } else {
          queryBuilder.orderBy(
            'User.createdAt',
            order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC',
          );
        }

        // -- Paginacion
        queryBuilder.skip((page - 1) * limit).take(limit);

        // Ejecutar consulta
        const [userList, total] = await queryBuilder.getManyAndCount();


        // -- Evitar nulos
        if (avoidNull) {
          userList.forEach(user => {
            Object.keys(user).forEach(key => {
              if (user[key] === null) delete user[key];
            });
          });
        }

        // -- Return the data y paginacion
        return {
          data: userList,
          pagination: {
            resource: 'user',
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
