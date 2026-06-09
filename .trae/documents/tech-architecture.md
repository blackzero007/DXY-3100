## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 组件"] --> B["Zustand 状态管理"]
        B --> C["API 请求层"]
    end
    subgraph "后端层"
        D["Express 路由"] --> E["业务逻辑 Service"]
        E --> F["数据访问层"]
    end
    subgraph "数据层"
        G["签文数据 JSON"]
        H["内存统计数据"]
        I["localStorage 收藏"]
    end
    C -->|HTTP| D
    F --> G
    F --> H
    A --> I
```

## 2. 技术描述

- 前端：React@18 + TypeScript + TailwindCSS@3 + Zustand + Vite
- 后端：Express@4 + TypeScript
- 数据存储：
  - 签文数据：静态 JSON 文件（50+ 条签文）
  - 收藏数据：前端 localStorage
  - 统计数据：后端内存存储（模拟全球数据）
- 图标库：lucide-react
- 图表：自定义 SVG 饼图（避免引入大型图表库）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页 - 抽签主界面 |
| /favorites | 收藏页 - 收藏的签文列表 |
| /stats | 统计页 - 运势分布统计 |

## 4. API 定义

### 4.1 获取今日签文
```typescript
GET /api/fortune/draw

Response: {
  id: number;
  level: string;        // 运势等级：上上签/上签/中签/下签
  fortune: string;      // 运势描述
  good: string;         // 宜
  bad: string;          // 忌
  poem: string;         // 古诗/名言
  poemAuthor: string;   // 作者/出处
  luckyNumber: number;  // 幸运数字 1-99
  luckyColor: string;   // 幸运颜色
  luckyColorHex: string;// 幸运颜色色值
}
```

### 4.2 获取今日统计
```typescript
GET /api/fortune/stats

Response: {
  totalDraws: number;         // 今日总抽签数
  distribution: {
    level: string;
    count: number;
    percentage: number;
  }[];
}
```

### 4.3 记录抽签（用于统计）
```typescript
POST /api/fortune/draw
Body: { fortuneId: number; level: string; }

Response: { success: true; }
```

## 5. 服务器架构图

```mermaid
graph LR
    A["客户端"] -->|HTTP| B["Express Server"]
    B --> C["routes/fortune.ts"]
    C --> D["services/fortuneService.ts"]
    D --> E["data/fortunes.json"]
    D --> F["内存统计存储"]
```

## 6. 数据模型

### 6.1 签文数据模型

```typescript
interface Fortune {
  id: number;
  level: '上上签' | '上签' | '中签' | '下签';
  fortune: string;      // 运势标题
  good: string;         // 宜
  bad: string;          // 忌
  poem: string;         // 古诗/名言
  poemAuthor: string;   // 作者/出处
  luckyNumber: number;  // 幸运数字
  luckyColor: string;   // 幸运颜色名
  luckyColorHex: string;// 幸运颜色十六进制
}
```

### 6.2 收藏数据模型（localStorage）

```typescript
interface Favorite {
  id: string;           // 收藏ID
  fortune: Fortune;     // 签文内容
  date: string;         // 收藏日期 YYYY-MM-DD
}
```

### 6.3 统计数据模型

```typescript
interface DailyStats {
  date: string;
  totalDraws: number;
  distribution: Record<string, number>;
}
```
