# Medikiosk — Production Deployment & Operations Guide

This guide details how to deploy, configure, secure, and operate the Medikiosk Smart Healthcare Platform in both Cloud (Linux/Docker) and on-premise environments.

---

## 🏗 System Architecture Overview

```
                      Internet / Patients / Doctors
                                    │
                                    ▼ (HTTPS: 443)
                    ┌───────────────────────────────┐
                    │       Nginx Reverse Proxy     │
                    │   SSL / Static Asset Caching  │
                    └───────────────┬───────────────┘
                                    │
             ┌──────────────────────┴──────────────────────┐
             │                                             │
             ▼ (/ static, /assets)                         ▼ (/api/*)
    ┌──────────────────┐                         ┌───────────────────┐
    │  React 19 + Vite │                         │   Flask REST API  │
    │  Tailwind CSS v4 │                         │ Gunicorn / WSGI   │
    │  Three.js Canvas │                         └─────────┬─────────┘
    └──────────────────┘                                   │
                                            ┌──────────────┴──────────────┐
                                            ▼                             ▼
                                 ┌────────────────────┐        ┌────────────────────┐
                                 │   MySQL 8.0 / DB   │        │   Tesseract OCR    │
                                 │ Relational Records │        │ Document Processor │
                                 └────────────────────┘        └────────────────────┘
```

---

## Option 1: Docker Compose Deployment (Recommended)

Docker Compose provides a one-command setup orchestrating:
1. **MySQL 8.0** with persistent storage volumes
2. **Flask Backend** running under Gunicorn with Tesseract OCR (with Hindi and Marathi language packages)
3. **Nginx Frontend** serving the minified React SPA and routing `/api/` traffic

### Step 1: Clone Repository & Configure Environment
```bash
git clone https://github.com/medikiosk/medikiosk.git
cd medikiosk
cp .env.example .env
```

### Step 2: Build & Start Containers
```bash
docker compose up -d --build
```

### Step 3: Verify Running Services
```bash
docker compose ps
docker compose logs -f backend
```
Access the application at `http://your-server-ip` or `http://localhost`.

---

## Option 2: Linux Production Deployment (Ubuntu 22.04 / 24.04 LTS)

### 1. System Dependencies & Tesseract OCR
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv tesseract-ocr tesseract-ocr-hin tesseract-ocr-mar nginx git mysql-server
```

### 2. Configure MySQL Database
```bash
sudo mysql -u root
```
In the MySQL prompt:
```sql
CREATE DATABASE medikiosk_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'medikiosk_user'@'localhost' IDENTIFIED BY 'YourStrongPassword123!';
GRANT ALL PRIVILEGES ON medikiosk_db.* TO 'medikiosk_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Deploy Flask Backend
```bash
cd /var/www/medikiosk/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt gunicorn pymysql cryptography

# Create production .env
cat <<EOF > .env
SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex(32))")
JWT_SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex(32))")
DATABASE_URL=mysql+pymysql://medikiosk_user:YourStrongPassword123!@localhost:3306/medikiosk_db
PORT=5000
EOF

# Initialize database schema and demo records
python init_db.py
```

### 4. Create Systemd Service for Flask Backend
```bash
sudo nano /etc/systemd/system/medikiosk.service
```
Paste configuration:
```ini
[Unit]
Description=Medikiosk Healthcare Backend API
After=network.target mysql.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/medikiosk/backend
Environment="PATH=/var/www/medikiosk/backend/.venv/bin"
ExecStart=/var/www/medikiosk/backend/.venv/bin/gunicorn --workers 3 --bind 127.0.0.1:5000 "app:create_app()"
Restart=always

[Install]
WantedBy=multi-user.target
```
Enable and start the service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable medikiosk
sudo systemctl start medikiosk
sudo systemctl status medikiosk
```

### 5. Build and Deploy Frontend
```bash
cd /var/www/medikiosk/frontend
npm install
npm run build
# Minified assets will be generated in /var/www/medikiosk/frontend/dist
```

### 6. Configure Nginx Reverse Proxy
```bash
sudo nano /etc/nginx/sites-available/medikiosk
```
Add server configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # React frontend static files
    location / {
        root /var/www/medikiosk/frontend/dist;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # Backend API reverse proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 20M;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        root /var/www/medikiosk/frontend/dist;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```
Enable site and test Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/medikiosk /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 7. Enable SSL via Let's Encrypt (Certbot)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🔒 Security Hardening Checklist

1. **Environment Variables**: Always store `SECRET_KEY`, `JWT_SECRET_KEY`, and database passwords in `.env`. Never commit credentials to version control.
2. **Role-Based Access Control**:
   - Patient routes require patient JWT token.
   - Admin routes (`/api/admin/*`) require verified administrator claims.
   - Patient private lab reports are accessible only by the owner or authorized treating physician.
3. **Medical Records Privacy (DISHA/HIPAA compliance)**:
   - File uploads are validated for size (max 16MB) and allowed extensions (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`).
   - Guest report analysis runs strictly in-memory without persisting patient identity.
4. **Audit Trail**:
   - All logins, registrations, appointment modifications, status changes, and directory edits are recorded in `audit_logs` with timestamps, IP addresses, and user identifiers.
5. **Emergency Safety Guardrails**:
   - Urgent cardiovascular, neurological, or trauma queries trigger immediate 108/112 ambulance recommendations.
   - Medication brand/dosage inquiries are strictly declined with guidance to consult certified doctors.
