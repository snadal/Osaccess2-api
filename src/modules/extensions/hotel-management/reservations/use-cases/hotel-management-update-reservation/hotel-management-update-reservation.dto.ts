import { UpdatePermissionDto } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.dto';

// DTO específico de la extensión para actualizar una reserva de hotel.
// Reutiliza todos los campos de UpdatePermissionDto.
export class HotelManagementUpdateReservationDto extends UpdatePermissionDto {}
