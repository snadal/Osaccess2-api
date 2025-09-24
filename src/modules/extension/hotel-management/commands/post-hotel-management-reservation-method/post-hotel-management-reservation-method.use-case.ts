import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { PostHotelManagementReservationMethodDto } from './post-hotel-management-reservation-method.dto';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permission/queries/get-permission/get-permission.use-case';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { PostMethodUseCase } from 'src/modules/core/method/commands/post-method/post-method.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostHotelManagementReservationMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly postMethodUseCase: PostMethodUseCase,
  ) {}

  async execute(
    postHotelManagementReservationMethodDto: PostHotelManagementReservationMethodDto,
  ): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        userCreatorId,
        reservationId,
        type,
        email,
        phoneNumber,
        invalidatePreviousMethods = false,
      } = postHotelManagementReservationMethodDto;

      // INPUT VALIDATION

      if (!userCreatorId) {
        throw new BadRequestException(
          `Missing required fields. Please provide userCreatorId. `,
        );
      }

      if (!reservationId) {
        throw new BadRequestException(
          `Missing required fields. Please provide reservationId. `,
        );
      }

      if (!type) {
        throw new BadRequestException(
          `Missing required fields. Please provide type. `,
        );
      }

      if (!email && !phoneNumber) {
        throw new BadRequestException(
          `Missing required fields. Please provide email or phone number. `,
        );
      }

      // RELATIONS VALIDATION

      let userCreator: User = null;

      try {
        const response = await this.getUserUseCase.execute({
          id: userCreatorId,
        });
        userCreator = response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn(
            'POST /hotel-management/reservation-method',
            error.message,
          );
        }
      }

      if (!userCreator) {
        throw new UnprocessableEntityException(`User Creator not found. `);
      }

      // GET RESERVATION

      let reservation: Permission = null;

      try {
        const response = await this.getPermissionUseCase.execute({
          id: reservationId,
        });
        reservation = response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn(
            'POST /hotel-management/reservation-method',
            error.message,
          );
        }
      }

      if (!reservation) {
        throw new UnprocessableEntityException(`Reservation not found. `);
      }

      // POST METHOD

      let method: Method = null;

      try {
        const response = await this.postMethodUseCase.execute({
          userCreatorId: userCreatorId,
          permissionId: reservationId,
          type: type,
          email: email,
          phoneNumber: phoneNumber,
          invalidatePreviousMethods: invalidatePreviousMethods,
        });
        method = response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.warn(
            'POST /hotel-management/reservation-method',
            error.message,
          );
        }
      }

      // RETURN DATA

      return {
        message: `Reservation method has been successfully created. `,
        reservation,
        method,
      };
    } catch (error) {
      throw error;
    }
  }
}
