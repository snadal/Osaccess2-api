import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PostHotelManagementCheckInDto } from './post-hotel-management-check-in.dto';
import { PostUserUseCase } from 'src/modules/core/user/commands/post-user/post-user.use-case';
import { User } from 'src/modules/core/user/entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class PostHotelManagementCheckInUseCase {
  constructor(private readonly postUserUseCase: PostUserUseCase) {}

  async execute(
    postHotelManagementCheckInDto: PostHotelManagementCheckInDto,
  ): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('PostHotelManagementCheckInUseCase with postHotelManagementCheckInDto:', postHotelManagementCheckInDto);

      // Descructure DTO fields.

      const { methodType, startAt, endAt, spaceIds, subSpaceIds } =
        postHotelManagementCheckInDto;

      // LOGIC.

      // 1. Create a new user type guest.
      let guestUser: User = null;
      //guestUser = await this.postUserUseCase.execute({});
    } catch (error) {
      throw error;
    }
  }
}
