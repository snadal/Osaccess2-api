import {
  BadRequestException,
  ConflictException,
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

@Injectable({ scope: Scope.REQUEST })
export class PostUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postUserDto: PostUserDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { role, email, password, ...rest } = postUserDto;

      // INPUT VALIDATION

      // If Guest, dont need email and password.
      if ((!email || !password) && role != USER_ENTITY_ROLE_ENUM.GUEST) {
        throw new BadRequestException(
          `Missing required fields. Please provide email and password. ${this.request.requestId}`,
        );
      }

      // CONFLICT VALIDATION

      try {
        const user = await this.getUserUseCase.execute({ email });

        // If exist, return user.
        return user;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      // ENCRYPTION

      const hashedPassword = await bcrypt.hash(password, 10);

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      // CREATE MODEL

      const createdUserModel = userRepository.create({
        ...rest,
        role,
        email,
        password: hashedPassword,
      });

      // SAVE MODEL

      const savedUser = await userRepository.save(createdUserModel);

      // RESPONSE

      delete savedUser.password;

      return savedUser;
    } catch (error) {
      throw error;
    }
  }
}
