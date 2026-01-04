package handlers

import (
	"database/sql"
	"net/http"
	"time"

	"blog-backend/database"
	"blog-backend/models"

	"github.com/gin-gonic/gin"
)

func GetArticles(c *gin.Context) {
	articles, err := database.GetAllArticles()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch articles"})
		return
	}

	if articles == nil {
		articles = []models.ArticleListItem{}
	}

	c.JSON(http.StatusOK, articles)
}

func GetArticle(c *gin.Context) {
	slug := c.Param("slug")
	if slug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Slug is required"})
		return
	}

	article, err := database.GetArticleBySlug(slug)
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Article not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch article"})
		return
	}

	c.JSON(http.StatusOK, article)
}

// CreateArticleRequest is the request body for creating an article
type CreateArticleRequest struct {
	Slug        string   `json:"slug" binding:"required"`
	Title       string   `json:"title" binding:"required"`
	Excerpt     string   `json:"excerpt" binding:"required"`
	Content     string   `json:"content" binding:"required"`
	CoverImage  string   `json:"cover_image"`
	Tags        []string `json:"tags"`
	ReadingTime int      `json:"reading_time"`
	PublishedAt string   `json:"published_at"`
}

// CreateArticle creates a new article
func CreateArticle(c *gin.Context) {
	var req CreateArticleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	publishedAt := time.Now()
	if req.PublishedAt != "" {
		if parsed, err := time.Parse(time.RFC3339, req.PublishedAt); err == nil {
			publishedAt = parsed
		}
	}

	if req.ReadingTime == 0 {
		req.ReadingTime = 5
	}

	if req.Tags == nil {
		req.Tags = []string{}
	}

	article := &models.Article{
		Slug:        req.Slug,
		Title:       req.Title,
		Excerpt:     req.Excerpt,
		Content:     req.Content,
		CoverImage:  req.CoverImage,
		Tags:        req.Tags,
		ReadingTime: req.ReadingTime,
		PublishedAt: publishedAt,
	}

	if err := database.CreateArticle(article); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create article"})
		return
	}

	c.JSON(http.StatusCreated, article)
}

// UpdateArticle updates an existing article
func UpdateArticle(c *gin.Context) {
	slug := c.Param("slug")
	if slug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Slug is required"})
		return
	}

	var req CreateArticleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	publishedAt := time.Now()
	if req.PublishedAt != "" {
		if parsed, err := time.Parse(time.RFC3339, req.PublishedAt); err == nil {
			publishedAt = parsed
		}
	}

	if req.Tags == nil {
		req.Tags = []string{}
	}

	article := &models.Article{
		Slug:        req.Slug,
		Title:       req.Title,
		Excerpt:     req.Excerpt,
		Content:     req.Content,
		CoverImage:  req.CoverImage,
		Tags:        req.Tags,
		ReadingTime: req.ReadingTime,
		PublishedAt: publishedAt,
	}

	if err := database.UpdateArticle(slug, article); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update article"})
		return
	}

	c.JSON(http.StatusOK, article)
}

// DeleteArticle deletes an article
func DeleteArticle(c *gin.Context) {
	slug := c.Param("slug")
	if slug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Slug is required"})
		return
	}

	if err := database.DeleteArticle(slug); err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Article not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete article"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Article deleted"})
}

