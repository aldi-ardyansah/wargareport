FROM node:26.12.0 AS builder

WORKDIR /var/app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:stable-alpine3.24-perl

COPY --from=builder /var/app/dist/ /usr/share/nginx/html/
COPY wargareport.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]