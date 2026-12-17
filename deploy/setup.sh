#!/usr/bin/env bash
# Run once on a dedicated Ubuntu 24.04 EC2 instance.
set -euo pipefail
apt-get update
apt-get install -y openjdk-17-jre-headless mysql-server nginx openssl
systemctl enable --now mysql
id linklytics >/dev/null 2>&1 || useradd --system --home-dir /opt/linklytics --shell /usr/sbin/nologin linklytics
install -d -m 755 /opt/linklytics /var/www/linklytics

if [[ ! -e /etc/linklytics.env ]]; then
    password=$(openssl rand -hex 32)
    secret=$(openssl rand -base64 64 | tr -d '\n')
    mysql <<SQL
CREATE DATABASE IF NOT EXISTS urlshortnerdb CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
CREATE USER 'linklytics'@'localhost' IDENTIFIED BY '$password';
GRANT ALL PRIVILEGES ON urlshortnerdb.* TO 'linklytics'@'localhost';
SQL
    umask 077
    cat >/etc/linklytics.env <<ENV
DB_USERNAME=linklytics
DB_PASSWORD=$password
JWT_SECRET=$secret
FRONTEND_URL=http://localhost:9000
ENV
fi
