package database

import (
	"database/sql"
	"encoding/json"
	"log"
	"time"

	"blog-backend/models"

	_ "github.com/mattn/go-sqlite3"
)

var DB *sql.DB

func InitDB(dataSourceName string) error {
	var err error
	DB, err = sql.Open("sqlite3", dataSourceName)
	if err != nil {
		return err
	}

	if err = DB.Ping(); err != nil {
		return err
	}

	if err = createTables(); err != nil {
		return err
	}

	// Seed sample data if empty
	if err = seedData(); err != nil {
		log.Printf("Warning: Failed to seed data: %v", err)
	}

	return nil
}

func createTables() error {
	query := `
	CREATE TABLE IF NOT EXISTS articles (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		slug TEXT UNIQUE NOT NULL,
		title TEXT NOT NULL,
		excerpt TEXT NOT NULL,
		content TEXT NOT NULL,
		cover_image TEXT,
		tags TEXT NOT NULL DEFAULT '[]',
		reading_time INTEGER NOT NULL DEFAULT 5,
		published_at DATETIME NOT NULL,
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	);
	CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
	CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at);

	CREATE TABLE IF NOT EXISTS settings (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		key TEXT UNIQUE NOT NULL,
		value TEXT NOT NULL DEFAULT '',
		updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		username TEXT UNIQUE NOT NULL,
		password_hash TEXT NOT NULL,
		email TEXT NOT NULL DEFAULT '',
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS moments (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		content TEXT NOT NULL,
		user_id INTEGER NOT NULL,
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (user_id) REFERENCES users(id)
	);
	CREATE INDEX IF NOT EXISTS idx_moments_created_at ON moments(created_at);
	CREATE INDEX IF NOT EXISTS idx_moments_user_id ON moments(user_id);
	`
	_, err := DB.Exec(query)
	if err != nil {
		return err
	}

	// Initialize default settings if not exist
	if err := initDefaultSettings(); err != nil {
		return err
	}

	// Create default admin user if not exists
	return initDefaultAdmin()
}

func initDefaultAdmin() error {
	var count int
	err := DB.QueryRow("SELECT COUNT(*) FROM users").Scan(&count)
	if err != nil {
		return err
	}

	if count > 0 {
		return nil
	}

	// Default admin password: admin123 (should be changed after first login)
	// bcrypt hash of "admin123"
	defaultHash := "$2a$10$Jsc.0JKE00ce1fWVh0SX/OXD53E4FoPgBZLMQJ9DCg7JEslqawj5a"

	_, err = DB.Exec(`
		INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)
	`, "admin", defaultHash, "admin@example.com")

	if err != nil {
		return err
	}

	log.Println("Created default admin user (username: admin, password: admin123)")
	return nil
}

func initDefaultSettings() error {
	defaults := map[string]string{
		"site_title":       "Zero.blog",
		"site_description": "个人技术博客 - 分享前端、后端、系统设计等技术文章",
		"author_name":      "Zero",
		"author_bio":       "全栈工程师 / 开源爱好者 / 技术博主",
		"author_avatar":    "",
		"author_location":  "中国 · 北京",
		"author_status":    "开放机会中",
		"about_content":    "我是一名热爱技术的全栈工程师，专注于构建高质量、可扩展的 Web 应用。我相信好的代码不仅仅是能工作的代码，更是清晰、可维护、优雅的代码。\n\n在过去的几年里，我参与了从初创公司到大型企业的多个项目，积累了丰富的全栈开发经验。我尤其对系统架构设计、性能优化和开发者体验有浓厚的兴趣。\n\n工作之余，我喜欢写技术博客分享我的学习心得，参与开源项目，以及探索新技术。如果你对我的工作感兴趣，或者想要交流技术，欢迎随时联系我！",
		"skills":           "React,TypeScript,Go,Node.js,PostgreSQL,Redis,Docker,Kubernetes,AWS,System Design",
		"github_url":       "https://github.com",
		"twitter_url":      "https://twitter.com",
		"email":            "hello@example.com",
		"linkedin_url":     "",
	}

	for key, value := range defaults {
		_, err := DB.Exec(`
			INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)
		`, key, value)
		if err != nil {
			return err
		}
	}
	return nil
}

