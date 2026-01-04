package handlers

import (
	"net/http"
	"os/exec"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

// GitInfo represents git repository information
type GitInfo struct {
	Branch     string `json:"branch"`
	Commit     string `json:"commit"`
	CommitShort string `json:"commit_short"`
	Tag        string `json:"tag"`
	CommitTime string `json:"commit_time"`
	BuildTime  string `json:"build_time"`
}

// runGitCommand executes a git command and returns the output
func runGitCommand(args ...string) string {
	cmd := exec.Command("git", args...)
	// Try to run from parent directory if in backend folder
	cmd.Dir = ".."
	output, err := cmd.Output()
	if err != nil {
		// Try current directory as fallback
		cmd = exec.Command("git", args...)
		output, err = cmd.Output()
		if err != nil {
			return ""
		}
	}
	return strings.TrimSpace(string(output))
}

// GetVersion returns git version information
func GetVersion(c *gin.Context) {
	branch := runGitCommand("rev-parse", "--abbrev-ref", "HEAD")
	commit := runGitCommand("rev-parse", "HEAD")
	commitShort := runGitCommand("rev-parse", "--short", "HEAD")
	tag := runGitCommand("describe", "--tags", "--abbrev=0", "--always")
	commitTime := runGitCommand("log", "-1", "--format=%ci")

	// Parse and format commit time
	formattedCommitTime := commitTime
	if commitTime != "" {
		if t, err := time.Parse("2006-01-02 15:04:05 -0700", commitTime); err == nil {
			formattedCommitTime = t.Format("2006-01-02 15:04")
		}
	}

	info := GitInfo{
		Branch:      branch,
		Commit:      commit,
		CommitShort: commitShort,
		Tag:         tag,
		CommitTime:  formattedCommitTime,
		BuildTime:   time.Now().Format("2006-01-02 15:04"),
	}

	c.JSON(http.StatusOK, info)
}

