import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserDto } from 'src/modules/core/users/use-cases/get-user/get-user.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ValidationUtils } from 'src/shared/validation/utils';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(getUserDto: GetUserDto): Promise<{ data: User }> {
    // INPUT DESTRUCTURING

    const {
      id,
      email,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
    } = getUserDto;

    // INPUT VALIDATION

    // At least one of id or email must be provided
    if (!id && !email) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or email.',
      );
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // BUILD QUERY

    const queryBuilder = userRepository.createQueryBuilder('user');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('user.id = :id', { id });
    } else if (email) {
      queryBuilder.where('user.email = :email', { email });
    }

    // INCLUDE DELETED RECORDS

    if (includeDeleted !== true) {
      queryBuilder.andWhere('user.isActive = :isActive', {
        isActive: true, // Only include active records by default
      });
    }

    // FIELD SELECTION

    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `user.${field}`);
      queryBuilder.select(selectedFields);

      if (!selectedFields.includes('user.id')) {
        queryBuilder.addSelect('user.id');
      }
    } else {
      queryBuilder.select('user');
    }

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['password']; // Define per entity
      const validSensitiveFields =
        ValidationUtils.validateEntitySensitiveFields(
          userRepository,
          sensitiveFields,
          'User',
        );
      if (validSensitiveFields.length > 0) {
        queryBuilder.addSelect(
          validSensitiveFields.map(field => `user.${field}`),
        );
      }
    }

    // INCLUDE RELATIONS

    if (includeRelations?.length > 0) {
      const validIncludeRelations = ValidationUtils.validateEntityRelations(
        userRepository,
        includeRelations,
        'User',
      );
      for (const relation of validIncludeRelations) {
        queryBuilder.leftJoinAndSelect(`user.${relation}`, relation);
      }
    }

    // EXECUTE QUERY

    const user = await RepositoryUtils.get<User>({
      queryBuilder,
      entityName: 'User',
      logger: this.logger,
    });

    if (!user) {
      const identifier = id ? `ID ${id}` : `email ${email}`;
      throw new NotFoundException(`User with ${identifier} not found.`);
    }

    // RESPONSE

    return { data: user };
  }
}
