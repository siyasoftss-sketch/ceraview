# 📦 Deployment Guide

Complete step-by-step instructions to deploy the File Editor & Viewer to production.

## Pre-Deployment Checklist

- [ ] All links tested and working
- [ ] Images optimized and accessible
- [ ] Meta tags updated with correct information
- [ ] Sitemap.xml generated
- [ ] robots.txt configured
- [ ] SSL certificate ready
- [ ] Backup created of all files
- [ ] Browser compatibility tested
- [ ] Mobile responsiveness verified
- [ ] Dark mode functionality tested
- [ ] File upload/download working
- [ ] Console has no errors
- [ ] Performance optimized
- [ ] Analytics configured (optional)

## 1. Choose Your Hosting

### Recommended Hosts
- **Shared Hosting**: Bluehost, HostGator, SiteGround
- **Cloud**: AWS S3, DigitalOcean, Heroku
- **Serverless**: Netlify, Vercel, Firebase Hosting
- **VPS**: Linode, Vultr, DigitalOcean Droplets

### Requirements
- Support for static file serving (HTML, CSS, JS)
- HTTPS/SSL support
- Minimum 100MB storage
- Good uptime (99.5%+)
- Good support quality

## 2. Prepare Files

### File Organization
```
/public_html/ (or /www/)
├── index.html
├── csv.html
├── xlsx-viewer-online.html
├── vcf-viewer-editor.html
├── online-word-editor.html
├── test.html
├── styles.css
├── script.js
├── .htaccess
├── robots.txt
├── sitemap.xml
├── README.md
└── images/
    ├── ceraview.jpeg
    ├── csv.png
    ├── xlsx (1).jpg
    ├── vcf-icon.png
    ├── docs-icon.png
    ├── footer-image (1).jpg
    └── footer-image (2).jpg
```

### File Permissions
```bash
# Set directory permissions
chmod 755 public_html/
chmod 755 public_html/images/

# Set file permissions
chmod 644 public_html/*.html
chmod 644 public_html/*.css
chmod 644 public_html/*.js
chmod 644 public_html/*.xml
chmod 644 public_html/.htaccess
chmod 644 public_html/images/*
```

## 3. Upload Files

### Using FTP/SFTP
1. Download FTP client (FileZilla, WinSCP, etc.)
2. Connect to your server
3. Navigate to public_html directory
4. Upload all files maintaining folder structure
5. Verify all files uploaded correctly

### Using cPanel File Manager
1. Login to cPanel
2. Click "File Manager"
3. Navigate to public_html
4. Upload files in batches
5. Set permissions as needed

### Using Git
```bash
git clone <your-repo-url>
cd xlsx-main
# Remove .git if copied
rm -rf .git
# Upload to server
```

## 4. Server Configuration

### .htaccess Settings

**For Apache servers**, create `.htaccess` in root:

```apache
# Enable mod_rewrite
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.html [L]
</IfModule>

# Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# Cache headers
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/html "access plus 1 week"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType text/javascript "access plus 1 month"
    ExpiresByType image/gif "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
</IfModule>

# Security headers
<IfModule mod_headers.c>
    Header set X-UA-Compatible "IE=edge"
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
</IfModule>
```

### Nginx Configuration

If using Nginx, add to server block:

```nginx
# Compression
gzip on;
gzip_types text/plain text/css text/javascript application/javascript;

# Cache headers
location ~* \.(css|js|png|jpg|jpeg|gif|ico)$ {
    expires 1m;
    add_header Cache-Control "public, immutable";
}

# Security headers
add_header X-UA-Compatible "IE=edge";
add_header X-Content-Type-Options "nosniff";
add_header X-Frame-Options "SAMEORIGIN";

# Rewrite rules
location / {
    try_files $uri $uri/ /index.html;
}
```

## 5. Domain & SSL

### Connect Domain
1. Update domain nameservers to your hosting provider
2. Wait for DNS propagation (up to 48 hours)
3. Verify domain points to your server

### Install SSL Certificate
1. **Let's Encrypt** (Free)
   - Use Auto SSL in cPanel
   - Or use Certbot: `certbot certonly --webroot -w /path/to/public_html -d ceraview.com`

2. **Paid SSL**
   - Purchase from certificate authority
   - Follow their installation instructions
   - Update your cPanel SSL settings

3. **Force HTTPS**
   Add to `.htaccess`:
   ```apache
   RewriteEngine On
   RewriteCond %{HTTPS} off
   RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   ```

## 6. Testing & Verification

### Test Locally First
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server

