package handlers

import (
	"database/sql"
	"net/http"
	"strconv"

	"blog-backend/database"
	"blog-backend/models"

	"github.com/gin-gonic/gin"
)

// GetMoments returns all moments
func GetMoments(c *gin.Context) {
	moments, err := database.GetAllMoments()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch moments"})
		return
	}

	if moments == nil {
		moments = []models.MomentListItem{}
	}

	c.JSON(http.StatusOK, moments)
}

// GetMoment returns a single moment by ID
func GetMoment(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	moment, err := database.GetMomentByID(id)
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Moment not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch moment"})
		return
	}

	c.JSON(http.StatusOK, moment)
}

// CreateMomentRequest is the request body for creating a moment
type CreateMomentRequest struct {
	Content string `json:"content" binding:"required,min=1,max=500"`
}

// CreateMoment creates a new moment
func CreateMoment(c *gin.Context) {
	var req CreateMomentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "内容不能为空且不能超过500字符"})
		return
	}

	// Get user from context (set by AuthMiddleware)
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "请先登录"})
		return
	}

	// Get username
	user, err := database.GetUserByID(userID.(int64))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user info"})
		return
	}

	moment := &models.Moment{
		Content:  req.Content,
		UserID:   userID.(int64),
		Username: user.Username,
	}

	if err := database.CreateMoment(moment); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create moment"})
		return
	}

	c.JSON(http.StatusCreated, moment)
}

// UpdateMomentRequest is the request body for updating a moment
type UpdateMomentRequest struct {
	Content string `json:"content" binding:"required,min=1,max=500"`
}

// UpdateMoment updates an existing moment
func UpdateMoment(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var req UpdateMomentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "内容不能为空且不能超过500字符"})
		return
	}

	// Check if moment exists and belongs to user
	userID, _ := c.Get("userID")
	moment, err := database.GetMomentByID(id)
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Moment not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch moment"})
		return
	}

	if moment.UserID != userID.(int64) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only edit your own moments"})
		return
	}

	if err := database.UpdateMoment(id, req.Content); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update moment"})
		return
	}

	moment.Content = req.Content
	c.JSON(http.StatusOK, moment)
}

// DeleteMoment deletes a moment
func DeleteMoment(c *gin.Context) {
	idStr := c.Param("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	// Check if moment exists and belongs to user
	userID, _ := c.Get("userID")
	moment, err := database.GetMomentByID(id)
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Moment not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch moment"})
		return
	}

	if moment.UserID != userID.(int64) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own moments"})
		return
	}

	if err := database.DeleteMoment(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete moment"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Moment deleted"})
}

