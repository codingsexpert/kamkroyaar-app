# Full Deploy Flow

This is the complete deployment sequence for PixlExpert on a VPS using:

- Docker
- Nginx
- Custom domain
- SSL

Use this as the main step-by-step launch guide.

## 1. VPS Requirements

Recommended minimum:

- 2 vCPU
- 4 GB RAM
- 20+ GB disk
- Ubuntu 22.04 or 24.04

## 2. Point Your Domain

At your domain registrar:

1. create an `A` record for `yourdomain.com`
2. point it to your VPS public IP
3. optionally create `www` as:
   - another `A` record
   - or a `CNAME` to `yourdomain.com`

Wait for DNS to propagate.

## 3. Install Base Packages

SSH into the VPS and run:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin nginx certbot python3-certbot-nginx git
sudo usermod -aG docker $USER
```

Then log out and log in again.

## 4. Clone the Project

```bash
git clone <your-repo-url>
cd website-creation
```

## 5. Create Production Env File

Copy the example:

```bash
cp .env.example .env
```

Open it:

```bash
nano .env
```

Fill production values:

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com

NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx
NEXT_PUBLIC_AD_SLOT_PRIMARY=1234567890
NEXT_PUBLIC_AD_SLOT_LEFT_RAIL=2345678901
NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL=3456789012
NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE=4567890123

PDF_COMPRESSION_BACKEND=auto
PYTHON_PDF_BINARY=/opt/pdf-venv/bin/python
PYTHON_PDF_SCRIPT=/app/scripts/compress_pdf.py
```

## 6. Update Docker Compose Site URL

Open:

- [docker-compose.yml](/Users/MukeshSingh/Desktop/website-creation/docker-compose.yml:1)

Replace:

```env
NEXT_PUBLIC_SITE_URL: http://localhost:3000
```

with:

```env
NEXT_PUBLIC_SITE_URL: https://yourdomain.com
```

## 7. Build and Start the App

```bash
docker compose build
docker compose up -d
```

Check running containers:

```bash
docker compose ps
```

Check local health:

```bash
curl http://127.0.0.1:3000/api/health
```

It should return a JSON response with `status: "ok"`.

## 8. Set Up Nginx

Copy the included config:

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/pixlexpert
```

Edit it:

```bash
sudo nano /etc/nginx/sites-available/pixlexpert
```

Replace every `yourdomain.com` with your real domain.

Enable the config:

```bash
sudo ln -s /etc/nginx/sites-available/pixlexpert /etc/nginx/sites-enabled/pixlexpert
sudo rm -f /etc/nginx/sites-enabled/default
```

Test Nginx:

```bash
sudo nginx -t
```

Reload:

```bash
sudo systemctl reload nginx
```

## 9. Install SSL Certificate

Run Certbot:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

If you do not use `www`, run:

```bash
sudo certbot --nginx -d yourdomain.com
```

After it completes:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 10. Verify the Live Site

Check:

```bash
curl https://yourdomain.com/api/health
```

Then open in browser:

- `https://yourdomain.com`
- `https://yourdomain.com/privacy`
- `https://yourdomain.com/terms`

## 11. Final Product Tests

Test these manually:

1. image compression
2. PDF compression
3. dark mode
4. top ad placeholder/slot
5. desktop left and right ad rails
6. mobile inline ad slot
7. contact links
8. privacy and terms pages

## 12. Logs and Monitoring

Docker logs:

```bash
docker compose logs -f
```

Nginx logs:

```bash
sudo tail -f /var/log/nginx/pixlexpert.access.log
sudo tail -f /var/log/nginx/pixlexpert.error.log
```

## 13. Useful Restart Commands

Restart app:

```bash
docker compose restart
```

Rebuild after code changes:

```bash
docker compose down
docker compose build
docker compose up -d
```

Reload Nginx:

```bash
sudo systemctl reload nginx
```

## 14. Update Flow Later

When you push new code to the server:

```bash
git pull
docker compose build
docker compose up -d
```

## 15. Launch Day Quick Checklist

1. domain resolves correctly
2. SSL works
3. homepage loads
4. `/api/health` returns ok
5. image compression works
6. PDF compression works
7. ads layout looks fine
8. mobile layout looks fine
9. no major console errors
10. logs look clean

## Related Files

- [DEPLOYMENT.md](/Users/MukeshSingh/Desktop/website-creation/DEPLOYMENT.md:1)
- [PRODUCTION_CHECKLIST.md](/Users/MukeshSingh/Desktop/website-creation/PRODUCTION_CHECKLIST.md:1)
- [NGINX_SETUP.md](/Users/MukeshSingh/Desktop/website-creation/NGINX_SETUP.md:1)
- [nginx.conf.example](/Users/MukeshSingh/Desktop/website-creation/nginx.conf.example:1)
