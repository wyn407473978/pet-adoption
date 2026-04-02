.PHONY: build run test clean deps

# 构建
build:
	go build -o bin/server cmd/server/main.go

# 运行
run:
	go run cmd/server/main.go

# 测试
test:
	go test -v ./...

# 清理
clean:
	rm -rf bin/

# 依赖
deps:
	go mod download
	go mod tidy

# 代码格式化
fmt:
	go fmt ./...

# 代码检查
lint:
	golangci-lint run

# 数据库初始化 (需要先安装psql客户端)
db-init:
	psql -d pet_adoption -f docs/schema.sql

# 创建数据库
db-create:
	createdb pet_adoption || true

# Docker启动PostgreSQL
db-docker:
	docker run --name pet-adoption-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=pet_adoption -p 5432:5432 -d postgres:15
