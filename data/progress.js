/* 掌握进度：分母是游戏内「个人档案 → 装备」里各类别的总数（2026-12 版本）
 * 分子由你的清单按 catalog 的 type/sub 统计。
 * 游戏改版后只改 total 即可。
 */
window.WF_PROGRESS = {
  updated: '2026-12',
  rows: [
    { label: '战甲',    total: 118, match: { type: '战甲' } },
    { label: '主武器',  total: 194, match: { type: '主武器' } },
    { label: '副武器',  total: 151, match: { type: '副武器' } },
    { label: '近战',    total: 226, match: { type: '近战' } },
    { label: '机器',    total: 46,  match: { type: '宠物' } },
    { label: '同伴',    total: 15,  match: { type: '同伴', sub: '守护' } },
    { label: '载具',    total: 13,  match: { type: '载具', subIn: ['曲翼载具', '悬浮板', '殁世机甲'] } },
    { label: '曲翼枪械', total: 20, match: { type: '载具', sub: '曲翼枪械' } },
    { label: '曲翼近战', total: 7,  match: { type: '载具', sub: '曲翼近战' } },
    { label: '增幅器',  total: 10,  match: { type: '增幅器' } }
  ]
};
