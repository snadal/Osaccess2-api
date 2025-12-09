// import { Inject, Injectable, Scope } from '@nestjs/common';
// import { REQUEST } from '@nestjs/core';
// import { Request } from 'express';
// import { RepositoryService } from 'src/modules/repository/repository.service';
// import { RepositoryUtils } from 'src/shared/common/utils';
// import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
// import { Repository } from 'typeorm';

// import { Key } from 'src/modules/core/keys/entities/key.entity';
// import { CreateEKeyDto } from './create-ekey.dto';

// /**
//  * Use case for creating E-Keys in the database.
//  * Creates a Key entity for each lockSlot associated with the method.
//  */
// @Injectable({ scope: Scope.REQUEST })
// export class CreateEKeyUseCase {
//   constructor(
//     @Inject(REQUEST) private readonly request: Request,
//     private readonly repositoryService: RepositoryService,
//     private readonly logger: ConsoleLoggerService,
//   ) {}

//   async execute(createEKeyDto: CreateEKeyDto): Promise<string | null> {
//     const { method, lockSlotsWithLock } = createEKeyDto;

//     try {
//       // For E-Keys, create a Key in the database for each lockSlot
//       // The logic for sending to Omnilock is handled in create-ekey.use-case.ts
//       const keyRepository: Repository<Key> =
//         await this.repositoryService.getRepository(Key);

//       const ekeyResults: Array<{
//         lockSlotId: number;
//         keyId?: number;
//         externalId?: string;
//       }> = [];

//       for (const lockSlot of lockSlotsWithLock) {
//         try {
//           // Create Key directly using the repository
//           const createdKeyModel = keyRepository.create({
//             methodId: method.id,
//             lockSlotId: lockSlot.id,
//             method: method,
//             lockSlot: lockSlot,
//             type: method.type,
//             validFrom: method.validFrom,
//             validTo: method.validTo,
//             attempts: 1,
//           });

//           const savedKey = await RepositoryUtils.save({
//             repository: keyRepository,
//             entity: createdKeyModel,
//             operation: 'creating',
//             logger: this.logger,
//           });

//           // Save ekey information
//           ekeyResults.push({
//             lockSlotId: lockSlot.id,
//             keyId: savedKey.id,
//             externalId: lockSlot.lock?.externalId || null,
//           });
//         } catch (error) {
//           ekeyResults.push({
//             lockSlotId: lockSlot.id,
//           });
//         }
//       }

//       return null;
//     } catch (error) {
//       // Error creating E-Keys
//       return null;
//     }
//   }
// }
