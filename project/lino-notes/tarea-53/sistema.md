# Listar áreas del sistema

1. Módulos reales del producto (vista funcional)

   - **Reservas (Hotel Management / Reservations)**
     - Consultar listado de reservas
     - Consultar detalle de reserva
     - Crear nueva reserva
     - Editar/actualizar reserva
     - Cancelar reserva
     - Registrar check-in
     - Registrar check-out
     - Listar huéspedes asociados a una reserva

   - **Huéspedes / Guest List**
     - Listar huéspedes
     - Consultar detalle de huésped
     - Asociar huésped a una reserva
     - Actualizar datos de huésped

   - **Usuarios (Users)**
     - Listar usuarios
     - Ver detalle de usuario
     - Crear usuario
     - Editar usuario
     - Bloquear / desbloquear usuario
     - Asignar/quitar roles y permisos
     - Asignar/quitar llaves de acceso (keys, access profiles)

   - **Llaves y Métodos de acceso (Keys & Methods)**
     - Listar llaves
     - Ver detalle de llave
     - Crear/emitir llave
     - Revocar llave
     - Asociar llave a huésped/usuario
     - Listar métodos de acceso (mifare, passcode, etc.)
     - Activar/desactivar métodos de acceso

   - **Dispositivos y Puertas (Locks, Gateways, Card Readers)**
     - Listar cerraduras
     - Ver detalle de cerradura
     - Crear/registrar cerradura
     - Editar configuración de cerradura
     - Eliminar/decommission cerradura
     - Listar gateways y slots
     - Configurar gateway y slots
     - Listar lectores de tarjeta

   - **Espacios y Zonas (Spaces, Floors, Zones, Sub-Spaces)**
     - Listar espacios (habitaciones, salas, etc.)
     - Ver detalle de espacio
     - Crear/editar/eliminar espacio
     - Listar pisos/plants (floors)
     - Listar zonas (zones)
     - Asignar espacios a zonas/pisos
     - Gestionar sub-espacios

   - **Auditoría y Logs (Audit / Http Logs / Lock Slot Records)**
     - Listar logs HTTP
     - Ver detalle de log
     - Buscar/filtrar logs
     - Listar registros de uso de slots/cerraduras
     - Exportar auditoría

   - **Plantillas de email (Email Templates)**
     - Listar plantillas
     - Ver detalle de plantilla
     - Crear plantilla
     - Editar plantilla
     - Eliminar plantilla

   - **API Keys e Integraciones (Api Keys, Integrations: AWS, CardOSAccess, Omnilock)**
     - Listar API keys
     - Ver detalle de API key
     - Crear/regenerar API key
     - Revocar API key
     - Configurar integración AWS
     - Configurar integración CardOSAccess
     - Configurar integración Omnilock

   - **Gestión de Tenant / Hotel (Tenant, Extension Settings, Hotel Extension Settings)**
     - Ver datos del tenant/hotel
     - Actualizar configuración general
     - Configurar ajustes de extensiones (hotel, métodos, etc.)

2. Para cada módulo se han listado las acciones principales de negocio: ver, crear, editar, eliminar, cancelar, registrar check-in/out, asociar/desasociar entidades, exportar, configurar, etc.
