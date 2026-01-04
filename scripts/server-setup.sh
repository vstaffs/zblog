#!/bin/bash

# Linux 服务器初始化脚本
# 在远程 Linux 服务器上运行此脚本进行初始化
# 使用方法: sudo ./server-setup.sh

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

DOMAIN="zsai010.com"
DEPLOY_DIR="/opt/zsai010"
DEPLOY_USER="${SUDO_USER:-$(whoami)}"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}   zsai010.com 服务器初始化脚本${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# 检查是否为 root
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}请使用 sudo 运行此脚本${NC}"
    exit 1
fi

# 更新系统
echo -e "${YELLOW}[1/6] 更新系统...${NC}"
apt-get update && apt-get upgrade -y

# 安装依赖
echo -e "${YELLOW}[2/6] 安装依赖...${NC}"
apt-get install -y nginx certbot python3-certbot-nginx curl

# 创建部署目录
echo -e "${YELLOW}[3/6] 创建部署目录...${NC}"
mkdir -p $DEPLOY_DIR
mkdir -p /var/log/zsai010
chown -R $DEPLOY_USER:$DEPLOY_USER $DEPLOY_DIR
chown -R $DEPLOY_USER:$DEPLOY_USER /var/log/zsai010

# 创建 systemd 服务
echo -e "${YELLOW}[4/6] 创建 systemd 服务...${NC}"
cat > /etc/systemd/system/zsai010.service << EOF
[Unit]
Description=zsai010.com Blog Server
After=network.target

[Service]
Type=simple
User=$DEPLOY_USER
Group=$DEPLOY_USER
WorkingDirectory=$DEPLOY_DIR
ExecStart=$DEPLOY_DIR/blog-server
Restart=always
RestartSec=5
Environment=GO_ENV=production
Environment=PORT=8080
Environment=DB_PATH=$DEPLOY_DIR/blog.db
Environment=DIST_DIR=$DEPLOY_DIR/dist/client

# 日志
StandardOutput=append:/var/log/zsai010/stdout.log
StandardError=append:/var/log/zsai010/stderr.log

# 安全限制
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$DEPLOY_DIR /var/log/zsai010

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable zsai010

# 配置 Nginx (临时 HTTP 配置用于 SSL 验证)
echo -e "${YELLOW}[5/6] 配置 Nginx (临时)...${NC}"
cat > /etc/nginx/sites-available/$DOMAIN << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name zsai010.com www.zsai010.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 200 'Server is being configured...';
        add_header Content-Type text/plain;
    }
}
EOF

mkdir -p /var/www/certbot
ln -sf /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# 申请 SSL 证书
echo -e "${YELLOW}[6/6] 申请 SSL 证书...${NC}"
echo ""
echo -e "${YELLOW}请确保域名 $DOMAIN 和 www.$DOMAIN 已解析到此服务器 IP${NC}"
echo -e "${YELLOW}按回车继续申请证书，或 Ctrl+C 取消...${NC}"
read

certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN --redirect

# 配置完整 Nginx
echo -e "${YELLOW}配置完整 Nginx...${NC}"
cat > /etc/nginx/sites-available/$DOMAIN << 'EOF'
# zsai010.com Nginx 配置

# HTTP -> HTTPS 重定向
server {
    listen 80;
    listen [::]:80;
    server_name zsai010.com www.zsai010.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://zsai010.com$request_uri;
    }
}

# www 重定向到根域名
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.zsai010.com;
    
    ssl_certificate /etc/letsencrypt/live/zsai010.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/zsai010.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
    
    return 301 https://zsai010.com$request_uri;
}

# 主服务配置
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name zsai010.com;

    ssl_certificate /etc/letsencrypt/live/zsai010.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/zsai010.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # 日志
    access_log /var/log/nginx/zsai010.com.access.log;
    error_log /var/log/nginx/zsai010.com.error.log;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml;

    # 静态资源目录
    root /opt/zsai010/dist/client;

    # 静态资源缓存
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location ~* \.(ico|jpg|jpeg|png|gif|webp|svg|woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public, no-transform";
        try_files $uri =404;
    }

    # API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # SEO 文件
    location = /sitemap.xml {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location = /robots.txt {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 健康检查
    location = /health {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        access_log off;
    }

    # 所有其他请求代理到后端
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 禁止访问隐藏文件
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }
}
EOF

nginx -t && systemctl reload nginx

# 设置日志轮转
cat > /etc/logrotate.d/zsai010 << EOF
/var/log/zsai010/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 $DEPLOY_USER $DEPLOY_USER
    sharedscripts
    postrotate
        systemctl reload zsai010 > /dev/null 2>&1 || true
    endscript
}
EOF

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ 服务器初始化完成!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}部署目录:${NC} $DEPLOY_DIR"
echo -e "${BLUE}日志目录:${NC} /var/log/zsai010/"
echo -e "${BLUE}服务名称:${NC} zsai010"
echo ""
echo -e "${YELLOW}常用命令:${NC}"
echo "  sudo systemctl status zsai010   # 查看状态"
echo "  sudo systemctl restart zsai010  # 重启服务"
echo "  sudo journalctl -u zsai010 -f   # 查看日志"
echo "  tail -f /var/log/zsai010/stdout.log"
echo ""
echo -e "${YELLOW}下一步:${NC}"
echo "  1. 在 GitHub 仓库设置以下 Secrets:"
echo "     - SSH_PRIVATE_KEY: 部署用的 SSH 私钥"
echo "     - SERVER_HOST: 服务器 IP 或域名"
echo "     - SERVER_USER: SSH 用户名 ($DEPLOY_USER)"
echo ""
echo "  2. 将部署公钥添加到服务器:"
echo "     cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys"
echo ""

