/* 模块化装备（增幅器 / 天工造武 / 组件枪 / 滑板）
 *
 * ⚠️ 本文件由 Mac 端负责填数据，PC 端只读渲染。
 * 结构固定，不要改 group.id / slot 名称；只往 items 里加条目。
 *
 * items 条目字段：
 *   { name, en, slot, where, mission, mats, note }
 *   - slot 必须是所属 group.slots 里的一个
 *   - where/mission/mats 可留空字符串
 *
 * 增幅器是 棱镜×支架×护腕 的组合，组合本身可以水经验；
 * 这里只列“组件”，组合攻略放 note 里即可，不要穷举 125 种组合。
 */
window.WF_MODULAR = {
  version: 0,
  generatedAt: '',
  source: 'pending-mac',
  groups: [
    {
      id: 'amp',
      name: '增幅器',
      desc: '棱镜 × 支架 × 护腕 组合，每套组合可水一次经验。',
      slots: ['棱镜', '支架', '护腕'],
      items: []
    },
    {
      id: 'zaw',
      name: '天工造武',
      desc: '握柄 × 刃 × 坠 组合，在希图斯找 Hok 打造。',
      slots: ['握柄', '刃', '坠'],
      items: []
    },
    {
      id: 'kitgun',
      name: '组件枪',
      desc: '枪膛 × 握把 × 填弹器 组合，在福尔图娜找 Rude Zuud 打造。',
      slots: ['枪膛', '握把', '填弹器'],
      items: []
    },
    {
      id: 'kdrive',
      name: '滑板',
      desc: '板身 × 喷口 × 反应器 组合，在福尔图娜找 Roky 打造。',
      slots: ['板身', '喷口', '反应器'],
      items: []
    }
  ]
};
