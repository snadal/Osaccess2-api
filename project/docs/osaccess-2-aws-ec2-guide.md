## Preparar Amazon Linux 2023

Actualizar el sistema

```
sudo dnf update -y
```

## Instalar Node.js y npm

Amazon Linux 2023 no incluye Node.js por defecto, así que debes instalarlo desde nvm para mayor flexibilidad:

```
# Instala NVM (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc

# Instala Node.js (versión LTS)
nvm install --lts
nvm use --lts

# Verifica versiones
node -v
npm -v
```

# Instalar Git

```
sudo dnf install git -y
git --version
```

## Desplegar app NestJS

```
git clone https://github.com/Omnitec-Systems/DOSAccessService
```

Autenticar, luego:

```
cd DOSAccessService
git fetch
git checkout production
npm install
npm run build
```

Recordar que Git no tiene el dist.

## ENV

```
touch .env
nano .env
```

## Ejecutar con PM2

```
npm install -g pm2
pm2 start dist/main.js --name osaccess-service-2
pm2 save
pm2 startup
```

Esto mantiene el proceso vivo tras reinicios.

Otros comandos

```
pm2 list
pm2 stop
pm2 delete [#]
```

## Instalar Ngnix

Proxy inverso

```
sudo dnf install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

```
sudo nano /etc/nginx/nginx.conf
```

Dentro de http y dentro de server

```
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```
sudo systemctl restart nginx
```

## Actualizar repo y lanzar manualmente

```
cd DOSAccessService
git fetch
git checkout production
git pull
npm install
npm run build
pm2 stop 0
pm2 delete 0
pm2 start dist/src/main.js --name osaccess-service-2
pm2 logs 0
```

## Reinicio con cambios de .env

```
pm2 stop 0
pm2 delete 0
pm2 start dist/src/main.js --name osaccess-service-2
pm2 logs 0
```
