package main

import (
	"log"
	"os"
	"path/filepath"

	"blog-backend/database"
	"blog-backend/handlers"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize database
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./blog.db"
	}

	if err := database.InitDB(dbPath); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}

	// Setup Gin
	if os.Getenv("GO_ENV") == "production" {
		gin.SetMode(gin.ReleaseMode)
	}
	r := gin.Default()

	// CORS configuration
	allowedOrigins := []string{"http://localhost:5173", "http://localhost:3000"}
	if os.Getenv("GO_ENV") == "production" {
		allowedOrigins = []string{"https://zsai010.com", "https://www.zsai010.com"}
	}
	r.Use(cors.New(cors.Config{
		AllowOrigins:     allowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		AllowCredentials: true,
	}))

	// API routes (public)
	api := r.Group("/api")
	{
		api.GET("/articles", handlers.GetArticles)
		api.GET("/articles/:slug", handlers.GetArticle)
		api.GET("/settings", handlers.GetSettings)
		api.GET("/version", handlers.GetVersion)
		api.GET("/moments", handlers.GetMoments)
		api.GET("/moments/:id", handlers.GetMoment)
	}

	// Auth routes
	auth := r.Group("/api/auth")
	{
		auth.POST("/login", handlers.Login)
	}

	// Admin API routes (protected)
	admin := r.Group("/api/admin")
	admin.Use(handlers.AuthMiddleware())
	{
		admin.GET("/me", handlers.GetCurrentUser)
		admin.PUT("/password", handlers.ChangePassword)
		admin.POST("/articles", handlers.CreateArticle)
		admin.PUT("/articles/:slug", handlers.UpdateArticle)
		admin.DELETE("/articles/:slug", handlers.DeleteArticle)
		admin.PUT("/settings", handlers.UpdateSettings)
		admin.POST("/moments", handlers.CreateMoment)
		admin.PUT("/moments/:id", handlers.UpdateMoment)
		admin.DELETE("/moments/:id", handlers.DeleteMoment)
	}

	// SEO routes
	r.GET("/sitemap.xml", handlers.GetSitemap)
	r.GET("/robots.txt", handlers.GetRobotsTxt)

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// In production, serve static files from Vike build (SPA mode)
	isProd := os.Getenv("GO_ENV") == "production"
	if isProd {
		distDir := os.Getenv("DIST_DIR")
		if distDir == "" {
			distDir = "../frontend/dist/client"
		}
		absDistDir, _ := filepath.Abs(distDir)
		log.Printf("Serving static files from: %s", absDistDir)

		// Serve static assets (JS, CSS, images with hash)
		r.Static("/assets", filepath.Join(absDistDir, "assets"))

		// Serve favicon and other static files
		r.StaticFile("/vite.svg", filepath.Join(absDistDir, "vite.svg"))

		// SPA fallback: serve index.html for all other routes
		r.NoRoute(func(c *gin.Context) {
			c.File(filepath.Join(absDistDir, "index.html"))
		})
	}

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s (production=%v)", port, isProd)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
