package handlers

import (
	"net/http"
	"strings"

	"blog-backend/database"
	"blog-backend/models"

	"github.com/gin-gonic/gin"
)

// GetSettings returns all site settings
func GetSettings(c *gin.Context) {
	settings, err := database.GetAllSettings()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch settings"})
		return
	}

	// Convert skills string to array
	skillsStr := settings["skills"]
	var skills []string
	if skillsStr != "" {
		skills = strings.Split(skillsStr, ",")
		for i := range skills {
			skills[i] = strings.TrimSpace(skills[i])
		}
	} else {
		skills = []string{}
	}

	config := models.SiteConfig{
		SiteTitle:       settings["site_title"],
		SiteDescription: settings["site_description"],
		AuthorName:      settings["author_name"],
		AuthorBio:       settings["author_bio"],
		AuthorAvatar:    settings["author_avatar"],
		AuthorLocation:  settings["author_location"],
		AuthorStatus:    settings["author_status"],
		AboutContent:    settings["about_content"],
		Skills:          skills,
		GithubURL:       settings["github_url"],
		TwitterURL:      settings["twitter_url"],
		Email:           settings["email"],
		LinkedInURL:     settings["linkedin_url"],
	}

	c.JSON(http.StatusOK, config)
}

// UpdateSettingsRequest is the request body for updating settings
type UpdateSettingsRequest struct {
	SiteTitle       *string  `json:"site_title"`
	SiteDescription *string  `json:"site_description"`
	AuthorName      *string  `json:"author_name"`
	AuthorBio       *string  `json:"author_bio"`
	AuthorAvatar    *string  `json:"author_avatar"`
	AuthorLocation  *string  `json:"author_location"`
	AuthorStatus    *string  `json:"author_status"`
	AboutContent    *string  `json:"about_content"`
	Skills          []string `json:"skills"`
	GithubURL       *string  `json:"github_url"`
	TwitterURL      *string  `json:"twitter_url"`
	Email           *string  `json:"email"`
	LinkedInURL     *string  `json:"linkedin_url"`
}

// UpdateSettings updates site settings
func UpdateSettings(c *gin.Context) {
	var req UpdateSettingsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := make(map[string]string)

	if req.SiteTitle != nil {
		updates["site_title"] = *req.SiteTitle
	}
	if req.SiteDescription != nil {
		updates["site_description"] = *req.SiteDescription
	}
	if req.AuthorName != nil {
		updates["author_name"] = *req.AuthorName
	}
	if req.AuthorBio != nil {
		updates["author_bio"] = *req.AuthorBio
	}
	if req.AuthorAvatar != nil {
		updates["author_avatar"] = *req.AuthorAvatar
	}
	if req.AuthorLocation != nil {
		updates["author_location"] = *req.AuthorLocation
	}
	if req.AuthorStatus != nil {
		updates["author_status"] = *req.AuthorStatus
	}
	if req.AboutContent != nil {
		updates["about_content"] = *req.AboutContent
	}
	if req.Skills != nil {
		updates["skills"] = strings.Join(req.Skills, ",")
	}
	if req.GithubURL != nil {
		updates["github_url"] = *req.GithubURL
	}
	if req.TwitterURL != nil {
		updates["twitter_url"] = *req.TwitterURL
	}
	if req.Email != nil {
		updates["email"] = *req.Email
	}
	if req.LinkedInURL != nil {
		updates["linkedin_url"] = *req.LinkedInURL
	}

	if len(updates) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No settings to update"})
		return
	}

	if err := database.UpdateSettings(updates); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update settings"})
		return
	}

	// Return updated settings
	GetSettings(c)
}

