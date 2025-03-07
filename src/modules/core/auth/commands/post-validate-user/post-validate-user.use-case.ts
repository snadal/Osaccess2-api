import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PostLoginDto } from '../post-login/post-login.dto';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';

@Injectable()
export class PostValidateUserUseCase {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    //console.log('PostValidateUserUseCase with postLoginDto: ', postLoginDto);

    // Fetch user by email with the password field for validation.
    const user = await this.getUserUseCase.execute({
      email: postLoginDto.email,
      fields: ['password', 'name', 'email', 'role'], // Must include the password field.
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    // Verify the password.
    const isPasswordValid = await bcrypt.compare(
      postLoginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Incorrect password.');
    }

    // Exclude password from the returned user object.
    const { password, ...result } = user;
    return result;
  }
}
