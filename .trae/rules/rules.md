# Backend-v2 项目开发规范

## 一、项目概述

### 1.1 技术栈

- 运行时：Node.js 18+
- 框架：Express.js 5.x
- 语言：JavaScript（ES6+）
- 数据库：PostgreSQL
- ORM：Prisma 5.x
- 认证：JWT（jsonwebtoken）
- 日志：Winston
- 监控：Prometheus
- API文档：Swagger

### 1.2 目录结构

```
src/
├── api/                      # API 层
│   ├── controllers/          # 控制器
│   ├── routes/               # 路由定义
│   ├── middlewares/          # 中间件
│   └── index.js              # 入口文件
├── application/             # 应用层
│   ├── dtos/                # 数据传输对象
│   └── services/             # 服务层
├── domain/                   # 领域层
│   ├── entities/            # 实体
│   ├── events/              # 领域事件
│   └── repositories/        # 仓储接口
├── infrastructure/          # 基础设施层
│   ├── config/             # 配置
│   ├── db/                  # 数据库连接和 Schema
│   ├── logger/              # 日志
│   └── repositories/        # 仓储实现
└── tests/                   # 测试文件
    ├── api/
    ├── application/
    ├── domain/
    └── infrastructure/
```

### 1.3 数据模型

| 模型 | 说明 | 主要字段 |
|------|------|----------|
| User | 用户 | id, username, nickname, passwordHash, email, phone, avatar, roleId, status |
| Role | 角色 | id, name, code, description, status |
| Permission | 权限 | id, name, code, description |
| Menu | 菜单 | id, name, path, icon, component, sort, parentId, status |
| RolePermission | 角色权限关联 | id, roleId, permissionId |

## 二、接口文档

### 2.1 用户接口 `/api/users`

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | / | 创建用户 | 否 |
| GET | / | 获取用户列表（支持分页） | 否 |
| GET | /:id | 获取单个用户 | 否 |
| PUT | /:id | 更新用户资料 | 否 |
| PATCH | /:id/disable | 禁用用户 | 否 |
| DELETE | /:id | 删除用户 | 否 |

**创建用户请求**
```json
{
  "username": "string",
  "nickname": "string",
  "password": "string",
  "email": "string",
  "phone": "string"
}
```

**用户列表响应**
```json
{
  "success": true,
  "data": {
    "users": [...],
    "total": 100,
    "skip": 0,
    "take": 10
  },
  "traceId": "xxx"
}
```

### 2.2 系统接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /health | 健康检查 |
| GET | /metrics | Prometheus 监控指标 |

## 三、API 响应规范

### 3.1 成功响应

```json
{
  "success": true,
  "data": { ... },
  "traceId": "请求追踪ID"
}
```

### 3.2 错误响应

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述"
  },
  "traceId": "请求追踪ID"
}
```

### 3.3 HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 四、开发规范

### 4.1 代码组织

**Controller 规范**
- 位于 `src/api/controllers/`
- 处理 HTTP 请求和响应
- 调用 Service 层
- 返回统一格式响应

```javascript
class UserController {
  static async createUser(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({ success: true, data: user });
    } catch (err) {
      err.statusCode = 400;
      next(err);
    }
  }
}
```

**Service 规范**
- 位于 `src/application/services/`
- 编写业务逻辑
- 不直接处理 HTTP
- 使用依赖注入获取 Repository

**Repository 规范**
- 接口定义在 `src/domain/repositories/`
- 实现位于 `src/infrastructure/repositories/`
- 使用 Prisma 封装数据访问

### 4.2 命名规范

- 文件名：小写下划线命名（如 `user_controller.js`）
- 类名：PascalCase（如 `UserController`）
- 方法名：camelCase
- 路由：kebab-case

### 4.3 错误处理

```javascript
try {
  // 业务逻辑
} catch (err) {
  err.statusCode = 400; // 设置HTTP状态码
  next(err); // 传递给错误处理中间件
}
```

错误处理中间件位于 `src/api/middlewares/errorHandler.js`

### 4.4 日志规范

使用 Winston 进行日志记录：

```javascript
const logger = require('../infrastructure/logger');

logger.info('操作描述', { meta: data });
logger.error('错误描述', { error: err });
```

## 五、数据库规范

### 5.1 Prisma 操作

```bash
# 生成 Prisma Client
npm run prisma:generate

# 执行迁移
npm run prisma:migrate

# 开发数据库重置
npx prisma migrate reset
```

### 5.2 Schema 定义

- 模型名：PascalCase
- 字段名：snake_case
- 必须包含 `createdAt` 和 `updatedAt`
- 使用 `@map()` 映射到数据库列名

### 5.3 查询优化

- 使用 `include` 避免 N+1 查询
- 大量数据使用分页（skip/take）
- 适当添加索引

## 六、测试规范

### 6.1 测试命令

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage
```

### 6.2 测试结构

```
tests/
├── api/
│   └── controllers/       # 控制器测试
├── application/
│   └── services/          # 服务测试
├── domain/
│   └── entities/          # 实体测试
└── infrastructure/
    └── repositories/      # 仓储测试
```

## 七、环境配置

### 7.1 环境变量

在 `.env` 文件中配置：

```bash
DATABASE_URL=postgresql://user:pass@localhost:5432/backend_v2
PORT=3000
NODE_ENV=development
```

### 7.2 开发命令

```bash
# 安装依赖
npm install

# 开发环境
npm run dev

# 生产构建
npm start

# 代码检查
npm run lint

# 代码修复
npm run lint:fix
```

## 八、常用工具

### 8.1 请求追踪

- 使用 `uuid` 生成 traceId
- 在请求日志和响应中显示
- 便于问题排查

### 8.2 监控指标

访问 `/metrics` 获取 Prometheus 格式的监控指标

---

**版本**: v2.0.0
