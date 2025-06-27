# lino Ela

## NOTAS IMPORTANTE S

Naming = Alias

- space; 203 type ROOM
- sub space; Default type DEFAULT
- lock slot; Main Entrace
- lock; alias 203 - Default - Main Entrace
- Cascade :  DTO con campo cascade opcional
    ¿Qué hace cascade?
    Cuando cascade = true (por defecto):
    Elimina la entidad principal (soft delete)
    También elimina todas las entidades relacionadas (soft delete en cascada)
    Cuando cascade = false:
    Solo elimina la entidad principal (soft delete)
    Deja las entidades relacionadas intactas

## TIPS

- Nunca usar el Repositorio par abuscar una entidad
  - Usar el caso de uso para la busqueda.
    - Ejemplo : getLockSlotUseCase

-@IsOptional dto del id  par que funcione por params url

- VALIDATE GATEWAY EXISTS
  - this.getSpaceUseCase.execute({ id, include: SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES})
  - const gateway = await this.getGatewayUseCase.execute({id, include:[GATEWAY_ENTITY_INCLUDE_ENUM.GATATEWAY_SLOT]})

## COMENTARIOS

    - El nombre de OSAdmin en packege.json
        -- Ubicacion : comment_1 :: Con buscalo ya esta.

- Ejemplo Delete : subSpace

## SUGERENCIAS - PREGUNTAS - PROBLEMAS - ERRORES

## PROBLEMAS - ERRORES

## TENER EN CUENTA

## DESARROLLANDO

## NUEVO

## INFORMACION BASICA RELEVANTE

## JAVACRIPT CODE EXPLICATION

- fiels?
  - opcionalmente puedes pasar una cadena de texto con los nombres de los campos que quieres incluir en la respuesta

  - @Type(() => number)
  - -- Convierte el valor recibido (que llega como string) a tipo number.
  - -- Los valores del @Query() (o @Body(), etc.) siempre llegan como strings, aunque tú los definas
  - .
- async
  - Se usa para declarar funciones asincrónicas, es decir, funciones que pueden ejecutarse de forma no bloqueante, permitiendo que el código continúe ejecutándose mientras espera que se resuelvan operaciones lentas como llamadas a APIs, acceso a bases de datos, o lecturas de archivos
  - .
