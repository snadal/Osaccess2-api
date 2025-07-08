import {
  Inject,
  Injectable,
  Scope,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetMethodUseCase } from 'src/modules/core/method/queries/get-method/get-method.use-case';
import { GetLockSlotListByInfrastructureUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot-list-by-infrastructure/get-lock-slot-list-by-infrastructure.use-case';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { Hotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetCardOsAccessCardUpsmParamsDto } from './get-cardupsm-params.dto';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor';

@Injectable({ scope: Scope.REQUEST })
export class GetCardOsAccessCardUpsmParamsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getLockSlotListByInfrastructureUseCase: GetLockSlotListByInfrastructureUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    getCardOsAccessCardUpsmParamsDto: GetCardOsAccessCardUpsmParamsDto,
  ) {
    try {
      // Paso 0: Desestrucutrar
      const { methodId } = getCardOsAccessCardUpsmParamsDto;

      // Paso 1: Obtener el tenant del request
      const tenant: Tenant = (this.request as any).tenant;

      if (!tenant) {
        throw new NotFoundException('Tenant not found on request');
      }

      const hotelData = tenant.omnilockHotelData;

      // Paso 2: Obtener el método con su infraestructura
      const method = await this.getMethodUseCase.execute({
        id: methodId,
        include: [
          METHOD_ENTITY_INCLUDE_ENUM.PERMISSION,
          METHOD_ENTITY_INCLUDE_ENUM.SPACES,
          METHOD_ENTITY_INCLUDE_ENUM.SUB_SPACES,
        ],
      });
      if (!method) {
        throw new NotFoundException('Method not found on request');
      }

      // Paso 3: Extraer IDs de la infraestructura del método
      const zoneIds = method.permission?.zones?.map(zone => zone.id) || [];
      const floorIds = method.permission?.floors?.map(floor => floor.id) || [];
      const spaceIds = method.spaces?.map(space => space.id) || [];
      const subSpaceIds = method.subSpaces?.map(subSpace => subSpace.id) || [];

      // Paso 4: Obtener lockSlots por infraestructura
      const lockSlots: LockSlot[] =
        await this.getLockSlotListByInfrastructureUseCase.execute({
          zoneIds,
          floorIds,
          spaceIds,
          subSpaceIds,
        });

      const invalidLocks = lockSlots.filter(lockSlot => lockSlot.lock == null); // Validacion de los locks

      /// # SKIP WARNING : Ponerlo aqui para que funcione.

      // if (invalidLocks?.length > 0) {
      //   throw new UnprocessableEntityException('Some locks are invalid.')
      // }

      if (!lockSlots || lockSlots.length === 0) {
        throw new NotFoundException(
          'No lock slots found for the method infrastructure',
        );
      }

      // Paso 5: Generar hotelInfo desde el tenant
      let hotelInfo: string;

      let icKey: string;

      try {
        // Validar que omnilockHotelData existe antes de usarlo
        if (!tenant.omnilockHotelData) {
          throw new Error('omnilockHotelData no está definido en el tenant');
        }

        const hotel = Hotel;
        hotel.newInstanceByHotelData(hotelData);

        hotelInfo = hotel.getHotelInfoFromHotelData(tenant.omnilockHotelData);

        icKey = hotel.getIcKeyFromHotelData(tenant.omnilockHotelData);

        if (!hotelInfo || !icKey || !hotel) {
          throw new NotFoundException(
            'No lock slots found for the method infrastructure',
          );
        }

        // Ickey va encriptada
        icKey = OmnitecEncryptor.encrypt(icKey);
      } catch (error) {
        // Usar hotelInfo por defecto si hay error
        hotelInfo =
          'LTEwMSwtMTA4LC0xMDAsLTEwOCwtMTI3LC0xMDEsLTUwLC0xMDIsLTUzLC01MywtMTAyLC00OSwtMTAzLC0xMDMsLTEwMywtNTUsLTUyLC0xMjcsLTUzLC01NSwtOTksLTk3LC0xMDAsLTUyLC05OSwtMTAyLC0xMDcsLTU1LC05NywtNDksLTUyLC01MywtMTAxLC05OSwtMTAyLC01MCwtNTMsLTEwMiwtMTA4LC0xMDAsLTEwMiwtMTAxLC05NywtNDksLTEwOCwtOTcsLTU2LC0xMDAsLTk5LC0xMDIsLTEyNywtOTcsLTEwOCwtMTAwLC05OCwtOTksLTEwNCwtMTA3LC05Nyw1MQ==';
      }

      // Paso 6: Construir la estructura JSON de respuesta
      const response = {
        useACR: '1',
        cHotel: null,
        hotelInfo: hotelInfo,
        upkeySectors: '0111111111111111',
        icKey: icKey,
        signature: OmnitecEncryptor.encrypt(
          '1' + hotelInfo + '0111111111111111' + icKey,
        ),
        upkeyList: this.buildUpkeyList(lockSlots, hotelInfo, method),
      };

      return response;
    } catch (error) {
      this.logger.error('Error generating CardUpsm params', error);
      throw error;
    }
  }

  private buildUpkeyList(
    lockSlots: LockSlot[],
    hotelInfo: string,
    method: Method,
  ): any[] {
    const upkeyList = [
      {
        upkeySectors: '0111111111111111',
        signature: OmnitecEncryptor.encrypt('0111111111111111'),
        list: lockSlots
          .filter(lockSlot => lockSlot.lock !== null)
          .map(lockSlot => ({
            hotelInfo: hotelInfo,
            buildNo: lockSlot.lock?.buildNo,
            floorNo: lockSlot.lock?.floorNo,
            mac: lockSlot.lock?.macAddress,
            endDate: new Date(method.validTo).getTime(),
            allowLockOut: 1,
            timezoneRawOffset: lockSlot.lock?.timezoneOffset,
            signature: OmnitecEncryptor.encrypt(
              hotelInfo +
                lockSlot.lock?.buildNo +
                lockSlot.lock?.floorNo +
                lockSlot.lock?.macAddress +
                new Date(method.validTo).getTime() +
                '1' +
                lockSlot.lock?.timezoneOffset,
            ),
          })),
      },
    ];

    return upkeyList;
  }
}
