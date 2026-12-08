/* 图鉴补充数据：这里放“图鉴里有、但你的清单里没有”的装备
 * 页面会把你已记录的 451 件和这里合并显示，所以已拥有的不用重复写。
 * 字段：name 名称 / type 类型 / where 获取地点 / mission 任务 / mats 材料 / note 备注
 */
window.WF_CATALOG = {
  types: ['战甲', '主武器', '副武器', '近战', '空战', '宠物', '同伴'],
  extra: [
    { name: '犀牛', type: '战甲', where: '金星 · Fossa', mission: '刺杀 Jackal', mats: '合金板、聚合素、神经传感器', note: '最经典的新手甲' },
    { name: '圣剑', type: '战甲', where: '火星 · War', mission: '刺杀 Lech Kril', mats: '合金板、聚合素、神经传感器', note: '初始三选一之一' },
    { name: '伏特', type: '战甲', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器' },
    { name: '磁力', type: '战甲', where: '火星 · War', mission: '刺杀 The Sergeant', mats: '合金板、聚合素、神经传感器' },
    { name: '冰雪寒霜', type: '战甲', where: '谷神星 · Exta', mission: '刺杀 Lech Kril', mats: '合金板、聚合素、控制模块' },
    { name: '永恒烈焰', type: '战甲', where: '土星 · Tethys', mission: '刺杀 Sargas Ruk', mats: '合金板、聚合素、奥罗金电池' },
    { name: '邪神洛基', type: '战甲', where: '海王星 · Psamathe', mission: '刺杀 Hyena', mats: '合金板、聚合素、控制模块' },
    { name: '灰烬之刃', type: '战甲', where: '九重天 / 普通任务', mission: '击杀 Manic', mats: '合金板、聚合素、神经传感器' },
    { name: '三位一体', type: '战甲', where: '谷神星 · Exta', mission: '刺杀 Lech Kril & Vor', mats: '合金板、聚合素、控制模块' },
    { name: '女妖', type: '战甲', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器' },
    { name: '风女', type: '战甲', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器' },
    { name: '哪吒', type: '战甲', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器' },
    { name: '悟空', type: '战甲', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器' },
    { name: '布莱顿', type: '主武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体、聚合素' },
    { name: '帕里斯', type: '主武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体、聚合素' },
    { name: '斯特朗', type: '主武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体' },
    { name: '拉托', type: '副武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体' },
    { name: '苦无', type: '副武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体' },
    { name: '莱克斯', type: '副武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体、神经传感器' },
    { name: '蝰蛇', type: '副武器', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体' },
    { name: '空刃', type: '近战', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体' },
    { name: '波之武杖', type: '近战', where: '商城', mission: '信用点蓝图', mats: '合金板、铁氧体' },
    { name: '欧特鲁斯', type: '近战', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素' },
    { name: '战刃', type: '近战', where: '商城 / 道场', mission: '蓝图', mats: '合金板、聚合素' },
    { name: '红隼', type: '近战', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素' },
    { name: '圣装莱克斯', type: '副武器', where: '虚空遗物', mission: '开遗物 / 交易', mats: '奥罗金电池、控制模块', note: '遗物轮换，以游戏内为准' },
    { name: '圣装布莱顿', type: '主武器', where: '虚空遗物', mission: '开遗物 / 交易', mats: '奥罗金电池、控制模块' },
    { name: '圣装帕里斯', type: '主武器', where: '虚空遗物', mission: '开遗物 / 交易', mats: '奥罗金电池、控制模块' },
    { name: '圣装犀牛', type: '战甲', where: '虚空遗物', mission: '开遗物 / 交易', mats: '奥罗金电池、控制模块' },
    { name: '圣装伏特', type: '战甲', where: '虚空遗物', mission: '开遗物 / 交易', mats: '奥罗金电池、控制模块' },
    { name: '圣装冰雪寒霜', type: '战甲', where: '虚空遗物', mission: '开遗物 / 交易', mats: '奥罗金电池、控制模块' },
    { name: '鞘翅', type: '空战', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素' },
    { name: '半人马', type: '空战', where: '道场 · Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素' }
  ]
};
