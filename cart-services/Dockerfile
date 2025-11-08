#gunakan image resmi dari php + composer

FROM php:8.2-cli

#install dependensi yang dibutuhkan (git, unzip, libpq-dev, dll)

RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libpq-dev \
    && docker-php-ext-install pdo pdo_mysql

#install composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

#set working directory
WORKDIR /var/www

#copy file aplikasi ke dalam container
COPY . .

#install dependensi aplikasi lumen
RUN composer create-project --prefer-dist laravel/lumen src