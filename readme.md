# lattechat

API

## Prisma

`npx prisma generate && npx prisma migrate dev --name init`

## Prisma DBML

generator dbml {
  provider = "prisma-dbml-generator"
}

## SSL

```sh
sudo apt-get update
sudo apt-get install certbot
sudo apt-get install python3-certbot-nginx
sudo certbot certonly --nginx -d api.lattechat.com ou sudo certbot certonly --standalone -d api.lattechat.com
```

## AWS docker

docker network create internal
sudo systemctl stop nginx

## sh

```sh
docker stop lattechat && docker remove lattechat && docker image ls
# remove image docker rmi ...
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 767397973792.dkr.ecr.us-east-1.amazonaws.com && docker compose up -d
```
