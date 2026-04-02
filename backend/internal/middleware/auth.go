package middleware

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"pet-adoption-backend/internal/model"
	"pet-adoption-backend/internal/repository"
	"pet-adoption-backend/pkg/utils"
)

// UserRepositoryProvider 接口用于获取用户仓储
type UserRepositoryProvider interface {
	GetByID(ctx context.Context, id interface{}) (*model.User, error)
}

// ContextKey 上下文键类型
type ContextKey string

const UserContextKey ContextKey = "user"

// AuthMiddleware JWT认证中间件
func AuthMiddleware(jwtManager *utils.JWTManager, userRepo *repository.UserRepository) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "authorization header required"})
			return
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid authorization header format"})
			return
		}

		claims, err := jwtManager.Validate(parts[1])
		if err != nil {
			status := http.StatusUnauthorized
			message := "invalid token"
			if err == utils.ErrExpiredToken {
				message = "token has expired"
			}
			c.AbortWithStatusJSON(status, gin.H{"error": message})
			return
		}

		// 从数据库加载完整用户信息
		ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
		defer cancel()

		user, err := userRepo.GetByID(ctx, claims.UserID)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "user not found"})
			return
		}

		c.Set("user", user)
		c.Next()
	}
}

// RescuerOnly 仅救助者中间件
func RescuerOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		user, exists := c.Get("user")
		if !exists {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}

		currentUser := user.(*model.User)
		if currentUser.Role != model.RoleRescuer {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "rescuer role required"})
			return
		}
		c.Next()
	}
}