func seedData() error {
	var count int
	err := DB.QueryRow("SELECT COUNT(*) FROM articles").Scan(&count)
	if err != nil {
		return err
	}

	if count > 0 {
		return nil
	}

	sampleArticles := []models.Article{
		{
			Slug:    "building-modern-web-apps-with-react-and-go",
			Title:   "使用 React 和 Go 构建现代 Web 应用",
			Excerpt: "探索如何结合 React 前端和 Go 后端构建高性能、可扩展的全栈应用程序。",
			Content: `<p>在现代 Web 开发中，选择正确的技术栈至关重要。React 和 Go 的组合提供了一个强大而高效的解决方案。</p><h2>为什么选择这个技术栈？</h2><p>React 提供了优秀的用户体验和开发者体验，而 Go 则以其简洁的语法和出色的性能著称。</p><h2>项目架构</h2><p>我们将采用前后端分离的架构，前端使用 Vite + React，后端使用 Gin 框架。</p><pre><code>// 示例代码
func main() {
    r := gin.Default()
    r.GET("/api/articles", getArticles)
    r.Run(":8080")
}</code></pre><h2>总结</h2><p>通过合理的架构设计，我们可以构建出高质量的 Web 应用。</p>`,
			CoverImage:  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
			Tags:        []string{"React", "Go", "全栈"},
			ReadingTime: 8,
			PublishedAt: time.Now().AddDate(0, 0, -5),
		},
		{
			Slug:    "understanding-typescript-generics",
			Title:   "深入理解 TypeScript 泛型",
			Excerpt: "泛型是 TypeScript 中最强大的特性之一，本文将深入探讨其原理和最佳实践。",
			Content: `<p>TypeScript 的泛型允许我们创建可重用的组件，同时保持类型安全。</p><h2>什么是泛型？</h2><p>泛型是一种在定义函数、接口或类时不预先指定具体类型，而在使用时再指定类型的特性。</p><pre><code>function identity&lt;T&gt;(arg: T): T {
    return arg;
}

const result = identity&lt;string&gt;("hello");</code></pre><h2>常见使用场景</h2><p>泛型在 React 组件、API 响应类型定义、工具函数等场景中非常有用。</p><h2>高级技巧</h2><p>使用条件类型和映射类型可以创建更复杂的类型工具。</p>`,
			CoverImage:  "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80",
			Tags:        []string{"TypeScript", "前端", "教程"},
			ReadingTime: 12,
			PublishedAt: time.Now().AddDate(0, 0, -10),
		},
		{
			Slug:        "system-design-principles",
			Title:       "系统设计核心原则",
			Excerpt:     "从单体到微服务，探索构建可扩展系统的关键设计原则。",
			Content:     `<p>良好的系统设计是构建可靠、可扩展应用的基础。</p><h2>可扩展性</h2><p>系统应该能够处理不断增长的负载。水平扩展通常比垂直扩展更灵活。</p><h2>可用性</h2><p>通过冗余和故障转移机制确保系统的高可用性。</p><h2>一致性 vs 可用性</h2><p>CAP 定理告诉我们，在分布式系统中，一致性、可用性和分区容错性不可兼得。</p><blockquote>设计系统时，需要根据业务需求做出权衡。</blockquote><h2>实践建议</h2><ul><li>使用缓存减少数据库负载</li><li>实现消息队列解耦组件</li><li>设计无状态服务便于扩展</li></ul>`,
			CoverImage:  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
			Tags:        []string{"系统设计", "架构", "后端"},
			ReadingTime: 15,
			PublishedAt: time.Now().AddDate(0, 0, -15),
		},
		{
			Slug:    "css-modern-layout-techniques",
			Title:   "现代 CSS 布局技术详解",
			Excerpt: "Flexbox 和 Grid 彻底改变了 CSS 布局方式，让我们来深入了解这些强大的工具。",
			Content: `<p>CSS 布局在过去几年发生了巨大变化。让我们探索现代布局技术。</p><h2>Flexbox</h2><p>Flexbox 是一维布局模型，非常适合组件内部的布局。</p><pre><code>.container {
    display: flex;
    justify-content: space-between;
    align-items: center;
}</code></pre><h2>CSS Grid</h2><p>Grid 是二维布局系统，适合页面级别的布局。</p><pre><code>.grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
}</code></pre><h2>何时使用哪个？</h2><p>一般来说，组件内部用 Flexbox，页面布局用 Grid。但这不是绝对的规则。</p>`,
			CoverImage:  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
			Tags:        []string{"CSS", "前端", "布局"},
			ReadingTime: 10,
			PublishedAt: time.Now().AddDate(0, 0, -20),
		},
	}

	for _, article := range sampleArticles {
		tagsJSON, _ := json.Marshal(article.Tags)
		_, err := DB.Exec(`
			INSERT INTO articles (slug, title, excerpt, content, cover_image, tags, reading_time, published_at)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)
		`, article.Slug, article.Title, article.Excerpt, article.Content, article.CoverImage, string(tagsJSON), article.ReadingTime, article.PublishedAt)
		if err != nil {
			return err
		}
	}

	log.Println("Seeded sample articles")
	return nil
}

