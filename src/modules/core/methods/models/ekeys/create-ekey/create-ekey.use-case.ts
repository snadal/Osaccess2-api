//Validar si el tenant tiene la extension de Ekey 
// Obtener usuario , 
//Varificamos el usuario tiene omnilock Username y Password, si no tiene,  crear un usurio nuevo  en omnilock  y gusrdamos las credenciales en la base de datos. (User)
//Obteber los lockslot
//Validar si los lockslot tienen lock valido 
// key send  la user name del usaurio  usando el token master tenant para crear la ekey
//Nos logueamos en omnilock  con las credenciales del usuario destino y llamamos a key listpara obtner las ekeys existentes y confirmar si ya existe  para los lockslot.