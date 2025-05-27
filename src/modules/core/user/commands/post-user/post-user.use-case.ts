import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { PostUserDto } from './post-user.dto';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import * as bcrypt from 'bcrypt';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class PostUserUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(postUserDto: PostUserDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { role, email, password, ...rest } = postUserDto;

      // INPUT VALIDATION

      // If Guest, dont need email and password.
      if ((!email || !password) && role != USER_ENTITY_ROLE_ENUM.GUEST) {
        throw new BadRequestException(
          'Missing required fields. Please provide email and password.',
        );
      }

      // CONFLICT VALIDATION

      try {
        await this.getUserUseCase.execute({ email });
        throw new ConflictException(`User with email ${email} already exists.`);
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      // ENCRYPTION

      const hashedPassword = await bcrypt.hash(password, 10);

      // REPOSITORY

      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // CREATE MODEL

      const createdUserModel = userRepository.create({
        ...rest,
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
