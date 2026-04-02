package main

import (
	"log"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

var jwtSecret = []byte("pet-adoption-secret-key-2026")

type User struct {
	ID       string `json:"id"`
	Email    string `json:"email"`
	Nickname string `json:"nickname"`
	Password string `json:"-"`
	Role     string `json:"role"`
}

type Pet struct {
	ID       string   `json:"id"`
	Name     string   `json:"name"`
	Type     string   `json:"type"`
	Breed    string   `json:"breed"`
	Age      int      `json:"age"`
	Gender   string   `json:"gender"`
	Images   []string `json:"images"`
	Status   string   `json:"status"`
	Health   string   `json:"health"`
	Location string   `json:"location"`
	Fee      int      `json:"fee"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Nickname string `json:"nickname"`
	Role     string `json:"role"`
}

// 内存存储
var users = map[string]*User{}
var pets = []Pet{
	{ID: uuid.New().String(), Name: "旺财", Type: "dog", Breed: "中华田园犬", Age: 12, Gender: "male", Images: []string{"https://img.dpmai.com/pet1.jpg"}, Status: "available", Health: "已疫苗", Location: "北京", Fee: 0},
	{ID: uuid.New().String(), Name: "小白", Type: "cat", Breed: "英短", Age: 6, Gender: "female", Images: []string{"https://img.dpmai.com/pet2.jpg"}, Status: "available", Health: "已疫苗已绝育", Location: "上海", Fee: 200},
	{ID: uuid.New().String(), Name: "花花", Type: "dog", Breed: "柯基", Age: 18, Gender: "female", Images: []string{"https://img.dpmai.com/pet3.jpg"}, Status: "available", Health: "已疫苗", Location: "广州", Fee: 500},
	{ID: uuid.New().String(), Name: "黑子", Type: "cat", Breed: "狸花", Age: 3, Gender: "male", Images: []string{"https://img.dpmai.com/pet4.jpg"}, Status: "available", Health: "健康", Location: "深圳", Fee: 0},
}

func main() {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	// CORS
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	api := r.Group("/api/v1")
	{
		// 公开接口
		api.GET("/pets", func(c *gin.Context) {
			c.JSON(200, gin.H{"code": 0, "data": pets})
		})

		api.GET("/pets/:id", func(c *gin.Context) {
			id := c.Param("id")
			for _, p := range pets {
				if p.ID == id {
					c.JSON(200, gin.H{"code": 0, "data": p})
					return
				}
			}
			c.JSON(404, gin.H{"code": 404, "message": "宠物不存在"})
		})

		// 注册
		api.POST("/auth/register", func(c *gin.Context) {
			var req RegisterRequest
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(400, gin.H{"code": 400, "message": "参数错误"})
				return
			}
			if _, exists := users[req.Email]; exists {
				c.JSON(400, gin.H{"code": 400, "message": "邮箱已注册"})
				return
			}
			hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
			user := &User{
				ID:       uuid.New().String(),
				Email:    req.Email,
				Nickname: req.Nickname,
				Password: string(hash),
				Role:     req.Role,
			}
			users[req.Email] = user
			token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{"user_id": user.ID})
			tokenStr, _ := token.SignedString(jwtSecret)
			c.JSON(200, gin.H{"code": 0, "data": gin.H{"token": tokenStr, "user": user}})
		})

		// 登录
		api.POST("/auth/login", func(c *gin.Context) {
			var req LoginRequest
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(400, gin.H{"code": 400, "message": "参数错误"})
				return
			}
			user, exists := users[req.Email]
			if !exists {
				c.JSON(401, gin.H{"code": 401, "message": "账号或密码错误"})
				return
			}
			if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
				c.JSON(401, gin.H{"code": 401, "message": "账号或密码错误"})
				return
			}
			token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{"user_id": user.ID})
			tokenStr, _ := token.SignedString(jwtSecret)
			c.JSON(200, gin.H{"code": 0, "data": gin.H{"token": tokenStr, "user": user}})
		})
	}

	// 健康检查
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "mode": "memory"})
	})

	log.Printf("Server starting on :8080 (memory mode)")
	r.Run(":8080")
}
