import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { PostUserDto } from './post-user.dto';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import * as bcrypt from 'bcrypt';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(postUserDto: PostUserDto): Promise<{ data: User }> {
    try {
      // INPUT DESTRUCTURE

      const { role, email, password, ...rest } = postUserDto;

      // INPUT VALIDATION

      // If Guest, dont need email and password.
      if ((!email || !password) && role != USER_ENTITY_ROLE_ENUM.GUEST) {
        throw new BadRequestException(
          `Missing required fields. Please provide email and password to register for non-guest users.`,
        );
      }

      // CONFLICT VALIDATION
      // Solo validar conflicto si no es un usuario GUEST (los GUEST no tienen email único)
      if (role !== USER_ENTITY_ROLE_ENUM.GUEST) {
        try {
          const response = await this.getUserUseCase.execute({ email });
          const user = response.data;

          // If exist, return user.
          return { data: user };
        } catch (error) {
          if (!(error instanceof NotFoundException)) {
            throw error;
          }
        }
      }

      // ENCRYPTION
      // Solo encriptar contraseña si no es un usuario GUEST
      let hashedPassword = null;
      if (role !== USER_ENTITY_ROLE_ENUM.GUEST) {
        hashedPassword = await bcrypt.hash(password, 10);
      }

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // CREATE MODEL

      const createdUserModel = userRepository.create({
        ...rest,
        role,
        email: role === USER_ENTITY_ROLE_ENUM.GUEST ? null : email,
        password: hashedPassword,
      });

      // SAVE MODEL

      const savedUser = await userRepository.save(createdUserModel);

      // RESPONSE

      delete savedUser.password;

      return { data: savedUser };
    } catch (error) {
      throw error;
    }
  }
}
