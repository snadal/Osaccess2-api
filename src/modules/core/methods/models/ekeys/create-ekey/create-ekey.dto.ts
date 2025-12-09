// import { IsNumber, IsArray, IsOptional } from 'class-validator';
// import { Type } from 'class-transformer';
// import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
// import { Method } from 'src/modules/core/methods/entities/method.entity';
// import { ApiProperty } from '@nestjs/swagger';

// export class CreateEKeyDto {
//   @IsOptional()
//   @Type(() => Number)
//   @IsNumber()
//   methodId?: number;

//   @ApiProperty({
//     type: LockSlot,
//   })
//   @IsOptional()
//   lockSlotIds?: LockSlot[];
// }

// /*
// 2. Hago GetMethodUseCase pasandole el Id, incluyo el permission y obtengo el userId del owner. ESTE user es el guest o staff destino.
// 3. El user del paso 2, reviso si tiene omnilockUsername y omnilockPassword, creo o reutilizo. Omnulock user/register. Luego logeo para token.una vez sabemos que el user tiene token de omnilock, sabemos que funciona ese user.

// A | el 4 y 5 se hace por cada lockslot | Porque solo puedes mandar una cerradura.

// 4. Usamos el token del master de tenant para crear la ekey send enviandosela al usuario del paso 3. Esto devuelve bien o mal. Enrtoncs la ekey esca creada en Omnilock.

// 5. SI esta creado lo registramos en osaccess creando un  registro de o fila en la entidad keys crateKeyUseCase y esta keys es hija del metodo.
//     -  El resultado  que te da omnilock se guarda en keys   value
// */
