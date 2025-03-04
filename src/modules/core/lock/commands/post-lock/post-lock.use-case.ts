import {
  Injectable,
  ConflictException,
  Scope,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { PostLockDto } from './post-lock.dto';
import { Lock } from '../../entities/lock.entity';
import { GetLockUseCase } from '../../queries/get-lock/get-lock.use-case';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slot/queries/get-lock-slot/get-lock-slot.use-case';
import { GetBlockUseCase } from 'src/modules/core/block/queries/get-block/get-block.use-case';
import { Block } from 'src/modules/core/block/entities/block.entity';

@Injectable({ scope: Scope.REQUEST })
export class PostLockUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getBlockUseCase: GetBlockUseCase,
  ) {}

  async execute(postLockDto: PostLockDto): Promise<any> {
    try {
      //console.log('PostLockUseCase with postLockDto:', postLockDto);

      // Descructure DTO fields.
      const {
        externalId,
        type,
        alias,
        buildNo,
        floorNo,
        data,
        lockSlotId,
        ...rest
      } = postLockDto;

      // Validate the required fields.
      if (
        !externalId ||
        !type ||
        !alias ||
        !buildNo ||
        !floorNo ||
        !data ||
        !lockSlotId
      ) {
        throw new NotFoundException(
          'Missing required fields. Please provide all required fields.',
        );
      }

      // Check if the requested Lock conflicts with existing Locks.
      let existingLock: Lock | null = null;

      // Check if a Lock with the same externalId already exists.
      try {
        existingLock = await this.getLockUseCase.execute({
          externalId: externalId,
        });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (existingLock) {
        throw new ConflictException(
          `Lock with externalId ${externalId} already exists.`,
        );
      }

      // Get LockSlot if exists.
      let lockSlot: LockSlot = null;

      try {
        lockSlot = await this.getLockSlotUseCase.execute({
          id: lockSlotId,
          include: 'lock', // Must include the lock to check if it is already assigned.
        });
      } catch (error) {
        throw new NotFoundException(`LockSlot with id ${lockSlot} not found.`);
      }

      if (!lockSlot) {
        throw new NotFoundException('LockSlot are required to create a Lock.');
      }

      console.log('lockSlot:', lockSlot);

      // Check if the LockSlot is already assigned to a Lock.
      if (lockSlot.lock) {
        throw new ConflictException(
          `LockSlot with id ${lockSlotId} is already assigned to another Lock.`,
        );
      }

      // Check if the LockSlot is active.
      if (lockSlot.status !== 'active') {
        throw new ConflictException(
          `LockSlot with id ${lockSlotId} is not active.`,
        );
      }

      // Check if the building and floor exist.
      let building: Block = null;
      let floor: Block = null;

      try {
        building = await this.getBlockUseCase.execute({
          id: buildNo,
        });
      } catch (error) {
        throw new NotFoundException(`Building with id ${buildNo} not found.`);
      }

      try {
        floor = await this.getBlockUseCase.execute({
          id: floorNo,
        });
      } catch (error) {
        throw new NotFoundException(`Floor with id ${floorNo} not found.`);
      }

      // Check if the building and floor are active.
      if (building.status !== 'active') {
        throw new ConflictException(
          `Building with id ${buildNo} is not active.`,
        );
      }

      if (floor.status !== 'active') {
        throw new ConflictException(`Floor with id ${floorNo} is not active.`);
      }

      // Decode the data field.
      let decodedData: any = null;

      // Decoding function.

      // Decode the featureValue and specialValue.
      let featureValue: any = null;
      let specialValue: any = null;

      // Decoding function.

      // Retrieve the Lock repository dynamically.
      const LockRepository: Repository<Lock> =
        await this.tenantRepositoryService.getRepository(Lock);

      // Create the new Lock.
      const createdLock = LockRepository.create(postLockDto);

      // Set decoded data.
      /*       createdLock.name = decodedData.lockName;
      createdLock.macAddress = decodedData.lockMac;
      createdLock.featureValue = decodedData.featureValue;
      createdLock.specialValue = decodedData.specialValue;
      createdLock.autoLockTime = decodedData.autoLockTime;
      createdLock.firmwareRevision = decodedData.firmwareRevision;
      createdLock.bHasCardReader = featureValue.bHasCardReader;
      createdLock.bHasKeyboard = featureValue.bHasKeyboard;
      createdLock.bHasSound = featureValue.bHasSound;
      createdLock.timezoneOffset = decodedData.timezoneOffset; */

      // Set the LockSlot.
      createdLock.lockSlot = lockSlot;

      // Save the Lock.
      const savedLock = await LockRepository.save(createdLock);

      // Return the saved Lock.
      return savedLock;
    } catch (error) {
      throw error;
    }
  }
}
