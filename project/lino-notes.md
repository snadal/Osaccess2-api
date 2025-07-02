# lino Ela

## NOTAS IMPORTANTE S

## SUBIR A GITHUB

- OSACCESS 2.0 BACKEND
  - CMD
    - npm run format
    - npm run build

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
