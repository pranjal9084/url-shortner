#!/usr/bin/env bash
# Run from the unpacked release directory on the dedicated instance.
set -euo pipefail
cd "$(dirname "$0")/.."
test -s /etc/linklytics.env
test -s dist/index.html
test -s app.jar
install -m 644 deploy/linklytics.service /etc/systemd/system/linklytics.service
install -m 644 deploy/nginx.conf /etc/nginx/sites-available/linklytics
ln -sfn /etc/nginx/sites-available/linklytics /etc/nginx/sites-enabled/linklytics
if [[ -L /etc/nginx/sites-enabled/default ]]; then
    unlink /etc/nginx/sites-enabled/default
fi
nginx -t
install -m 644 app.jar /opt/linklytics/app.jar.new
mv /opt/linklytics/app.jar.new /opt/linklytics/app.jar
cp -R dist/. /var/www/linklytics/
chmod -R a+rX /var/www/linklytics
systemctl daemon-reload
systemctl enable linklytics nginx
systemctl restart linklytics nginx
for attempt in {1..60}; do
    if [[ $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/api/urls/myurls) =~ ^(401|403)$ ]]; then
        echo "Protected API is responding through Nginx."
        exit 0
    fi
    sleep 2
done
echo "Check sudo journalctl -u linklytics -n 60" >&2
exit 1
