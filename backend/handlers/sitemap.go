package handlers

import (
	"fmt"
	"net/http"
	"time"

	"blog-backend/database"

	"github.com/gin-gonic/gin"
)

const siteURL = "https://example.com"

func GetSitemap(c *gin.Context) {
	slugs, err := database.GetAllSlugs()
	if err != nil {
		c.String(http.StatusInternalServerError, "Failed to generate sitemap")
		return
	}

	xml := `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`

	// Add static pages
	staticPages := []string{"", "/articles", "/about"}
	for _, page := range staticPages {
		xml += fmt.Sprintf(`  <url>
    <loc>%s%s</loc>
    <lastmod>%s</lastmod>
    <changefreq>weekly</changefreq>
    <priority>%.1f</priority>
  </url>
`, siteURL, page, time.Now().Format("2006-01-02"), getPriority(page))
	}

	// Add article pages
	for _, slug := range slugs {
		xml += fmt.Sprintf(`  <url>
    <loc>%s/articles/%s</loc>
    <lastmod>%s</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
`, siteURL, slug, time.Now().Format("2006-01-02"))
	}

	xml += `</urlset>`

	c.Header("Content-Type", "application/xml")
	c.String(http.StatusOK, xml)
}

func getPriority(page string) float64 {
	switch page {
	case "":
		return 1.0
	case "/articles":
		return 0.9
	default:
		return 0.7
	}
}

func GetRobotsTxt(c *gin.Context) {
	robots := fmt.Sprintf(`User-agent: *
Allow: /

Sitemap: %s/sitemap.xml
`, siteURL)

	c.Header("Content-Type", "text/plain")
	c.String(http.StatusOK, robots)
}

