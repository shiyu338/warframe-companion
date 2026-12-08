/* 速成指南：最容易拿到、最适合先水的战甲/武器
 * 说明：节点与掉落以游戏内为准，这里给的是“最省事的顺序”。
 * 每条都带 en，用来和你的清单按英文名匹配（国服中文名可能不一样，比如 悟空=齐天大圣）。
 */
window.WF_FARM = {
  intro: '按“拿到手的难度”排序：商城信用点蓝图 → 道场研究 → 星球 BOSS → 遗物。先把便宜的买了水掉，段位和材料都会宽裕很多。',
  groups: [
    {
      id: 'market',
      title: '① 商城信用点蓝图（零门槛，最快）',
      note: '蓝图只要信用点，材料都是地球/金星/水星的基础资源，造出来直接水。',
      items: [
        { name: '布莱顿', en: 'Braton', type: '主武器', where: '商城 → 主武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体、聚合素', mr: 0, time: '12 小时' },
        { name: '拉托', en: 'Lato', type: '副武器', where: '商城 → 副武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体', mr: 0, time: '12 小时' },
        { name: '空刃', en: 'Skana', type: '近战', where: '商城 → 近战 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体', mr: 0, time: '12 小时' },
        { name: '帕里斯', en: 'Paris', type: '主武器', where: '商城 → 主武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体、聚合素', mr: 0, time: '12 小时' },
        { name: '苦无', en: 'Kunai', type: '副武器', where: '商城 → 副武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体', mr: 0, time: '12 小时' },
        { name: '斯特朗', en: 'Strun', type: '主武器', where: '商城 → 主武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体', mr: 0, time: '12 小时' },
        { name: '蝰蛇', en: 'Viper', type: '副武器', where: '商城 → 副武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体', mr: 0, time: '12 小时' },
        { name: '波之武杖', en: 'Bo', type: '近战', where: '商城 → 近战 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体', mr: 0, time: '12 小时' },
        { name: '莱克斯', en: 'Lex', type: '副武器', where: '商城 → 副武器 → 蓝图', mission: '信用点购买', mats: '合金板、铁氧体、神经传感器', mr: 0, time: '12 小时' }
      ]
    },
    {
      id: 'dojo',
      title: '② 氏族道场研究（只要有氏族）',
      note: '蓝图在道场各实验室复制，只要信用点 + 材料；战甲里伏特/悟空/哪吒最典型。',
      items: [
        { name: '伏特', en: 'Volt', type: '战甲', where: '道场 → Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器', mr: 0, time: '72 小时' },
        { name: '悟空', en: 'Wukong', type: '战甲', where: '道场 → Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器', mr: 0, time: '72 小时' },
        { name: '哪吒', en: 'Nezha', type: '战甲', where: '道场 → Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器', mr: 0, time: '72 小时' },
        { name: '风女', en: 'Zephyr', type: '战甲', where: '道场 → Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器', mr: 0, time: '72 小时' },
        { name: '女妖', en: 'Banshee', type: '战甲', where: '道场 → Tenno 实验室', mission: '复制蓝图', mats: '合金板、聚合素、神经传感器', mr: 0, time: '72 小时' }
      ]
    },
    {
      id: 'boss',
      title: '③ 星球 BOSS（打一次掉部件）',
      note: '每个 BOSS 掉一套部件蓝图，凑齐就能造；推荐先打低等级星球的。',
      items: [
        { name: '犀牛', en: 'Rhino', type: '战甲', where: '金星 · Fossa', mission: '刺杀 Jackal', mats: '合金板、聚合素、神经传感器', mr: 0, time: '72 小时' },
        { name: '冰雪寒霜', en: 'Frost', type: '战甲', where: '谷神星 · Exta', mission: '刺杀 Lech Kril', mats: '合金板、聚合素、控制模块', mr: 0, time: '72 小时' },
        { name: '烈焰女皇', en: 'Ember', type: '战甲', where: '土星 · Tethys', mission: '刺杀 Sargas Ruk', mats: '合金板、聚合素、奥罗金电池', mr: 0, time: '72 小时' }
      ]
    },
    {
      id: 'relic',
      title: '④ 遗物 / 圣装（顺手开核桃）',
      note: '圣装靠遗物或交易，具体哪个遗物出哪个部件会随版本轮换，以游戏内掉落表为准。',
      items: [
        { name: '圣装布莱顿', en: 'Braton Prime', type: '主武器', where: '虚空遗物 / 交易', mission: '开遗物', mats: '奥罗金电池、控制模块', mr: 8, time: '12 小时' },
        { name: '圣装帕里斯', en: 'Paris Prime', type: '主武器', where: '虚空遗物 / 交易', mission: '开遗物', mats: '奥罗金电池、控制模块', mr: 8, time: '12 小时' },
        { name: '圣装莱克斯', en: 'Lex Prime', type: '副武器', where: '虚空遗物 / 交易', mission: '开遗物', mats: '奥罗金电池、控制模块', mr: 10, time: '12 小时' }
      ]
    }
  ]
};
