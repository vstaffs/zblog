package models

import "time"

// SiteSettings represents the site configuration
type SiteSettings struct {
	ID        int64     `json:"id"`
	Key       string    `json:"key"`
	Value     string    `json:"value"`
	UpdatedAt time.Time `json:"updated_at"`
}

// SiteConfig represents the full site configuration for API response
type SiteConfig struct {
	SiteTitle       string   `json:"site_title"`
	SiteDescription string   `json:"site_description"`
	AuthorName      string   `json:"author_name"`
	AuthorBio       string   `json:"author_bio"`
	AuthorAvatar    string   `json:"author_avatar"`
	AuthorLocation  string   `json:"author_location"`
	AuthorStatus    string   `json:"author_status"`
	AboutContent    string   `json:"about_content"`
	Skills          []string `json:"skills"`
	GithubURL       string   `json:"github_url"`
	TwitterURL      string   `json:"twitter_url"`
	Email           string   `json:"email"`
	LinkedInURL     string   `json:"linkedin_url"`
}

