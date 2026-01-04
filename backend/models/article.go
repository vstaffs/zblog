package models

import "time"

type Article struct {
	ID          int64     `json:"id"`
	Slug        string    `json:"slug"`
	Title       string    `json:"title"`
	Excerpt     string    `json:"excerpt"`
	Content     string    `json:"content"`
	CoverImage  string    `json:"cover_image"`
	Tags        []string  `json:"tags"`
	ReadingTime int       `json:"reading_time"`
	PublishedAt time.Time `json:"published_at"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// ArticleListItem is a lighter version for list views
type ArticleListItem struct {
	ID          int64     `json:"id"`
	Slug        string    `json:"slug"`
	Title       string    `json:"title"`
	Excerpt     string    `json:"excerpt"`
	CoverImage  string    `json:"cover_image"`
	Tags        []string  `json:"tags"`
	ReadingTime int       `json:"reading_time"`
	PublishedAt time.Time `json:"published_at"`
}
