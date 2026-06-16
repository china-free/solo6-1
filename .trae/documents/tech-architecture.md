# 纪录片素材管理平台 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A["React 18 + TypeScript"]
        B["React Router 路由管理"]
        C["Zustand 状态管理"]
        D["Tailwind CSS 样式"]
        E["Lucide React 图标"]
    end

    subgraph "后端层 (Backend)"
        F["Express.js 4"]
        G["RESTful API"]
        H["JWT 认证中间件"]
        I["权限校验中间件"]
    end

    subgraph "数据层 (Data)"
        J["Mock 数据 + 文件存储"]
        K["本地 JSON 数据库"]
    end

    subgraph "外部服务预留 (External)"
        L["云存储接口 (预留)"]
        M["审片系统接口 (预留)"]
        N["消息通知服务 (预留)"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    B --> G
    C --> G
    G --> F
    F --> H
    F --> I
    H --> J
    I --> J
    J --> K
    F --> L
    F --> M
    F --> N
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Vite + Tailwind CSS@3 + Zustand + React Router@6 + Lucide React
- **初始化工具**: vite-init
- **后端**: Express@4 + TypeScript
- **数据库**: 本地 JSON 文件模拟（预留关系型数据库接口），使用 Mock 数据演示
- **认证**: JWT Token + 角色权限校验
- **状态管理**: Zustand 管理全局状态（用户信息、主题、通知）

## 3. 目录结构

```
solo6-1/
├── src/                          # 前端源码
│   ├── components/               # 通用组件
│   │   ├── layout/              # 布局组件
│   │   ├── ui/                  # 基础 UI 组件
│   │   └── business/            # 业务组件
│   ├── pages/                    # 页面组件
│   │   ├── login/               # 登录页
│   │   ├── dashboard/           # 仪表盘
│   │   ├── materials/           # 素材管理
│   │   ├── borrow/              # 借调管理
│   │   ├── authorizations/      # 授权管理
│   │   ├── partners/            # 协作方管理
│   │   └── profile/             # 个人中心
│   ├── hooks/                    # 自定义 Hooks
│   ├── store/                    # Zustand 状态管理
│   ├── utils/                    # 工具函数
│   ├── types/                    # TypeScript 类型定义
│   ├── router/                   # 路由配置
│   └── assets/                   # 静态资源
├── api/                          # 后端源码
│   ├── routes/                   # 路由层
│   ├── middleware/               # 中间件
│   ├── controllers/              # 控制器
│   ├── services/                 # 服务层
│   ├── data/                     # Mock 数据
│   └── types/                    # 类型定义
├── shared/                       # 前后端共享类型
├── .trae/documents/              # 项目文档
└── package.json
```

## 4. 路由定义

| 路由路径 | 页面名称 | 权限角色 | 说明 |
|----------|----------|----------|------|
| `/login` | 登录页 | 公开 | 角色选择 + 身份认证 |
| `/dashboard` | 仪表盘 | 全部角色 | 数据概览、待办、提醒 |
| `/materials` | 素材列表 | 管理员/制片 | 素材浏览、搜索、筛选 |
| `/materials/:id` | 素材详情 | 管理员/制片 | 素材详细信息、授权、借调记录 |
| `/materials/new` | 新增素材 | 管理员 | 素材入库表单 |
| `/borrow` | 借调管理 | 管理员/制片 | 借调申请列表、审批 |
| `/borrow/apply` | 发起借调 | 制片 | 借调申请表单 |
| `/authorizations` | 授权管理 | 管理员 | 授权列表、到期追踪 |
| `/authorizations/new` | 新增授权 | 管理员 | 创建外部授权 |
| `/partners` | 协作方管理 | 管理员 | 外部协作方列表、管理 |
| `/my-materials` | 我的授权素材 | 协作方 | 协作方查看被授权素材 |
| `/profile` | 个人中心 | 全部角色 | 个人信息、设置 |

## 5. API 接口定义

### 5.1 认证接口

```typescript
// 登录
POST /api/auth/login
Request: { username: string; password: string; role: UserRole }
Response: { token: string; user: User }

// 获取当前用户
GET /api/auth/me
Response: { user: User }
```

### 5.2 素材接口

```typescript
// 素材列表
GET /api/materials?page=1&pageSize=20&status=&type=&keyword=
Response: { items: Material[]; total: number; page: number; pageSize: number }

// 素材详情
GET /api/materials/:id
Response: { material: Material }

// 新增素材
POST /api/materials
Request: MaterialCreateInput
Response: { material: Material }

// 更新素材
PUT /api/materials/:id
Request: MaterialUpdateInput
Response: { material: Material }

// 删除素材
DELETE /api/materials/:id
Response: { success: boolean }
```

### 5.3 借调接口

```typescript
// 借调申请列表
GET /api/borrows?status=&page=1&pageSize=20
Response: { items: BorrowRequest[]; total: number }

// 借调详情
GET /api/borrows/:id
Response: { borrow: BorrowRequest }

// 发起借调申请
POST /api/borrows
Request: BorrowCreateInput
Response: { borrow: BorrowRequest }

// 审批借调
PUT /api/borrows/:id/approve
Request: { approved: boolean; comment?: string }
Response: { borrow: BorrowRequest }

// 归还素材
PUT /api/borrows/:id/return
Response: { borrow: BorrowRequest }

// 确认回收
PUT /api/borrows/:id/confirm-return
Response: { borrow: BorrowRequest }
```

### 5.4 授权接口

```typescript
// 授权列表
GET /api/authorizations?status=&partnerId=&page=1&pageSize=20
Response: { items: Authorization[]; total: number }

// 授权详情
GET /api/authorizations/:id
Response: { authorization: Authorization }

// 创建授权
POST /api/authorizations
Request: AuthorizationCreateInput
Response: { authorization: Authorization }

// 更新授权
PUT /api/authorizations/:id
Request: AuthorizationUpdateInput
Response: { authorization: Authorization }

// 授权续期
PUT /api/authorizations/:id/renew
Request: { extendDays: number }
Response: { authorization: Authorization }

// 我的授权（协作方）
GET /api/authorizations/mine
Response: { items: Authorization[] }
```

### 5.5 协作方接口

```typescript
// 协作方列表
GET /api/partners?page=1&pageSize=20
Response: { items: Partner[]; total: number }

// 新增协作方
POST /api/partners
Request: PartnerCreateInput
Response: { partner: Partner }

// 更新协作方
PUT /api/partners/:id
Request: PartnerUpdateInput
Response: { partner: Partner }
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    User ||--o{ Material : "创建/管理"
    User ||--o{ BorrowRequest : "发起"
    User ||--o{ BorrowRequest : "审批"
    Material ||--o{ BorrowRequest : "被借调"
    Material ||--o{ Authorization : "被授权"
    Partner ||--o{ Authorization : "持有"
    User }|..|{ Partner : "关联"

    User {
        string id PK
        string username
        string password
        string name
        UserRole role
        string email
        string phone
        datetime createdAt
        datetime updatedAt
    }

    Material {
        string id PK
        string title
        string description
        MaterialType type
        string format
        string duration
        string resolution
        number fileSize
        string thumbnail
        string filePath
        MaterialStatus status
        string[] tags
        string usageRestriction
        string createdBy FK
        datetime createdAt
        datetime updatedAt
    }

    BorrowRequest {
        string id PK
        string materialId FK
        string requesterId FK
        string purpose
        string projectName
        datetime expectedReturnDate
        datetime actualReturnDate
        BorrowStatus status
        string approverId FK
        string approvalComment
        datetime approvedAt
        datetime createdAt
        datetime updatedAt
    }

    Authorization {
        string id PK
        string materialId FK
        string partnerId FK
        string scope
        string usageRestriction
        datetime startDate
        datetime endDate
        AuthorizationStatus status
        string createdBy FK
        datetime createdAt
        datetime updatedAt
    }

    Partner {
        string id PK
        string name
        string contactPerson
        string email
        string phone
        string company
        PartnerStatus status
        datetime createdAt
        datetime updatedAt
    }
```

### 6.2 类型定义

```typescript
// 用户角色
type UserRole = 'admin' | 'producer' | 'partner';

// 素材类型
type MaterialType = 'video' | 'audio' | 'image' | 'document' | 'other';

// 素材状态
type MaterialStatus = 'available' | 'borrowed' | 'authorized' | 'archived';

// 借调状态
type BorrowStatus = 'pending' | 'approved' | 'rejected' | 'returned' | 'confirmed';

// 授权状态
type AuthorizationStatus = 'active' | 'expired' | 'revoked' | 'pending_renewal';

// 协作方状态
type PartnerStatus = 'active' | 'inactive';

interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  partnerId?: string;
  createdAt: string;
  updatedAt: string;
}

interface Material {
  id: string;
  title: string;
  description: string;
  type: MaterialType;
  format: string;
  duration?: string;
  resolution?: string;
  fileSize: number;
  thumbnail: string;
  filePath: string;
  status: MaterialStatus;
  tags: string[];
  usageRestriction: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface BorrowRequest {
  id: string;
  materialId: string;
  materialTitle: string;
  materialThumbnail: string;
  requesterId: string;
  requesterName: string;
  purpose: string;
  projectName: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  status: BorrowStatus;
  approverId?: string;
  approverName?: string;
  approvalComment?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Authorization {
  id: string;
  materialId: string;
  materialTitle: string;
  materialThumbnail: string;
  materialType: MaterialType;
  partnerId: string;
  partnerName: string;
  scope: string;
  usageRestriction: string;
  startDate: string;
  endDate: string;
  status: AuthorizationStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface Partner {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  company: string;
  status: PartnerStatus;
  createdAt: string;
  updatedAt: string;
}
```

## 7. 状态流转设计

### 7.1 借调状态流转

```mermaid
stateDiagram-v2
    [*] --> pending : 提交申请
    pending --> approved : 管理员通过
    pending --> rejected : 管理员驳回
    approved --> returned : 制片归还
    returned --> confirmed : 管理员确认回收
    confirmed --> [*]
    rejected --> [*]
```

### 7.2 授权状态流转

```mermaid
stateDiagram-v2
    [*] --> active : 创建授权
    active --> expired : 到期自动失效
    active --> revoked : 管理员撤销
    active --> pending_renewal : 协作方申请续期
    pending_renewal --> active : 管理员批准续期
    pending_renewal --> expired : 管理员拒绝/到期
    expired --> [*]
    revoked --> [*]
```

## 8. 权限控制矩阵

| 功能模块 | 管理员 | 制片 | 协作方 |
|----------|--------|------|--------|
| 素材入库 | ✓ | ✗ | ✗ |
| 素材编辑 | ✓ | ✗ | ✗ |
| 素材删除 | ✓ | ✗ | ✗ |
| 查看素材列表 | ✓ | ✓ | 仅授权的 |
| 查看素材详情 | ✓ | ✓ | 仅授权的 |
| 发起借调申请 | ✗ | ✓ | ✗ |
| 审批借调 | ✓ | ✗ | ✗ |
| 归还素材 | ✗ | ✓ | ✗ |
| 确认回收 | ✓ | ✗ | ✗ |
| 查看借调记录 | ✓ | 仅自己的 | ✗ |
| 创建授权 | ✓ | ✗ | ✗ |
| 管理授权 | ✓ | ✗ | ✗ |
| 申请续期 | ✗ | ✗ | ✓ |
| 协作方管理 | ✓ | ✗ | ✗ |
| 用户管理 | ✓ | ✗ | ✗ |
| 仪表盘统计 | ✓ | 项目维度 | 个人维度 |
