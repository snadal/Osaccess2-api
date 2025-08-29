import {
  Injectable,
  ConflictException,
  Scope,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { PutUserDto } from './put-user.dto';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PutUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(putUserDto: PutUserDto): Promise<User> {
    try {
      // INPUT DESTRUCTURE

      const { id, email, ...rest } = putUserDto;

      // INPUT VALIDATION

      if (!id && !email) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id or email. ${this.request.requestId}`,
        );
      }

      // GET USER

      const existingUser = await this.getUserUseCase.execute({
        id,
        email,
      });

      // CONFLICT VALIDATION

      if (email && email !== existingUser.email) {
        try {
          const existingUserEmail = await this.getUserUseCase.execute({
            email,
          });

          if (existingUserEmail && existingUserEmail.id !== existingUser.id) {
            throw new ConflictException(
              `Another user with email "${email}" already exists.`,
            );
          }
        } catch (error) {
          // If it's a NotFoundException, the email is available
          if (error instanceof ConflictException) {
            throw error;
          }
          // Continue if it's a NotFoundException (email available)
        }
      }

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // UPDATE

      const updatedUser = await userRepository.save({
        ...existingUser,
        ...rest,
      });

      // RESPONSE

      return updatedUser;
    } catch (error) {
      throw error;
    }
  }
}
