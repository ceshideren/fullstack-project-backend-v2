<!--
 * @Author: Donghao Chen
 * @LastEditors: Donghao Chen
 * @Description: 
-->
# Backend v2（企业级 DDD 架构）

这是一个采用领域驱动设计（DDD）架构的新后端项目，旨在使用相同的技术栈替换旧的 `backend` 项目。

## 技术栈

- **Node.js**：>= 18.0.0
- **框架**：Express 5.2.1
- **ORM**：Prisma 5.22.0
- **数据库**：PostgreSQL
- **安全**：JWT、bcryptjs
- **日志**：Winston（JSON 格式，含 traceId）
- **监控**：Prometheus 客户端

## 架构（四层结构）

- **API 层**：Controllers、Routes、Middlewares（`src/api`）
- **应用层**：Application Services、DTOs（`src/application`）
- **领域层**：Entities、Value Objects、Events、Repository Interfaces（`src/domain`）
- **基础设施层**：DB Access、Prisma Repositories、Config、Logger（`src/infrastructure`）

## 黄金示例

`User` 聚合根在四层架构中已完整实现：

- 实体：[src/domain/entities/User.js](file:///e:/myProject/demo/backend-v2/src/domain/entities/User.js)
- 仓储接口：[src/domain/repositories/UserRepository.js](file:///e:/myProject/demo/backend-v2/src/domain/repositories/UserRepository.js)
- 基础设施实现：[src/infrastructure/repositories/PrismaUserRepository.js](file:///e:/myProject/demo/backend-v2/src/infrastructure/repositories/PrismaUserRepository.js)
- 应用服务：[src/application/services/UserService.js](file:///e:/myProject/demo/backend-v2/src/application/services/UserService.js)
- API 控制器：[src/api/controllers/UserController.js](file:///e:/myProject/demo/backend-v2/src/api/controllers/UserController.js)
- API 路由：[src/api/routes/userRoutes.js](file:///e:/myProject/demo/backend-v2/src/api/routes/userRoutes.js)
- 测试：[tests/](file:///e:/myProject/demo/backend-v2/tests/)（覆盖率 >= 80%）

## 快速开始

```bash
# 安装依赖
pnpm install

# 生成 Prisma Client
npm run prisma:generate

# 运行数据库迁移（确保 PostgreSQL 已启动且 .env 中已设置 DATABASE_URL）
npm run prisma:migrate

# 启动开发服务器
npm run dev

# 运行测试并生成覆盖率报告
npm run test:coverage

# 代码检查并修复问题
pnpm run lint --fix
```

## 使用 Docker 构建和运行

```bash
make docker-build
make docker-run
```

## 监控与文档

- **指标**：暴露在 `http://localhost:3000/metrics`
- **OpenAPI**：`docs/openapi.yaml`
- **ADR**：`docs/ADR.md`
- **Grafana 仪表盘**：`docs/grafana-dashboard.json`
- **CI**：`.github/workflows/ci.yml`

## 前后端联调与环境说明

### API 基础信息

- 基础地址（开发）：`http://localhost:3000`
- API 前缀：`/api`
- 典型接口：
  - 登录：`POST /api/auth/login`
  - 当前用户信息：`GET /api/users/info`
  - 用户列表：`GET /api/users/list`
  - 菜单树：`POST /api/menus/list`
  - 角色列表：`POST /api/roles/list`
  - 权限列表：`GET /api/permissions/list`

### 前端联调约定

- 前端项目：`frontend`
- 开发端口：`http://localhost:5173`
- Axios 基础地址：
  - 配置文件：[frontend/.env](file:///e:/myProject/demo/frontend/.env)
  - `VITE_API_BASE_URL=/api`
- Vite 代理配置：[frontend/vite.config.js](file:///e:/myProject/demo/frontend/vite.config.js)
  - `/api` 代理到 `http://localhost:3000`
  - 开发环境下，所有以 `/api` 开头的请求都会转发到本服务

前后端约定的关键路径示例：

- 用户相关（已修正为复数形式）：
  - 前端：`/users/info`、`/users/list`、`/users/:id`、`/users/changepassword`
  - 后端：挂载在 `/api/users`，对应 `UserManagementController`
- 菜单相关：
  - 前端：`/menus/list`、`/menus`、`/menus/:id`
  - 后端：挂载在 `/api/menus`，对应 `MenuController`
- 角色相关：
  - 前端：`/roles/list`、`/roles`、`/roles/:id`
  - 后端：挂载在 `/api/roles`，对应 `RoleController`
- 权限相关：
  - 前端：`/permissions/list`
  - 后端：挂载在 `/api/permissions`，对应 `PermissionController`

如果出现「只有 `/api/auth/login` 正常，其它接口全部 404」的典型现象，优先检查：

- 前端是否错误使用了单数路径（如 `/user`、`/menu`、`/role`），应统一为复数：
  - `/users`、`/menus`、`/roles`
- Nginx 或网关是否仅放行了部分路径前缀
- 反向代理或 API 网关是否错误去掉了 `/api` 前缀

### 部署与网关示例

典型 Nginx 配置思路（伪代码，仅供参考）：

```nginx
server {
  listen 80;
  server_name your-domain.com;

  # 前端静态资源
  root /var/www/frontend/dist;
  index index.html;

  # 前端路由使用 HTML5 History 模式，需要 fallback
  location / {
    try_files $uri $uri/ /index.html;
  }

  # 后端 API 转发
  location /api/ {
    proxy_pass http://backend-v2:3000/api/;
  }
}
```

关键点：

- 保持前端 `VITE_API_BASE_URL=/api` 与网关 `/api` 前缀一致
- 网关转发时不要丢掉 `/api` 前缀，否则需要同步调整前端 `baseURL`
- 前端使用 `createWebHistory()`，生产环境务必配置 SPA fallback，否则刷新页面会返回 404

### 自动化测试覆盖

- 后端接口集成测试：`tests/migrated/routes.test.js`
  - 覆盖 Auth、Users、Menus、Roles、Permissions 全部核心接口（含鉴权和错误分支）
- 运行方式：

```bash
cd backend-v2
npm test          # 运行 Jest 测试
npm run test:coverage  # 生成覆盖率报告（coverage/lcov-report）
```

当前项目启用了较高的覆盖率阈值（全局 80%），如需在 CI 中通过，可按需增加测试用例或暂时调整 `jest.config.js` 中的 `coverageThreshold`。
