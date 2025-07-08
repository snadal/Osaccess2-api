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

## MD SINTAXIS MARKDOWN

| Propósito                     | Sintaxis Markdown                   | Ejemplo (Código)                     | Resultado                    |
| ----------------------------- | ----------------------------------- | ------------------------------------ | ---------------------------- |
| **Negrita**                   | `**texto**` o `__texto__`           | `**Importante**`                     | **Importante**               |
| *Cursiva*                     | `*texto*` o `_texto_`               | `*Nota*`                             | *Nota*                       |
| ~~Tachado~~                   | `~~texto~~`                         | `~~Obsoleto~~`                       | ~~Obsoleto~~                 |
| **Subrayado** *(No estándar)* | Usa HTML `<u>`                      | `<u>Subrayado</u>`                   |`<u>Subrayado</u>`             |
| Código en línea               | `` `código` ``                      | `` `npm install` ``                  | `npm install`                |
| Bloque de código              | `<pre>lenguaje<br>código<br></pre>` | `js <br> console.log('Hola'); <br>`  | Bloque con resaltado         |
| Enlace                        | `[texto](URL)`                      | `[Google](https://google.com)`       | [Google](https://google.com) |
| Imagen                        | `![alt](URL)`                       | `![Logo](https://...)`               | Muestra imagen               |
| Lista Ordenada                | `1. Ítem`                           | `1. Primer item`                     | 1. Primer item               |
| Lista Desordenada             | `- Ítem` o `* Ítem`                 | `- Punto`                            | • Punto                      |
| Cita                          | `> Texto`                           | `> Frase importante`                 | > Frase importante           |
| Separador horizontal          | `---` o `***`                       | `---`                                | Línea horizontal             |
| ----------------------------- | ----------------------------------- | ------------------------------------ | ---------------------------- |
