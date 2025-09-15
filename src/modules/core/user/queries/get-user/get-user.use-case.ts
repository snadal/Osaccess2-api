import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';
import { USER_ENTITY_FIELDS_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getUserDto: GetUserDto): Promise<{ data: User }> {
    try {
      // INPUT DESTRUCTURE

      const { id, email, isActive = true, fields, include } = getUserDto;

      // INPUT VALIDATION

      if (!id && !email) {
        throw new BadRequestException(
          `No identifier was provided. Please provide either id or email.`,
        );
      }

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // QUERY BUILDER

      const queryBuilder = userRepository.createQueryBuilder('User');

      // FILTERS

      if (id) {
        queryBuilder.where('User.id = :id', { id });
      }
      if (email) {
        queryBuilder.where('User.email = :email', { email });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('User.isActive = :isActive', { isActive });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `User.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('User.id')) {
          queryBuilder.addSelect('User.id');
        }
      } else {
        queryBuilder.select('User');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`User.${relation}`, relation);
        }
      }

      // QUERY EXECUTION

      const user = await queryBuilder.getOne();

      if (!user) {
        throw new NotFoundException(
          `User not found. Please provide a valid identifier.`,
        );
      }

      // RESPONSE

      if (!fields || !fields.includes(USER_ENTITY_FIELDS_ENUM.PASSWORD)) {
        Reflect.deleteProperty(user, 'password');
      }

      return {
        data: user,
      };
    } catch (error) {
      throw error;
    }
  }
}
