# Nginx Setup

This file explains how to use the included Nginx config for KamKroYaar on a VPS.

## Included Template

Use this file as the starting point:

- [nginx.conf.example](/Users/MukeshSingh/Desktop/website-creation/nginx.conf.example:1)

## What It Does

- redirects HTTP to HTTPS
- proxies traffic to the app on `127.0.0.1:3000`
- allows ACME challenge for SSL setup
- sets request size and timeout limits
- writes access and error logs

## Before Using It

Replace these values in the config:

- `yourdomain.com`
- SSL certificate paths if your domain path is different

## VPS Steps

1. Install Nginx:

```bash
sudo apt update
sudo apt install -y nginx
```

2. Copy the config:

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/kamkroyaar
```

3. Edit the file:

```bash
sudo nano /etc/nginx/sites-available/kamkroyaar
```

Update:

- `yourdomain.com`
- `www.yourdomain.com`

4. Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/kamkroyaar /etc/nginx/sites-enabled/kamkroyaar
```

5. Remove default config if needed:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
```

6. Test config:

```bash
sudo nginx -t
```

7. Reload Nginx:

```bash
sudo systemctl reload nginx
```

## SSL Setup

Install Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

Issue certificate:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

After SSL is active, run:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## App Requirement

This config assumes your Next app is already running on:

```text
127.0.0.1:3000
```

For Docker deploys, make sure:

- container is up
- port `3000` is exposed on localhost

## Important Limits

Current config includes:

- `client_max_body_size 128M`
- `proxy_read_timeout 300s`
- `proxy_send_timeout 300s`
- `proxy_connect_timeout 30s`

These values leave enough multipart overhead and processing time for PDFs up to 100MB.

## Logs

Logs will be written to:

- `/var/log/nginx/kamkroyaar.access.log`
- `/var/log/nginx/kamkroyaar.error.log`

## Health Check

After setup, verify:

```bash
curl https://yourdomain.com/api/health
```

## Recommended Final Checks

1. Open homepage in browser
2. Test one image compression
3. Test one PDF compression
4. Open `/privacy`
5. Open `/terms`
6. Check logs for 4xx/5xx errors
