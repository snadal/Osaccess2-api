<!-- PULL DEFAULT EMAIL TEMPLATE -->

1. Pedimos el  \src\modules\integrations\osadmin\email-templates\list-email-templates\osadmin-list-email-templates.controller.ts 

- nos trae un json


<!-- CREATE EMAIL TEMPLATE  -->
1. Traemos todo de la respueTA
1. Iteramos por cada  referencia  buscando en la base de datos si existe no lo creamos  o gurdamos en la base de datos ys no exste lo gustdamos.
2. Asi el pull hace 2 cosas 
   1. Traer los datos 
   2. Guardar los datos por primera vez
3. Cuando creamos hacemo mismo, 
   1. Por referencia probamos si existe  en la bse de datos y
      1. Si existe no lo cremos 
      2. si no existe pues si lo cresmos
   
4. Por cada elemento del json vamos a buscar la referencia usando pull email template
3.SI existe no hacemos nada, si no existe creamos el registro y buscamos eliminar (isActive=false) la las versiones anteriores.