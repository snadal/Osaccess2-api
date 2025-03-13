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
      //console.log('PostUserUseCase with postUserDto:', postUserDto);

      // Descructure DTO fields.
      const { role, email, password, ...rest } = postUserDto;

      // Validate the required fields.  // If Guest, dont need email and password.
      if ((!email || !password) && role != USER_ENTITY_ROLE_ENUM.GUEST) {
        throw new BadRequestException(
          'Missing required fields. Please provide email and password.',
        );
      }

      // Check if the requested User conflicts with existing users.
      let existingUser: User | null = null;

      // Check if the email is already registered.
      try {
        existingUser = await this.getUserUseCase.execute({ email });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (existingUser) {
        throw new ConflictException(`User with email ${email} already exists.`);
      }

      // Hash the User's password.
      const hashedPassword = await bcrypt.hash(password, 10);

      // Retrieve the User repository dynamically.
      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      // Create and save the new User.
      const createdUser = userRepository.create({
        ...rest,
        email,
        password: hashedPassword,
      });
      const savedUser = await userRepository.save(createdUser);

      // Remove the password from the response.
      delete savedUser.password;

      // Return the saved User.
      return savedUser;
    } catch (error) {
      throw error;
    }
  }
}
