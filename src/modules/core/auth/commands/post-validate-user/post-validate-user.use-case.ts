import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PostLoginDto } from '../post-login/post-login.dto';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { USER_ENTITY_FIELDS_ENUM } from 'src/lib/constants/enum.constant';

@Injectable()
export class PostValidateUserUseCase {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  async execute(postLoginDto: PostLoginDto): Promise<any> {
    //console.log('PostValidateUserUseCase with postLoginDto: ', postLoginDto);

    // Fetch user by email with the password field for validation.
    const user = await this.getUserUseCase.execute({
      email: postLoginDto.email,
      fields: [
        USER_ENTITY_FIELDS_ENUM.EMAIL,
        USER_ENTITY_FIELDS_ENUM.PASSWORD,
        USER_ENTITY_FIELDS_ENUM.NAME,
        USER_ENTITY_FIELDS_ENUM.ROLE,
      ], // Must include the password field.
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
      throw new UnauthorizedException('Incorrect password.');
    }

    // Exclude password from the returned user object.
    const { password, ...result } = user;
    return result;
  }
}
