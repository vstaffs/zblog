#!/bin/bash

# Let's Encrypt SSL 证书安装脚本
# 使用方法: sudo ./setup-ssl.sh

set -e

DOMAIN="zsai010.com"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   Let's Encrypt SSL 证书安装脚本"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 检查是否为 root
if [ "$EUID" -ne 0 ]; then
    echo "请使用 sudo 运行此脚本"
    exit 1
fi

# 检查 certbot 是否安装
if ! command -v certbot &> /dev/null; then
    echo "安装 certbot..."
    if command -v brew &> /dev/null; then
        # macOS
        brew install certbot
    elif command -v apt-get &> /dev/null; then
        # Ubuntu/Debian
        apt-get update
        apt-get install -y certbot python3-certbot-nginx
    elif command -v yum &> /dev/null; then
        # CentOS/RHEL
        yum install -y certbot python3-certbot-nginx
    else
        echo "无法自动安装 certbot，请手动安装"
        exit 1
    fi
fi

# 创建 webroot 目录
mkdir -p /var/www/certbot

# 申请证书
echo "申请 SSL 证书..."
certbot certonly \
    --webroot \
    --webroot-path /var/www/certbot \
    -d $DOMAIN \
    -d www.$DOMAIN \
    --non-interactive \
    --agree-tos \
    --email admin@$DOMAIN

# 设置自动续期
echo "设置自动续期..."
if command -v systemctl &> /dev/null; then
    # Linux with systemd
    systemctl enable certbot-renew.timer
    systemctl start certbot-renew.timer
else
    # macOS - 使用 cron
    (crontab -l 2>/dev/null; echo "0 0,12 * * * /usr/local/bin/certbot renew --quiet && nginx -s reload") | crontab -
fi

echo ""
echo "✅ SSL 证书安装完成!"
echo ""
echo "证书位置:"
echo "  证书: /etc/letsencrypt/live/$DOMAIN/fullchain.pem"
echo "  私钥: /etc/letsencrypt/live/$DOMAIN/privkey.pem"
echo ""
echo "下一步:"
echo "  1. 将 nginx 配置复制到正确位置"
echo "  2. 运行 'nginx -t' 测试配置"
echo "  3. 运行 'nginx -s reload' 重载配置"
echo ""

