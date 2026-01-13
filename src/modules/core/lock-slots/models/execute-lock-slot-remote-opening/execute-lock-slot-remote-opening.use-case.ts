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
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PutOmnilockLockUnlockUseCase } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { User } from '../../../users/entities/user.entity';
import { ExecuteLockSlotRemoteOpeningDto } from './execute-lock-slot-remote-opening.dto';
import { ListLockSlotsUseCase } from '../../use-cases/list-lock-slots/list-lock-slots.use-case';
import { GetLockSlotUseCase } from '../../use-cases/get-lock-slot/get-lock-slot.use-case';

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
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
  ) { }

  async execute(
    executeLockSlotRemoteOpeningDto: ExecuteLockSlotRemoteOpeningDto,
  ): Promise<any> {
    // INPUT DESTRUCTURING

    const { id } = executeLockSlotRemoteOpeningDto;
    // const { id, omnilockUsername, omnilockPassword } = executeLockSlotRemoteOpeningDto;


    // OBTENER EL TENANT 
    const tenant = (this.request as any).tenant;

    if (!tenant) {
      throw new BadRequestException('Tenant not found in request.');
    }

    // INPUT VALIDATION
    if (!id) {
      throw new BadRequestException('ID (lockSlot id) is required.');
    }


    // Obtener el lockSlot con la relación lock incluida

    const lockSlotResponse = await this.getLockSlotUseCase.execute({
      id: id,
      includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
    });


    const lockSlot = lockSlotResponse.data;

    // Validar que el lockSlot tiene un lock asociado
    if (!lockSlot.lock) {
      console.log('ERROR: LockSlot no tiene lock asociado');
      throw new BadRequestException(
        `LockSlot with id ${id} does not have an associated lock.`,
      );
    }

    // Obtener el externalId del lock (este es el lockId de Omnilock)
    const lockId = lockSlot.lock.externalId;

    if (!lockId) {
      console.log('ERROR: Lock no tiene externalId');
      throw new BadRequestException(
        `Lock associated with LockSlot ${id} does not have an externalId.`,
      );
    }

    // Normalizar a string porque Omnilock espera ID como texto
    const lockIdString = String(lockId);

    // 1) Resolver credenciales:  
    let userOwnerUsername: string;
    let userOwnerPassword: string;

    // 1. OBTENER EL USUARIO DESDE REQUEST
    const userOwnerRequest = (this.request as any).user;

    if (!userOwnerRequest?.id) {
      throw new UnauthorizedException('User not found in request.');
    }

    let userOwner: User = null;
    try {
      const userOwnerResponse = await this.getUserUseCase.execute({
        id: userOwnerRequest.id,
        includeSensitiveFields: true, // Necesitamos omnilockPassword
      });
      userOwner = userOwnerResponse.data;

      console.log('Owner user ', userOwner)
    } catch (error) {
      console.log('ERROR al obtener usuario:', error.message);
      this.logger.error(
        'POST /lock-slots/remote-opening',
        error.message,
        error.stack,
      );
      throw new NotFoundException('User not found.');
    }
    // 2 VERIFICAR QUE EL USUARIO TENGA OMNILOCK
    if (!userOwner.omnilockUsername || !userOwner.omnilockPassword) {
      throw new BadRequestException(
        'El usuario no tiene credenciales de Omnilock configuradas. Se requiere omnilockUsername y omnilockPassword.',
      );
    }

    userOwnerUsername = userOwner.omnilockUsername;
    userOwnerPassword = userOwner.omnilockPassword;

    // 5. OBTENER CREDENCIALES DE OMNILOCK DEL TENANT

    const omnilockCredentials =
      await this.getOmnilockCredentialsUseCase.execute({
        doLogin: true, // True solo trae : te username trae las crenciaeles | False Trae : username password y access Token
      });

    console.log("console omnilock credenciales ver ", omnilockCredentials)

    if (!omnilockCredentials.clientId || !omnilockCredentials.clientSecret) {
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
        username: userOwnerUsername,
        password: userOwnerPassword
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

    const ownerAccessToken = omnilockCredentials.access_token;

    // 7. LLAMAR A LOCK UNLOCK

    try {
      const unlockResponse = await this.putOmnilockLockUnlockUseCase.execute({
        ID: lockIdString,
        clientId: omnilockCredentials.clientId,
        token: ownerAccessToken, // NO ES EL TOKEN DEL MASTER< SINO del user que hace el request.
      });

      if (unlockResponse?.data?.errcode && unlockResponse.data.errcode !== 0) {
        throw new BadRequestException(
          unlockResponse.data.errmsg || 'Error al desbloquear la cerradura.',
        );
      }
      return (unlockResponse.data);

    } catch (error) {
      console.log('ERROR al desbloquear la cerradura:', error.message);
      console.log('Stack trace:', error.stack);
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

        // ================================================================================================================

      /*
      Obtener credenciales 
      
      - doLogin: true or false 
      True : trae username  y password de master o  admin | 
      False : Trae username password y access Token 
      */

      /**/
      // ===========================================================================================================

}
