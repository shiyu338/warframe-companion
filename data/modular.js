/* 模块化装备（增幅器 / 天工造武 / 组件枪 / 滑板）
 * 由 Mac 端 build_modular.py 生成，PC 端只读。
 * 字段：{ name, en, slot, where, mission, mats, note }
 */
window.WF_MODULAR = {
  version: 1,
  generatedAt: "2026-12-09",
  source: "mac-csv",
  groups: [
    {
      id: "amp", name: "增幅器",
      desc: "棱镜 × 支架 × 护腕 组合，每套组合可水一次经验。当前只列已确认组件，其余待灰机 wiki 恢复（12/9 23:59）后补齐。",
      slots: ["棱镜", "支架", "护腕"],
      items: [
        {name: "Raplak 棱镜", en: "Raplak Prism", slot: "棱镜", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Shwaak 棱镜", en: "Shwaak Prism", slot: "棱镜", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Granmu 棱镜", en: "Granmu Prism", slot: "棱镜", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Klamora 棱镜", en: "Klamora Prism", slot: "棱镜", where: "福尔图娜 · Little Duck（索拉里斯之声）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Cantic 棱镜", en: "Cantic Prism", slot: "棱镜", where: "福尔图娜 · Little Duck（索拉里斯之声）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Clapkra 支架", en: "Clapkra Scaffold", slot: "支架", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Shraksun 支架", en: "Shraksun Scaffold", slot: "支架", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Phahd 支架", en: "Phahd Scaffold", slot: "支架", where: "福尔图娜 · Little Duck（索拉里斯之声）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Juttni 护腕", en: "Juttni Brace", slot: "护腕", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Lohrin 护腕", en: "Lohrin Brace", slot: "护腕", where: "希图斯 · Onkko（夜羽）", mission: "声望购买", mats: "", note: "国服译名待核"},
        {name: "Certus 护腕", en: "Certus Brace", slot: "护腕", where: "福尔图娜 · Little Duck（索拉里斯之声）", mission: "声望购买", mats: "", note: "国服译名待核"}
      ]
    },
    {
      id: "zaw", name: "天工造武",
      desc: "握柄 × 刃 × 坠 组合，在希图斯找 Hok 打造。",
      slots: ["握柄", "刃", "坠"],
      items: [
        {name: "轻短刃", en: "Balla", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "弯刃", en: "Cyath", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "轻刺刃", en: "Dehtat", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "轻镰刃", en: "Dokrahm", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "重弯刃", en: "Kronsh", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "重长刃", en: "Mewan", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "长刃", en: "Ooltha", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "重锤刃", en: "Rabvee", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "直刃", en: "Sepfahn", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "异变重镰刃", en: "Plague Keewar", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "异变轻刺刃", en: "Plague Kripath", slot: "刃", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "长握柄", en: "Jayap", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "特重短握柄", en: "Korb", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "重长握柄", en: "Kroostra", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "重短握柄", en: "Kwath", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "短握柄", en: "Laka", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "轻短握柄", en: "Peye", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "轻长握柄", en: "Seekalla", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "特重长握柄", en: "Shtung", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "异变轻短握柄", en: "Plague Akwin", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "异变重长握柄", en: "Plague Bokwin", slot: "握柄", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "扣坠", en: "Jai", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双扣坠", en: "Jai II", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "钩坠", en: "Ruhang", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双钩坠", en: "Ruhang II", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "环扣坠", en: "Ekwana Jai", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双扣环坠", en: "Ekwana Jai II", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双环扣坠", en: "Ekwana II Jai", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "环钩坠", en: "Ekwana Ruhang", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双钩环坠", en: "Ekwana Ruhang II", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双环钩坠", en: "Ekwana II Ruhang", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "拐扣坠", en: "Vargeet Jai", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双扣拐坠", en: "Vargeet Jai II", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双拐扣坠", en: "Vargeet II Jai", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "拐钩坠", en: "Vargeet Ruhang", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双钩拐坠", en: "Vargeet Ruhang II", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""},
        {name: "双拐钩坠", en: "Vargeet II Ruhang", slot: "坠", where: "希图斯 · Hok", mission: "打造", mats: "", note: ""}
      ]
    },
    {
      id: "kitgun", name: "组件枪",
      desc: "枪膛 × 握把 × 填弹器 组合，在福尔图娜找 Rude Zuud 打造。",
      slots: ["枪膛", "握把", "填弹器"],
      items: [
        {name: "射月", en: "Catchmoon", slot: "枪膛", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "凝视", en: "Gaze", slot: "枪膛", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "响腹", en: "Rattleguts", slot: "枪膛", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "墓指", en: "Tombfinger", slot: "枪膛", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "骤雨", en: "Brash", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "机灵", en: "Shrewd", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "稳击", en: "Steadyslam", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "发抖", en: "Tremor", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "急语", en: "Gibber", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "重击", en: "Haymaker", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "爱抚", en: "Lovetap", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "漫谈", en: "Ramble", slot: "握把", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "痛殴", en: "Bashrack", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "咆哮", en: "Bellows", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "深呼吸", en: "Deepbreath", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "曳火", en: "Flutterfire", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "连袭", en: "Killstream", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "耀光", en: "Ramflare", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "冲撞", en: "Slap", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "撞针", en: "Slapneedle", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "花火", en: "Spark", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "猛砸", en: "Splat", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "缝针", en: "Stitch", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "迅火", en: "Swiftfire", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "雷鼓", en: "Thunderdrum", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "呼啸", en: "Zip", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "啸火", en: "Zipfire", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""},
        {name: "飞针", en: "Zipneedle", slot: "填弹器", where: "福尔图娜 · Rude Zuud", mission: "打造", mats: "", note: ""}
      ]
    },
    {
      id: "kdrive", name: "滑板",
      desc: "板身 × 机鼻 × 喷口 × 反应器 组合，只有板身给精通经验。目前只列魔胎之境感染滑板部件，Ventkids 常规部件待补。",
      slots: ["板身", "机鼻", "喷口", "反应器"],
      items: [
        {name: "Feverspine", en: "Feverspine", slot: "板身", where: "魔胎之境 · 祖母竞赛", mission: "Dead Drop 竞赛奖励", mats: "", note: "感染滑板，国服名待核"},
        {name: "Gristlebuck", en: "Gristlebuck", slot: "反应器", where: "魔胎之境 · 祖母竞赛", mission: "Muck and Mire 竞赛奖励", mats: "", note: "感染滑板，国服名待核"},
        {name: "Steeba", en: "Steeba", slot: "喷口", where: "魔胎之境 · 祖母竞赛", mission: "Pride Before a Fall 竞赛奖励", mats: "", note: "感染滑板，国服名待核"},
        {name: "Nodulite", en: "Nodulite", slot: "机鼻", where: "魔胎之境 · 祖母竞赛", mission: "Exocrine Flow 竞赛奖励", mats: "", note: "感染滑板，国服名待核"}
      ]
    }
  ]
};