# Visit http://localhost:8000
```

### Test on Server
1. **Page Loading**
   - [ ] All pages load without errors
   - [ ] No 404 errors
   - [ ] CSS styles load properly

2. **Functionality**
   - [ ] Theme toggle works
   - [ ] Navigation links work
   - [ ] File uploads work
   - [ ] File downloads work
   - [ ] Forms submit correctly

3. **Performance**
   - [ ] Pages load in < 2 seconds
   - [ ] Images display correctly
   - [ ] No console errors

4. **SEO**
   - [ ] Meta tags present
   - [ ] Sitemap accessible
   - [ ] robots.txt accessible
   - [ ] Title tags unique

5. **Security**
   - [ ] HTTPS enforced
   - [ ] No mixed content warnings
   - [ ] Security headers present

6. **Mobile**
   - [ ] Responsive on all sizes
   - [ ] Touch targets adequate
   - [ ] No horizontal scroll

## 7. Post-Deployment

### Analytics Setup (Optional)
Add Google Analytics:
```html
<!-- Add before </head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### SEO Submission
1. Google Search Console
   - Add property
   - Submit sitemap.xml
   - Request indexing
   - Monitor search performance

2. Bing Webmaster Tools
   - Add website
   - Submit sitemap.xml

3. Other Search Engines
   - Yandex, Baidu, DuckDuckGo

### Monitoring & Maintenance

**Weekly**
- [ ] Check error logs
- [ ] Verify uptime
- [ ] Check analytics

**Monthly**
- [ ] Update plugins/libraries
- [ ] Review performance metrics
- [ ] Check security issues
- [ ] Backup database

**Quarterly**
- [ ] Full security audit
- [ ] Performance optimization
- [ ] User feedback review
- [ ] Update content as needed

## 8. Troubleshooting

### Pages Show 404
- Check file paths in HTML files
- Verify .htaccess is correct
- Check file permissions
- Restart web server

### CSS Not Loading
- Check file path in link tag
- Verify CSS file uploaded
- Check caching (hard refresh: Ctrl+Shift+R)
- Check server logs

### Dark Mode Not Working
- Check localStorage is enabled
- Verify JavaScript loading
- Check browser console for errors
- Try private/incognito mode

### File Upload Not Working
- Check file size limits
- Verify browser supports FileReader API
- Check file format
- Clear browser cache

### Slow Loading
- Enable gzip compression
- Optimize images
- Enable caching
- Use CDN for static files
- Consider upgrading hosting

## 9. Backup & Recovery

### Regular Backups
```bash
# Weekly backup
tar -czf backup-$(date +%Y%m%d).tar.gz /path/to/public_html/

# Upload to cloud storage
aws s3 cp backup-*.tar.gz s3://your-backup-bucket/
```

### Recovery Procedure
```bash
# List available backups
aws s3 ls s3://your-backup-bucket/

# Download backup
aws s3 cp s3://your-backup-bucket/backup-20240204.tar.gz .

# Extract backup
tar -xzf backup-20240204.tar.gz
```

## 10. Performance Optimization

### Minimize CSS/JavaScript (Optional)
```bash
# Using UglifyJS
uglifyjs styles.css -o styles.min.css

# Using Terser
terser script.js -o script.min.js
```

### Image Optimization
```bash
# Using ImageMagick
convert ceraview.jpeg -strip -interlace Plane -quality 85% ceraview-icon.optimized.jpeg
```

### Enable CDN
1. Use Cloudflare (Free)
   - Add DNS records
   - Enable caching rules
   - Configure security

2. Use AWS CloudFront
   - Create distribution
   - Set cache policies
   - Enable compression

## 11. Security Hardening

### Additional Headers
Add to `.htaccess` or Nginx config:
```
Content-Security-Policy: default-src 'self'
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

### Regular Updates
- Keep server OS updated
- Update web server
- Update SSL certificates
- Monitor for security advisories

### Monitoring
- Set up uptime monitoring (Uptime Robot)
- Configure error logging
- Monitor server resources
- Set up alerts for issues

---

## Quick Deployment Checklist

```bash
# 1. Prepare files
cp -r xlsx-main/* /path/to/deployment/

# 2. Set permissions
chmod 755 /path/to/deployment/
find /path/to/deployment/ -type f -exec chmod 644 {} \;
find /path/to/deployment/ -type d -exec chmod 755 {} \;

# 3. Test locally
python -m http.server 8000

# 4. Upload to server
# (Use FTP, cPanel, or Git)

# 5. Verify on server
# (Check all links and functionality)

# 6. Monitor performance
# (Set up analytics and monitoring)
```

---

**Need Help?**
- Check browser console (F12 → Console)
- Review server error logs
- Check web server documentation
- Contact hosting support

**Last Updated:** February 2026
