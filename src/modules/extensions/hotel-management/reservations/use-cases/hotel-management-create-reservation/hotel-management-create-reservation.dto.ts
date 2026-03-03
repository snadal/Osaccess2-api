import { CreatePermissionDto } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.dto';

// DTO específico de la extensión para crear una reserva de hotel.
// Reutiliza todos los campos de CreatePermissionDto.
export class HotelManagementCreateReservationDto extends CreatePermissionDto {}
