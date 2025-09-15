import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { User } from '../../entities/user.entity';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';
import { PutUserDto } from './put-user.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Repository } from 'typeorm';

@Injectable()
export class PutUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putUserDto: PutUserDto): Promise<{ data: User }> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putUserDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING USER

      let existingUser: User;
      try {
        const response = await this.getUserUseCase.execute({ id });
        existingUser = response.data;
      } catch (error) {
        this.logger.warn('PUT /users', error.message);
        throw new NotFoundException(`User with ID ${id} not found. `);
      }

      // EMAIL CONFLICT VALIDATION

      if (updateData.email && updateData.email !== existingUser.email) {
        try {
          await this.getUserUseCase.execute({ email: updateData.email });
          throw new ConflictException(
            `User with email "${updateData.email}" already exists.`,
          );
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            throw new ConflictException(
              `User with email "${updateData.email}" already exists.`,
            );
          }
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // UPDATE

      const updatedUser = await userRepository.save({
        ...existingUser,
        ...updateData,
      } as User);

      // RESPONSE

      return { data: updatedUser };
    } catch (error) {
      throw error;
    }
  }
}
