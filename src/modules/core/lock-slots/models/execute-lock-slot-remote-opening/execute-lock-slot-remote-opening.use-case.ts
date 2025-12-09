import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { PutOmnilockLockUnlockUseCase } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';


import { User } from '../../../users/entities/user.entity';
import { ExecuteLockSlotRemoteOpeningDto } from './execute-lock-slot-remote-opening.dto';

/**
 * Use case steps:
 * 1. Obtener el usuario desde request.user (token)
 * 2. Verificar si el usuario tiene omnilockUsername y omnilockPassword
 * 4. Buscar en la tabla method columan type  si el usuario tiene un método de acceso ekey válido para el lockslot
 * 5. Obtener credenciales de omnilock del tenant
 * 6. Loguearse en omnilock con el username y password del usuario
 * 7. Llamar a lock unlock
 */
@Injectable({ scope: Scope.REQUEST })
export class ExecuteLockSlotRemoteOpeningUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
    private readonly putOmnilockLockUnlockUseCase: PutOmnilockLockUnlockUseCase,
  ) { }

  async execute(executeLockSlotRemoteOpeningDto: ExecuteLockSlotRemoteOpeningDto): Promise<any> {

    // INPUT DESTRUCTURING

    const { ID } = executeLockSlotRemoteOpeningDto;


    // INPUT VALIDATION
    if (!ID) {
      throw new BadRequestException('ID (lockId) is required.');
    }

    // Normalizar a string porque Omnilock espera ID como texto
    const IDString = typeof ID === 'number' ? ID.toString() : ID;


    // 1. OBTENER EL USUARIO DESDE REQUEST
    const userFromRequest = (this.request as any).user;

    if (!userFromRequest || !userFromRequest.id) {
      throw new UnauthorizedException('User not found in request.');
    }

    let user: User = null;
    try {
      const userResponse = await this.getUserUseCase.execute({
        id: userFromRequest.id,
        includeSensitiveFields: true, // Necesitamos omnilockPassword
      });
      user = userResponse.data;


    } catch (error) {
      this.logger.error(
        'POST /lock-slots/remote-opening',
        error.message,
        error.stack,
      );
      throw new NotFoundException('User not found.');
    }


    // 2. VERIFICAR SI EL USUARIO TIENE OMNILOCK USERNAME Y PASSWORD
    if (!user.omnilockUsername || !user.omnilockPassword) {
      throw new BadRequestException(
        'El usuario no tiene credenciales de Omnilock configuradas. Se requiere omnilockUsername y omnilockPassword.',
      );
    }

    // 4. Buscar en la tabla method columan type  si el usuario tiene un método de acceso ekey válido para el lockslot


    // 5. OBTENER CREDENCIALES DE OMNILOCK DEL TENANT
    const tenant = (this.request as any).tenant;


    if (!tenant) {
      throw new BadRequestException('Tenant not found in request.');
    }

    const omnilockCredentials =
      await this.getOmnilockCredentialsUseCase.execute({
        doLogin: false,
      });

    if (
      !omnilockCredentials.clientId ||
      !omnilockCredentials.clientSecret

    ) {
      throw new BadRequestException(
        'No se pudieron obtener las credenciales de Omnilock del tenant.',
      );
    }

    // 6. LOGUEARSE EN OMNILOCK CON EL USERNAME Y PASSWORD DEL USUARIO
    const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;
    if (!tenantOmnilockServiceUrl) {
      throw new BadRequestException(
        'Omnilock service URL not found in tenant.',
      );
    }

    let signinResponse: any;
    try {
      signinResponse = await this.getOmnilockSigninTokenUseCase.execute({
        omnilockServiceUrl: tenantOmnilockServiceUrl,
        clientId: omnilockCredentials.clientId,
        clientSecret: omnilockCredentials.clientSecret,
        username: user.omnilockUsername,
        password: user.omnilockPassword,
      });
    } catch (error) {
      this.logger.error(
        'POST /lock-slots/remote-opening',
        `Error al hacer login en Omnilock: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Error al autenticarse en Omnilock: ${error.message}`,
      );
    }

    if (
      !signinResponse?.data?.access_token ||
      signinResponse.data.errcode !== undefined
    ) {
      throw new BadRequestException(
        signinResponse.data?.errmsg ||
        'Error al obtener el token de autenticación de Omnilock.',
      );
    }

    const guestAccessToken = signinResponse.data.access_token;

    // 7. LLAMAR A LOCK UNLOCK
    try {
      const unlockResponse = await this.putOmnilockLockUnlockUseCase.execute({
        ID: IDString,
        clientId: omnilockCredentials.clientId,
        token: guestAccessToken,  // NO ES EL TOKEN DEL MASTER< SINO del user que hace el request.
      });

      if (unlockResponse?.data?.errcode && unlockResponse.data.errcode !== 0) {
        throw new BadRequestException(
          unlockResponse.data.errmsg || 'Error al desbloquear la cerradura.',
        );
      }



      return {
        data: {
          errcode: 0,
          errmsg: 'La cerradura se ha abierto exitosamente.',
          description: 'La cerradura se ha abierto exitosamente.',
        },
      };
    } catch (error) {
      this.logger.error(
        'POST /lock-slots/remote-opening',
        `Error al desbloquear la cerradura: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Error al desbloquear la cerradura: ${error.message}`,
      );
    }
  }
}