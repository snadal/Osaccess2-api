import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { CreateMethodUseCase } from 'src/modules/core/methods/use-cases/create-method/create-method.use-case';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostHotelManagementReservationMethodDto } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-reservation-method/post-hotel-management-reservation-method.dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class PostHotelManagementReservationMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly createMethodUseCase: CreateMethodUseCase,
  ) {}

  async execute(
    postHotelManagementReservationMethodDto: PostHotelManagementReservationMethodDto,
  ): Promise<any> {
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
      const response = await this.createMethodUseCase.execute({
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
  }
}
