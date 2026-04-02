package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"time"

	_ "github.com/go-sql-driver/mysql"
)

func main() {
	host := os.Getenv("DB_HOST")
	user := os.Getenv("DB_USER")
	pass := os.Getenv("DB_PASSWORD")
	dbname := os.Getenv("DB_NAME")

	// 尝试多个端口
	ports := []string{"3306", "3307", "9911"}
	
	for _, port := range ports {
		fmt.Printf("Trying port %s...\n", port)
		dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/?timeout=5s", user, pass, host, port)
		
		db, err := sql.Open("mysql", dsn)
		if err != nil {
			fmt.Printf("  Open error: %v\n", err)
			continue
		}
		
		db.SetMaxOpenConns(1)
		db.SetConnMaxLifetime(time.Second)
		
		time.Sleep(500 * time.Millisecond)
		
		if err := db.Ping(); err != nil {
			fmt.Printf("  Ping error: %v\n", err)
			db.Close()
			continue
		}
		
		fmt.Printf("Connected on port %s!\n", port)
		
		// 创建数据库
		_, err = db.Exec("CREATE DATABASE IF NOT EXISTS " + dbname + " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
		if err != nil {
			log.Fatal("Create DB error:", err)
		}
		fmt.Printf("Database %s ready\n", dbname)
		
		// 创建表
		_, err = db.Exec(`CREATE TABLE IF NOT EXISTS users (
			id VARCHAR(36) PRIMARY KEY,
			email VARCHAR(255) UNIQUE NOT NULL,
			password_hash VARCHAR(255) NOT NULL,
			nickname VARCHAR(100) NOT NULL,
			phone VARCHAR(20),
			avatar VARCHAR(500),
			role VARCHAR(20) NOT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
			INDEX idx_email (email)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
		if err != nil {
			log.Fatal("Create users table error:", err)
		}
		fmt.Println("Users table created!")
		
		db.Close()
		fmt.Println("Database initialization complete!")
		return
	}
	
	log.Fatal("Could not connect to any port")
}
