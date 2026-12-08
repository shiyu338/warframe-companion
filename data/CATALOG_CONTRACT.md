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

## 名字匹配规则（v2 更新：en 优先）

合并主键改成 **`en` 优先，中文名兜底**（2026-12-09 起）：

1. 记录有 `en` → 用 `normEn(en)` 匹配图鉴的 `en`
2. 没 `en` → 用归一化中文名匹配
3. PC 端启动时会**一次性把老记录的 `en` 回填**（从图鉴按中文名反查），之后全部走 en join

`normEn` 规则：小写 + 只保留 `a-z0-9`。
所以 `Braton Prime` 和 `braton-prime` 视为同一把。

> 中文名归一化（去掉空格/`·`/`・`、`圣装X ⇄ X Prime`、`鐮→镰`）只作为兜底，不再承担主要匹配。

## 二级分类 `sub`

图鉴条目支持 `sub` 字段（v2 新增），用于二级筛选：

| type | sub 取值 |
|---|---|
| 战甲 | 普通 / 圣装 / 暗影 / 殁世机甲 |
| 空战 | 曲翼载具 / 曲翼枪械 / 曲翼近战 |
| 同伴 | 守护 / 守护武器 |
| 宠物 | 库狛 / 库娃 / 恐鸟 / 猎犬 / 感染宠 |
| 主武器/副武器/近战 | 普通 / 圣装 / 红莲 / 棱晶 / 赤毒 / 信条 / 终幕 / 破坏者 / 灵敏 / 试用型 / 集团系 |

PC 端在「图鉴 → 选某个 type」时显示二级筛选条，数据没有 `sub` 也不影响。

## 模块化装备 `WF_MODULAR`（独立文件）

增幅器 / 天工造武 / 组件枪 / 滑板**不进主图鉴**，单独放 `data/modular.js`：

```js
window.WF_MODULAR = {
  version: 1,
  generatedAt: '2026-12-09',
  source: 'mac-csv',
  groups: [
    {
      id: 'amp',                 // amp | zaw | kitgun | kdrive，固定
      name: '增幅器',
      desc: '一句话说明',
      slots: ['棱镜', '支架', '护腕'],   // 固定，不要改名
      items: [
        { name: '克拉莫阿棱镜', en: 'Klamora Prism', slot: '棱镜',
          where: '', mission: '', mats: '', note: '' }
      ]
    }
  ]
};
```

约束：

- `slot` 必须是所属 `group.slots` 里的一个
- **不要穷举组合**（增幅器 5×5×5=125 种），只列组件，组合说明放 `desc` / `note`
- PC 端已建好骨架文件（0 条），Mac 直接往 `items` 里填即可，不用改结构

### 固定槽位（2026-12-09 v1）

| group | slots |
|---|---|
| `amp` 增幅器 | 棱镜 / 支架 / 护腕 |
| `zaw` 天工造武 | 握柄 / 刃 / 坠 |
| `kitgun` 组件枪 | 枪膛 / 握把 / 填弹器 |
| `kdrive` 滑板 | **板身 / 机鼻 / 喷口 / 反应器** |

> 滑板是 4 件套（Board / Nose / Jet / Reactor），其中只有**板身**给精通经验。
> 空槽位 PC 端会显示「待补」，不会隐藏。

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
