import { DeletePermissionDto } from 'src/modules/core/permissions/use-cases/delete-permission/delete-permission.dto';

// DTO específico de la extensión para eliminar una reserva de hotel.
// Reutiliza todos los campos de DeletePermissionDto.
export class HotelManagementDeleteReservationDto extends DeletePermissionDto {}
