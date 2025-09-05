import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';
import { PutUserDto } from './put-user.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(putUserDto: PutUserDto): Promise<User> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putUserDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id ${this.request.requestId}`,
        );
      }

      // GET EXISTING USER

      let existingUser: User;
      try {
        existingUser = await this.getUserUseCase.execute({ id });
      } catch (error) {
        this.logger.warn('PUT /users', error.message);
        throw new NotFoundException(
          `User with ID ${id} not found. ${this.request.requestId} `,
        );
      }

      // EMAIL CONFLICT VALIDATION

      if (updateData.email && updateData.email !== existingUser.email) {
        const userRepository: Repository<User> =
          await this.repositoryService.getRepository(User);

        const userWithSameEmail = await userRepository.findOne({
          where: { email: updateData.email },
        });

        if (userWithSameEmail && userWithSameEmail.id !== existingUser.id) {
          throw new ConflictException(
            `User with email "${updateData.email}" already exists. ${this.request.requestId}`,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(
          `No data was provided for updating. ${this.request.requestId}`,
        );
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

      return updatedUser;
    } catch (error) {
      throw error;
    }
  }
}