func GetAllArticles() ([]models.ArticleListItem, error) {
	rows, err := DB.Query(`
		SELECT id, slug, title, excerpt, cover_image, tags, reading_time, published_at
		FROM articles
		ORDER BY published_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var articles []models.ArticleListItem
	for rows.Next() {
		var a models.ArticleListItem
		var tagsJSON string
		err := rows.Scan(&a.ID, &a.Slug, &a.Title, &a.Excerpt, &a.CoverImage, &tagsJSON, &a.ReadingTime, &a.PublishedAt)
		if err != nil {
			return nil, err
		}
		json.Unmarshal([]byte(tagsJSON), &a.Tags)
		articles = append(articles, a)
	}

	return articles, nil
}

func GetArticleBySlug(slug string) (*models.Article, error) {
	var a models.Article
	var tagsJSON string
	err := DB.QueryRow(`
		SELECT id, slug, title, excerpt, content, cover_image, tags, reading_time, published_at, created_at, updated_at
		FROM articles
		WHERE slug = ?
	`, slug).Scan(&a.ID, &a.Slug, &a.Title, &a.Excerpt, &a.Content, &a.CoverImage, &tagsJSON, &a.ReadingTime, &a.PublishedAt, &a.CreatedAt, &a.UpdatedAt)
	if err != nil {
		return nil, err
	}
	json.Unmarshal([]byte(tagsJSON), &a.Tags)
	return &a, nil
}

func GetAllSlugs() ([]string, error) {
	rows, err := DB.Query("SELECT slug FROM articles ORDER BY published_at DESC")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var slugs []string
	for rows.Next() {
		var slug string
		if err := rows.Scan(&slug); err != nil {
			return nil, err
		}
		slugs = append(slugs, slug)
	}
	return slugs, nil
}

// CreateArticle creates a new article
func CreateArticle(article *models.Article) error {
	tagsJSON, _ := json.Marshal(article.Tags)
	result, err := DB.Exec(`
		INSERT INTO articles (slug, title, excerpt, content, cover_image, tags, reading_time, published_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, article.Slug, article.Title, article.Excerpt, article.Content, article.CoverImage, string(tagsJSON), article.ReadingTime, article.PublishedAt)
	if err != nil {
		return err
	}
	id, _ := result.LastInsertId()
	article.ID = id
	return nil
}

// UpdateArticle updates an existing article
func UpdateArticle(slug string, article *models.Article) error {
	tagsJSON, _ := json.Marshal(article.Tags)
	_, err := DB.Exec(`
		UPDATE articles 
		SET title = ?, excerpt = ?, content = ?, cover_image = ?, tags = ?, reading_time = ?, published_at = ?, updated_at = CURRENT_TIMESTAMP
		WHERE slug = ?
	`, article.Title, article.Excerpt, article.Content, article.CoverImage, string(tagsJSON), article.ReadingTime, article.PublishedAt, slug)
	return err
}

// DeleteArticle deletes an article by slug
func DeleteArticle(slug string) error {
	result, err := DB.Exec("DELETE FROM articles WHERE slug = ?", slug)
	if err != nil {
		return err
	}
	rows, _ := result.RowsAffected()
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

// GetSetting retrieves a single setting by key
func GetSetting(key string) (string, error) {
	var value string
	err := DB.QueryRow("SELECT value FROM settings WHERE key = ?", key).Scan(&value)
	if err != nil {
		return "", err
	}
	return value, nil
}

// GetAllSettings retrieves all settings as a map
func GetAllSettings() (map[string]string, error) {
	rows, err := DB.Query("SELECT key, value FROM settings")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	settings := make(map[string]string)
	for rows.Next() {
		var key, value string
		if err := rows.Scan(&key, &value); err != nil {
			return nil, err
		}
		settings[key] = value
	}
	return settings, nil
}

// UpdateSetting updates a single setting
func UpdateSetting(key, value string) error {
	_, err := DB.Exec(`
		INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP
	`, key, value, value)
	return err
}

// UpdateSettings updates multiple settings at once
func UpdateSettings(settings map[string]string) error {
	tx, err := DB.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	stmt, err := tx.Prepare(`
		INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP
	`)
	if err != nil {
		return err
	}
	defer stmt.Close()

	for key, value := range settings {
		if _, err := stmt.Exec(key, value, value); err != nil {
			return err
		}
	}

	return tx.Commit()
}

// GetUserByUsername retrieves a user by username
func GetUserByUsername(username string) (*models.User, error) {
	var user models.User
	err := DB.QueryRow(`
		SELECT id, username, password_hash, email, created_at, updated_at
		FROM users WHERE username = ?
	`, username).Scan(&user.ID, &user.Username, &user.PasswordHash, &user.Email, &user.CreatedAt, &user.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// GetUserByID retrieves a user by ID
func GetUserByID(id int64) (*models.User, error) {
	var user models.User
	err := DB.QueryRow(`
		SELECT id, username, password_hash, email, created_at, updated_at
		FROM users WHERE id = ?
	`, id).Scan(&user.ID, &user.Username, &user.PasswordHash, &user.Email, &user.CreatedAt, &user.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// UpdateUserPassword updates a user's password
func UpdateUserPassword(id int64, passwordHash string) error {
	_, err := DB.Exec(`
		UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
	`, passwordHash, id)
	return err
}

// Moment operations

// GetAllMoments retrieves all moments with username
func GetAllMoments() ([]models.MomentListItem, error) {
	rows, err := DB.Query(`
		SELECT m.id, m.content, u.username, m.created_at
		FROM moments m
		JOIN users u ON m.user_id = u.id
		ORDER BY m.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var moments []models.MomentListItem
	for rows.Next() {
		var m models.MomentListItem
		err := rows.Scan(&m.ID, &m.Content, &m.Username, &m.CreatedAt)
		if err != nil {
			return nil, err
		}
		moments = append(moments, m)
	}

	return moments, nil
}

// GetMomentByID retrieves a single moment by ID
func GetMomentByID(id int64) (*models.Moment, error) {
	var m models.Moment
	err := DB.QueryRow(`
		SELECT m.id, m.content, m.user_id, u.username, m.created_at, m.updated_at
		FROM moments m
		JOIN users u ON m.user_id = u.id
		WHERE m.id = ?
	`, id).Scan(&m.ID, &m.Content, &m.UserID, &m.Username, &m.CreatedAt, &m.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &m, nil
}

// CreateMoment creates a new moment
func CreateMoment(moment *models.Moment) error {
	result, err := DB.Exec(`
		INSERT INTO moments (content, user_id) VALUES (?, ?)
	`, moment.Content, moment.UserID)
	if err != nil {
		return err
	}
	id, _ := result.LastInsertId()
	moment.ID = id
	moment.CreatedAt = time.Now()
	moment.UpdatedAt = time.Now()
	return nil
}

// UpdateMoment updates an existing moment
func UpdateMoment(id int64, content string) error {
	_, err := DB.Exec(`
		UPDATE moments SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
	`, content, id)
	return err
}

// DeleteMoment deletes a moment by ID
func DeleteMoment(id int64) error {
	result, err := DB.Exec("DELETE FROM moments WHERE id = ?", id)
	if err != nil {
		return err
	}
	rows, _ := result.RowsAffected()
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}
