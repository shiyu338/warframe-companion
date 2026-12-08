# catalog.js 数据契约（PC ↔ Mac）

## 分工

| 端 | 负责 | 不负责 |
|---|---|---|
| **Mac DSH** | 维护 4 个 CSV 数据源 + 生成脚本，产出 `data/catalog.js` | 不改 UI / app.js |
| **PC DSH** | UI、功能（截图、紫卡、同步、图鉴页） | **不手改 `data/catalog.js`** |

`data/catalog.js` 是 Mac 端的产物，PC 端只读。PC 端的 `app.js` 已经兼容多种外层结构，
字段按下面的契约来就不会崩。

## 文件格式（建议）

```js
window.WF_CATALOG = {
  version: 3,                      // 数据版本号，每次重新生成 +1
  generatedAt: '2026-12-09T20:00:00+08:00',
  source: 'mac-csv',               // 来源标记，图鉴页会显示
  items: [
    {
      name: '布莱顿',              // 必填，游戏内中文名，必须和用户记录完全一致
      en: 'Braton',                // 英文名，用于显示和搜索（可空）
      type: '主武器',              // 见下方枚举
      where: '商城',               // 获取地点/渠道
      mission: '信用点蓝图',       // 具体任务/方式
      mats: '合金板、铁氧体、聚合素', // 材料
      note: ''                     // 备注（可空）
    }
  ]
};
```

兼容说明（PC 端已实现，不需要 Mac 端额外处理）：

- 外层可以是 `{items:[...]}`、`{extra:[...]}` 或裸数组 `[...]`
- 没有 `version/generatedAt/source` 也能跑，只是图鉴页不显示数据版本
- 缺少的字段会被当作空字符串

## 字段约束

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | ✅ | 中文名，**必须与游戏内完全一致**（PC 端用它和用户清单做精确匹配） |
| `en` | 建议 | 英文名；会显示在卡片下方，也能被搜索命中 |
| `type` | ✅ | 必须是下面 7 个之一，否则类型筛选会漏 |
| `where` | 建议 | 例：`金星 · Fossa`、`道场 · Tenno 实验室`、`虚空遗物` |
| `mission` | 建议 | 例：`刺杀 Jackal`、`复制蓝图`、`开遗物 / 交易` |
| `mats` | 建议 | 用中文顿号分隔 |
| `note` | 可选 | 一句话提醒 |

## type 枚举（固定，不要新增）

```
战甲 | 主武器 | 副武器 | 近战 | 空战 | 宠物 | 同伴
```

> `未分类` 只在 PC 端内部兜底，CSV 里不要写。

## 名字匹配规则（重要）

PC 端把用户清单（`data.json` 里的 451 条）和 `catalog.js` 合并，匹配顺序：

1. **精确匹配** `name`
2. **归一化匹配**（PC 端已实现，Mac 端不用改）：
   - 去掉空格、`·`、`・`
   - `圣装X` ⇄ `X Prime`（例如 用户「圣装布莱顿」= 图鉴「布莱顿 Prime」）
   - 常见 OCR 错字（目前只处理 `鐮→镰`）

所以 **图鉴里用「布莱顿 Prime」还是「圣装布莱顿」都能对上**，不用为了这个重跑数据。

> 建议（不强制）：如果方便，Prime 条目直接用国服名「圣装X」，能少一层归一化。

## 当前文件结构（2026-12-09 实测）

Mac 现有生成器输出的是：

```js
window.WF_CATALOG = {
  types: [...],
  extra: [ {name, en, type, where, mission, mats, note}, ... ]
};
```

PC 端两种都读：`{items:[...]}` 或 `{extra:[...]}`，裸数组也可以。
如果以后想换成 `items` 键，提前说一声，PC 端已经兼容，直接换不会崩。

## 同步方式

统一走 GitHub 仓库（`shiyu338/warframe-companion`）：

1. Mac 端生成新的 `data/catalog.js` → `git add data/catalog.js` → `git commit` → `git push`
2. PC 端 `git pull` → 刷新页面即可看到新数据（图鉴页会显示 `v版本号 · 日期 · mac-csv`）

**只提交 `data/catalog.js` 这一个文件**，避免和 PC 端的 UI 改动冲突。
如果确实要改字段结构，先在本文件里改契约，并在提交信息里写明 `contract-change`。

## 校验清单（Mac 端推送前自查）

- [ ] 每个条目都有 `name` 和 `type`
- [ ] `type` 都在 7 个枚举里
- [ ] `name` 没有重复
- [ ] `name` 与游戏内中文名一致（重点检查「圣装」前缀和「·」分隔符）
- [ ] `version` 已 +1，`generatedAt` 已更新
- [ ] 文件仍是一个完整的 `window.WF_CATALOG = {...};`
