# 后端团队技能矩阵 (backend-v2)

## 1. 技术栈

### 目的
掌握 backend-v2 项目核心技术栈。

### 标准

- **Node.js 18+**: 必修
  - 异步编程模型
  - 事件循环机制
  - 模块系统（CommonJS）

- **Express.js 5.x**: 必修
  - 路由定义和中间件
  - 请求/响应处理
  - 错误处理机制

- **Prisma 5.x**: 必修
  - Schema 定义和迁移
  - CRUD 操作
  - 关联查询

- **PostgreSQL**: 必修
  - 数据库设计
  - SQL 查询优化
  - 事务处理

### 示例

```javascript
// Express 路由定义
const express = require('express');
const router = express.Router();
const UserController = require('./controllers/UserController');

router.post('/', UserController.createUser);
router.get('/:id', UserController.getUser);

module.exports = router;

// Prisma 查询
const users = await prisma.user.findMany({
  where: { status: 1 },
  include: { role: true },
  skip: 0,
  take: 10
});
```

## 2. 架构能力

### 目的
掌握 DDD 分层架构和代码组织。

### 标准

- **DDD 分层架构**: 必修
  - API 层（controllers, routes, middlewares）
  - 应用层（services, dtos）
  - 领域层（entities, repositories, events）
  - 基础设施层（db, logger, repositories）

- **Repository 模式**: 必修
  - 接口定义与实现分离
  - 数据访问封装
  - 依赖注入

### 示例

```javascript
// 领域层 - 仓储接口
// src/domain/repositories/UserRepository.js
class UserRepository {
  async findById(id) { }
  async save(user) { }
  async delete(id) { }
}

module.exports = UserRepository;

// 基础设施层 - 仓储实现
// src/infrastructure/repositories/PrismaUserRepository.js
const UserRepository = require('../../domain/repositories/UserRepository');
const prisma = require('../db/prisma');

class PrismaUserRepository extends UserRepository {
  async findById(id) {
    return prisma.user.findUnique({ where: { id } });
  }
}

module.exports = PrismaUserRepository;
```

## 3. API 开发

### 目的
掌握 RESTful API 设计和实现。

### 标准

- **路由设计**: 必修
  - 资源命名规范
  - HTTP 方法正确使用
  - 参数验证

- **响应格式**: 必修
  - 统一成功响应
  - 统一错误响应
  - 状态码规范

### 示例

```javascript
// 控制器实现
class UserController {
  static async createUser(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({
        success: true,
        data: user,
        traceId: req.traceId
      });
    } catch (err) {
      err.statusCode = 400;
      next(err);
    }
  }
}
```

## 4. 数据库开发

### 目的
掌握 Prisma ORM 和数据库操作。

### 标准

- **Schema 定义**: 必修
  - 模型和字段映射
  - 索引和约束
  - 关联关系

- **数据操作**: 必修
  - 基础 CRUD
  - 关联查询
  - 分页查询

### 示例

```prisma
// Schema 定义
model User {
  id           Int      @id @default(autoincrement())
  username     String   @unique @map("username")
  nickname     String   @map("nickname")
  passwordHash String   @map("password_hash")
  status       Int      @default(1) @map("status")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  role   Role?  @relation(fields: [roleId], references: [id])
  roleId Int?   @map("role_id")

  @@map("users")
  @@index([username])
  @@index([status])
}
```

### 数据库命令

```bash
# 生成 Prisma Client
npm run prisma:generate

# 执行迁移
npm run prisma:migrate

# 查看数据库
npx prisma studio
```

## 5. 测试能力

### 目的
掌握单元测试和集成测试。

### 标准

- **Jest 测试框架**: 必修
  - 测试用例编写
  - Mock 使用
  - 覆盖率报告

### 示例

```javascript
// 控制器测试
const request = require('supertest');
const app = require('../../src/api');

describe('UserController', () => {
  it('should create a user', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ username: 'test', nickname: 'Test User' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
  });
});
```

### 测试命令

```bash
# 运行测试
npm test

# 生成覆盖率报告
npm run test:coverage
```

## 6. 工程化能力

### 目的
掌握代码质量和开发效率工具。

### 标准

- **ESLint**: 必修
  - 代码规范检查
  - 自动修复

- **Husky**: 必修
  - Git hooks
  - pre-commit 检查

### 命令

```bash
# 代码检查
npm run lint

# 自动修复
npm run lint:fix

# Git hooks 初始化
npm run prepare
```

## 7. 监控运维

### 目的
掌握应用监控和日志管理。

### 标准

- **Prometheus 指标**: 必修
  - 默认指标收集
  - 自定义指标
  - `/metrics` 端点

- **Winston 日志**: 必修
  - 日志级别
  - 日志格式
  - 请求追踪

### 示例

```javascript
// 日志使用
const logger = require('../infrastructure/logger');

logger.info('用户创建成功', {
  userId: user.id,
  username: user.username
});

logger.error('操作失败', { error: err });
```

### 系统端点

| 端点 | 说明 |
|------|------|
| GET /health | 健康检查 |
| GET /metrics | Prometheus 指标 |

---

**版本**: v2.0.0
**更新日期**: 2026-04-13
