# NOTAS IMPORTANTES A SABER

PATRONES DE CODIGO

- Hay patrones que sean falta en notion

## TAREA 93

- OPTENER | Omnilock hotel data from Omnilock. sria y tambien
- CREAT | algo si no existe tenant if not exists.
  - /home/lino/OSACCESS2/SERVICE/DOSAccessService/src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.use-case.ts

### isACR

- isACR es un modo del grabador de NFC de CardOSAccess | Es el modelo de grabador ACR | Eso es de CardOSAccess | Mira el grabador por detras, Asi se llama.|

#### SERVICES - INTEGRACIONES

### PROPUESTAS

### 🚨 PROBLEMAS CONOCIDOS

        -

### 💡 SUGERENCIAS DE MEJORAS

1.Aun tenenos buildNO en la creacion de zonas ,

- Es Necesario ?
- Se crea automatico

  2.Cada vez que se crea un espacio se crea un subespacio por default es bueno asi ?

- O solo se tien que permitir la primera vez

  3.La eKey debe ir en **extensions**, no en core.
  Core debe contener solo lógica común, estable y reutilizable.
  Las eKeys dependen de Omnilock que es una integración externa y además puede cambiar, por lo que encaja en extensions.
  Piensa que extensions es el sitio para módulos que integran servicios externos y que no forman parte del dominio central. Aquí entra Omnilock y por tanto la gestión de eKeys.Si quieres te digo cómo estructurar las carpetas dentro de extensions.

### 📝 COMENTARIOS TECNICOS

        -

### ⚠️RECOMENDACIONES || CONSIDERACION IMPORTANTE

USER_CREATOR = 'createdBy',

## NOMENCLATURA

- kebab-case : **Archivos/carpetas:**
- PascalCase : **Clases/Componentes (funciones en react tsx) :**
- camelCase : **Funciones/variables:**
- UPPER_SNAKE_CASE : **Constantes:**
