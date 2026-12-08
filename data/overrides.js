/* PC 端名称覆盖层
 * 用途：Mac 的 catalog.js 里有几条没中文名（或名字不对），在 PC 端按 en 覆盖显示，
 * 这样 Mac 重新生成 catalog.js 也不会把修正冲掉。
 * 注意：只改显示名，不改 Mac 的数据文件。
 */
window.WF_OVERRIDES = {
  names: {
    'Steflos': '石晶之花',
    'Steflos Prime': '圣装石晶之花',
    'Oraxia': '缚影蛛后',
    'Uriel': '炼狱使徒',
    'Nunchasa': '冥霜差',
    'Aksondol': '寒怨刺',
    'Helminth Charger': '赫明斯巢体疾冲者'
  },
  /* 强制改写分类（优先于图鉴的 type/sub）
   * 巴托腾/莱斯腾是猎犬武器，游戏里不算在「机器」里，这里挂到未分类，不影响机器进度 */
  types: {
    '巴托腾': { type: '未分类' },
    '莱斯腾': { type: '未分类' }
  }
};
