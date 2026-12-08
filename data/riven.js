/* 紫卡（Riven）数据与公式
 * 基础数值来自社区解析工具 RivenParser（与游戏内实测值一致），
 * 显示值公式：
 *   正词条 = 基础值 × 15 × 倾向 × 词条衰减(2条0.66 / 3条0.5) × 1.25^负词条数 × 9(满级)
 *   负词条 = -基础值 × 15 × 倾向 × 负词条衰减(2正0.33 / 3正0.5) × 词条衰减(1负=1) × 9
 *   每项数值还会在 90% ~ 110% 之间随机（即“范围”）。
 * 显示的百分数 = 内部值 × 100（初始连击除外）。
 */
window.WF_RIVEN = {
  /* 2026-10 改版：裂罅倾向系统移除，所有武器统一按 1.2 倾向计算 */
  disp: { fixed: 1.2, label: '1.20（全武器统一）' },

  categories: {
    rifle: {
      label: '步枪 / 狙击',
      stats: {
        WeaponArmorPiercingDamageMod: 0.01333,
        WeaponCritChanceMod: 0.016666,
        WeaponCritDamageMod: 0.013333,
        WeaponElectricityDamageMod: 0.01,
        WeaponFireDamageMod: 0.01,
        WeaponFireRateMod: 0.00667,
        WeaponFreezeDamageMod: 0.01,
        WeaponImpactDamageMod: 0.013333,
        WeaponProcTimeMod: 0.01111,
        WeaponSlashDamageMod: 0.013333,
        WeaponStunChanceMod: 0.01,
        WeaponToxinDamageMod: 0.01,
        WeaponAmmoMaxMod: 0.00555,
        WeaponClipMaxMod: 0.005555,
        WeaponDamageAmountMod: 0.018333,
        WeaponFireIterationsMod: 0.01,
        WeaponProjectileSpeedMod: 0.01,
        WeaponPunctureDepthMod: 0.03,
        WeaponRecoilReductionMod: -0.01,
        WeaponReloadSpeedMod: 0.005555,
        WeaponFactionDamageCorpus: 0.005,
        WeaponFactionDamageGrineer: 0.005,
        WeaponFactionDamageInfested: 0.005,
        WeaponZoomFovMod: 0.006666
      }
    },
    shotgun: {
      label: '霰弹枪',
      stats: {
        WeaponArmorPiercingDamageMod: 0.01333,
        WeaponCritChanceMod: 0.01,
        WeaponCritDamageMod: 0.01,
        WeaponElectricityDamageMod: 0.01,
        WeaponFireDamageMod: 0.01,
        WeaponFireRateMod: 0.01,
        WeaponFreezeDamageMod: 0.01,
        WeaponImpactDamageMod: 0.013333,
        WeaponProcTimeMod: 0.01111,
        WeaponSlashDamageMod: 0.013333,
        WeaponStunChanceMod: 0.01,
        WeaponToxinDamageMod: 0.01,
        WeaponAmmoMaxMod: 0.01,
        WeaponClipMaxMod: 0.005555,
        WeaponDamageAmountMod: 0.0183,
        WeaponFireIterationsMod: 0.0133,
        WeaponProjectileSpeedMod: 0.01,
        WeaponPunctureDepthMod: 0.03,
        WeaponRecoilReductionMod: -0.01,
        WeaponReloadSpeedMod: 0.005555,
        WeaponFactionDamageCorpus: 0.005,
        WeaponFactionDamageGrineer: 0.005,
        WeaponFactionDamageInfested: 0.005
      }
    },
    pistol: {
      label: '手枪 / 副武器',
      stats: {
        WeaponArmorPiercingDamageMod: 0.01333,
        WeaponCritChanceMod: 0.016666,
        WeaponCritDamageMod: 0.01,
        WeaponElectricityDamageMod: 0.01,
        WeaponFireDamageMod: 0.01,
        WeaponFireRateMod: 0.0083,
        WeaponFreezeDamageMod: 0.01,
        WeaponImpactDamageMod: 0.013333,
        WeaponProcTimeMod: 0.01111,
        WeaponSlashDamageMod: 0.013333,
        WeaponStunChanceMod: 0.01,
        WeaponToxinDamageMod: 0.01,
        WeaponAmmoMaxMod: 0.01,
        WeaponClipMaxMod: 0.005555,
        WeaponDamageAmountMod: 0.0244,
        WeaponFireIterationsMod: 0.0133,
        WeaponProjectileSpeedMod: 0.01,
        WeaponPunctureDepthMod: 0.03,
        WeaponRecoilReductionMod: -0.01,
        WeaponReloadSpeedMod: 0.005555,
        WeaponFactionDamageCorpus: 0.005,
        WeaponFactionDamageGrineer: 0.005,
        WeaponFactionDamageInfested: 0.005,
        WeaponZoomFovMod: 0.0089
      }
    },
    melee: {
      label: '近战',
      stats: {
        WeaponMeleeDamageMod: 0.0183,
        WeaponArmorPiercingDamageMod: 0.0133,
        WeaponImpactDamageMod: 0.0133,
        WeaponSlashDamageMod: 0.0133,
        WeaponCritChanceMod: 0.02,
        WeaponCritDamageMod: 0.01,
        WeaponElectricityDamageMod: 0.01,
        WeaponFireDamageMod: 0.01,
        WeaponFreezeDamageMod: 0.01,
        WeaponToxinDamageMod: 0.01,
        WeaponProcTimeMod: 0.01111,
        WeaponMeleeFactionDamageCorpus: 0.005,
        WeaponMeleeFactionDamageGrineer: 0.005,
        WeaponMeleeFactionDamageInfested: 0.005,
        WeaponFireRateMod: 0.0061,
        WeaponStunChanceMod: 0.01,
        ComboDurationMod: 0.0721,
        SlideAttackCritChanceMod: 0.013334,
        WeaponMeleeRangeIncMod: 0.02158,
        WeaponMeleeFinisherDamageMod: 0.0133,
        WeaponMeleeComboEfficiencyMod: 0.00816,
        WeaponMeleeComboInitialBonusMod: 0.27224,
        WeaponMeleeComboPointsOnHitMod: -0.01165,
        WeaponMeleeComboBonusOnHitMod: 0.00653
      }
    },
    archgun: {
      label: 'Archgun（空战枪）',
      stats: {
        WeaponArmorPiercingDamageMod: 0.01,
        WeaponCritChanceMod: 0.0111,
        WeaponCritDamageMod: 0.0089,
        WeaponElectricityDamageMod: 0.0133,
        WeaponFireDamageMod: 0.0133,
        WeaponFireRateMod: 0.00667,
        WeaponFreezeDamageMod: 0.0133,
        WeaponImpactDamageMod: 0.01,
        WeaponProcTimeMod: 0.01111,
        WeaponSlashDamageMod: 0.01,
        WeaponStunChanceMod: 0.0067,
        WeaponToxinDamageMod: 0.0133,
        WeaponAmmoMaxMod: 0.0111,
        WeaponClipMaxMod: 0.0067,
        WeaponDamageAmountMod: 0.0111,
        WeaponFireIterationsMod: 0.0067,
        WeaponPunctureDepthMod: 0.03,
        WeaponRecoilReductionMod: -0.01,
        WeaponReloadSpeedMod: 0.0111,
        WeaponFactionDamageCorpus: 0.005,
        WeaponFactionDamageGrineer: 0.005,
        WeaponZoomFovMod: 0.006666
      }
    }
  },

  labels: {
    WeaponDamageAmountMod: '基础伤害',
    WeaponMeleeDamageMod: '近战伤害',
    WeaponFireIterationsMod: '多重射击',
    WeaponCritChanceMod: '暴击几率',
    WeaponCritDamageMod: '暴击伤害',
    WeaponStunChanceMod: '触发几率',
    WeaponProcTimeMod: '触发持续时间',
    WeaponFireRateMod: '射速 / 攻速',
    WeaponReloadSpeedMod: '装填速度',
    WeaponClipMaxMod: '弹匣容量',
    WeaponAmmoMaxMod: '弹药上限',
    WeaponProjectileSpeedMod: '弹道速度',
    WeaponPunctureDepthMod: '穿透',
    WeaponRecoilReductionMod: '后坐力',
    WeaponZoomFovMod: '变焦',
    WeaponFireDamageMod: '火焰伤害',
    WeaponFreezeDamageMod: '冰冻伤害',
    WeaponElectricityDamageMod: '电击伤害',
    WeaponToxinDamageMod: '毒素伤害',
    WeaponSlashDamageMod: '切割伤害',
    WeaponImpactDamageMod: '冲击伤害',
    WeaponArmorPiercingDamageMod: '穿刺伤害',
    WeaponFactionDamageCorpus: '对 Corpus 伤害',
    WeaponFactionDamageGrineer: '对 Grineer 伤害',
    WeaponFactionDamageInfested: '对 Infested 伤害',
    WeaponMeleeFactionDamageCorpus: '近战对 Corpus 伤害',
    WeaponMeleeFactionDamageGrineer: '近战对 Grineer 伤害',
    WeaponMeleeFactionDamageInfested: '近战对 Infested 伤害',
    WeaponMeleeRangeIncMod: '攻击范围',
    ComboDurationMod: '连击持续时间',
    WeaponMeleeComboEfficiencyMod: '连击效率',
    WeaponMeleeComboInitialBonusMod: '初始连击',
    WeaponMeleeComboPointsOnHitMod: '命中连击数',
    WeaponMeleeComboBonusOnHitMod: '命中连击加成',
    SlideAttackCritChanceMod: '滑铲暴击几率',
    WeaponMeleeFinisherDamageMod: '处决伤害'
  },

  order: {
    gun: ['WeaponDamageAmountMod', 'WeaponFireIterationsMod', 'WeaponCritChanceMod', 'WeaponCritDamageMod',
      'WeaponStunChanceMod', 'WeaponFireRateMod', 'WeaponReloadSpeedMod', 'WeaponClipMaxMod',
      'WeaponFireDamageMod', 'WeaponFreezeDamageMod', 'WeaponElectricityDamageMod', 'WeaponToxinDamageMod',
      'WeaponSlashDamageMod', 'WeaponImpactDamageMod', 'WeaponArmorPiercingDamageMod',
      'WeaponPunctureDepthMod', 'WeaponRecoilReductionMod', 'WeaponZoomFovMod',
      'WeaponProjectileSpeedMod', 'WeaponAmmoMaxMod', 'WeaponProcTimeMod',
      'WeaponFactionDamageCorpus', 'WeaponFactionDamageGrineer', 'WeaponFactionDamageInfested'],
    melee: ['WeaponMeleeDamageMod', 'WeaponCritChanceMod', 'WeaponCritDamageMod', 'WeaponStunChanceMod',
      'WeaponFireRateMod', 'WeaponMeleeRangeIncMod', 'ComboDurationMod', 'WeaponMeleeComboEfficiencyMod',
      'WeaponMeleeComboInitialBonusMod', 'SlideAttackCritChanceMod', 'WeaponMeleeFinisherDamageMod',
      'WeaponSlashDamageMod', 'WeaponFireDamageMod', 'WeaponFreezeDamageMod',
      'WeaponElectricityDamageMod', 'WeaponToxinDamageMod', 'WeaponImpactDamageMod',
      'WeaponArmorPiercingDamageMod', 'WeaponProcTimeMod', 'WeaponMeleeComboPointsOnHitMod',
      'WeaponMeleeComboBonusOnHitMod', 'WeaponMeleeFactionDamageCorpus',
      'WeaponMeleeFactionDamageGrineer', 'WeaponMeleeFactionDamageInfested']
  },

  /* 词条“好坏”：正数=越高越好，负数=越低越好（变焦）、或本身是负面 */
  weights: {
    gun: {
      WeaponDamageAmountMod: 4.0, WeaponFireIterationsMod: 5.0,
      WeaponCritChanceMod: 3.0, WeaponCritDamageMod: 3.0, WeaponStunChanceMod: 1.6,
      WeaponFireRateMod: 2.0, WeaponReloadSpeedMod: 1.0, WeaponClipMaxMod: 0.5,
      WeaponAmmoMaxMod: 0.3, WeaponProjectileSpeedMod: 0.4, WeaponPunctureDepthMod: 0.7,
      WeaponRecoilReductionMod: 1.1, WeaponZoomFovMod: -0.9, WeaponProcTimeMod: 0.6,
      WeaponFireDamageMod: 0.8, WeaponFreezeDamageMod: 0.8,
      WeaponElectricityDamageMod: 0.8, WeaponToxinDamageMod: 0.8,
      WeaponSlashDamageMod: 0.9, WeaponImpactDamageMod: 0.3, WeaponArmorPiercingDamageMod: 0.4,
      WeaponFactionDamageCorpus: 0.6, WeaponFactionDamageGrineer: 0.6, WeaponFactionDamageInfested: 0.5
    },
    melee: {
      WeaponMeleeDamageMod: 4.0, WeaponCritChanceMod: 3.2, WeaponCritDamageMod: 3.2,
      WeaponStunChanceMod: 1.4, WeaponFireRateMod: 2.4, WeaponMeleeRangeIncMod: 2.6,
      ComboDurationMod: 1.2, WeaponMeleeComboEfficiencyMod: 1.8,
      WeaponMeleeComboInitialBonusMod: 1.0, SlideAttackCritChanceMod: 0.8,
      WeaponMeleeFinisherDamageMod: 0.6, WeaponSlashDamageMod: 0.9,
      WeaponFireDamageMod: 0.8, WeaponFreezeDamageMod: 0.8,
      WeaponElectricityDamageMod: 0.8, WeaponToxinDamageMod: 0.8,
      WeaponImpactDamageMod: 0.3, WeaponArmorPiercingDamageMod: 0.4, WeaponProcTimeMod: 0.6,
      WeaponMeleeComboPointsOnHitMod: -0.5, WeaponMeleeComboBonusOnHitMod: 0.4,
      WeaponMeleeFactionDamageCorpus: 0.6, WeaponMeleeFactionDamageGrineer: 0.6,
      WeaponMeleeFactionDamageInfested: 0.5
    }
  },

  /* 流派：对特定词条的权重倍率 */
  profiles: {
    crit: { WeaponCritChanceMod: 1.35, WeaponCritDamageMod: 1.35, WeaponStunChanceMod: 0.55 },
    status: { WeaponStunChanceMod: 2.0, WeaponCritChanceMod: 0.55, WeaponCritDamageMod: 0.55, WeaponFireIterationsMod: 1.1 },
    hybrid: {}
  },

  /* 场景：对特定词条的权重倍率 */
  scenes: {
    clear: { WeaponFireIterationsMod: 1.2, WeaponFireRateMod: 1.2, WeaponReloadSpeedMod: 1.1, WeaponMeleeRangeIncMod: 1.2 },
    boss: { WeaponCritChanceMod: 1.3, WeaponCritDamageMod: 1.35, WeaponDamageAmountMod: 1.2, WeaponFireRateMod: 0.75, WeaponMeleeDamageMod: 1.2 },
    endless: { WeaponStunChanceMod: 1.3, WeaponFireIterationsMod: 1.1, WeaponReloadSpeedMod: 1.2, WeaponMeleeComboEfficiencyMod: 1.3 }
  },

  /* 推荐配卡：英文原名，避免翻译歧义；括号内是常见中文叫法 */
  builds: {
    rifle: {
      crit: {
        aura: 'Corrosive Projection（腐蚀投射）',
        exilus: 'Vigilante Supplies（守望者补给）',
        mods: ['Serration（膛线）', 'Split Chamber（分裂膛室）', 'Point Strike（致命一击）', 'Vital Sense（致命感觉）',
          'Hunter Munitions（猎手弹药）', 'Malignant Force（恶性力量）', 'Hellfire（地狱火）', 'Vigilante Armaments（守望者武装）'],
        arcane: 'Primary Merciless（主武器·无情）',
        note: '暴击流吃多重和暴伤；紫卡优先“多重 + 暴击伤害 + 暴击几率”，负词条选变焦/后坐力。'
      },
      status: {
        aura: 'Corrosive Projection（腐蚀投射）',
        exilus: 'Vigilante Supplies（守望者补给）',
        mods: ['Serration（膛线）', 'Split Chamber（分裂膛室）', 'Malignant Force（恶性力量）', 'High Voltage（高压电）',
          'Toxic Barrage（剧毒弹幕）', 'Hellfire（地狱火）', 'Vigilante Armaments（守望者武装）', 'Hunter Munitions（猎手弹药）'],
        arcane: 'Primary Blight / Primary Frostbite',
        note: '触发流吃触发几率和多重；紫卡优先“触发几率 + 多重 + 基础伤害”。'
      },
      hybrid: {
        aura: 'Corrosive Projection（腐蚀投射）',
        exilus: 'Vigilante Supplies（守望者补给）',
        mods: ['Serration（膛线）', 'Split Chamber（分裂膛室）', 'Point Strike（致命一击）', 'Vital Sense（致命感觉）',
          'Malignant Force（恶性力量）', 'Hellfire（地狱火）', 'Vigilante Armaments（守望者武装）', 'Hunter Munitions（猎手弹药）'],
        arcane: 'Primary Merciless（主武器·无情）',
        note: '混合流紫卡最百搭：“多重 + 暴击 + 触发”任意三选二都不亏。'
      }
    },
    shotgun: {
      crit: {
        aura: 'Corrosive Projection（腐蚀投射）',
        exilus: 'Ammo Case（弹药箱）',
        mods: ['Primed Point Blank（高阶抵近射击）', "Hell's Chamber（地狱弹膛）", 'Blaze（烈焰）',
          'Blunderbuss（霰弹枪暴击）', 'Primed Ravage（高阶毁坏）', 'Toxic Barrage（剧毒弹幕）',
          'Frigid Blast（寒冷冲击）', 'Vigilante Armaments（守望者武装）'],
        arcane: 'Primary Merciless（主武器·无情）',
        note: '霰弹枪紫卡多重收益极高；暴击流需要暴击几率把暴击率顶到可用档。'
      },
      status: {
        aura: 'Corrosive Projection（腐蚀投射）',
        exilus: 'Ammo Case（弹药箱）',
        mods: ['Primed Point Blank（高阶抵近射击）', "Hell's Chamber（地狱弹膛）", 'Blaze（烈焰）',
          'Toxic Barrage（剧毒弹幕）', 'Frigid Blast（寒冷冲击）', 'Scattering Inferno（散射炼狱）',
          'Vigilante Armaments（守望者武装）', 'Chilling Grasp（冰冷之握）'],
        arcane: 'Primary Blight',
        note: '触发霰弹靠多重堆触发；紫卡优先“多重 + 触发 + 基伤”。'
      },
      hybrid: {
        aura: 'Corrosive Projection（腐蚀投射）',
        exilus: 'Ammo Case（弹药箱）',
        mods: ['Primed Point Blank（高阶抵近射击）', "Hell's Chamber（地狱弹膛）", 'Blaze（烈焰）',
          'Blunderbuss（霰弹枪暴击）', 'Toxic Barrage（剧毒弹幕）', 'Frigid Blast（寒冷冲击）',
          'Vigilante Armaments（守望者武装）', 'Chilling Grasp（冰冷之握）'],
        arcane: 'Primary Merciless（主武器·无情）',
        note: '混合流紫卡“多重 + 暴击 + 基伤”都能吃。'
      }
    },
    pistol: {
      crit: {
        aura: 'Pistol Amp（手枪增幅）',
        exilus: 'Steady Hands（稳定之手）',
        mods: ['Hornet Strike（黄蜂蜇刺）', 'Barrel Diffusion（枪管扩散）', 'Lethal Torrent（致命洪流）',
          'Pistol Gambit（手枪暴击）', 'Target Cracker（目标破坏者）', 'Primed Heated Charge（高阶加热装填）',
          'Convulsion（抽搐）', 'Jolt（电击）'],
        arcane: 'Secondary Merciless（副武器·无情）',
        note: '手枪紫卡多重和暴伤权重高；注意后坐力对连发手枪很致命。'
      },
      status: {
        aura: 'Pistol Amp（手枪增幅）',
        exilus: 'Steady Hands（稳定之手）',
        mods: ['Hornet Strike（黄蜂蜇刺）', 'Barrel Diffusion（枪管扩散）', 'Lethal Torrent（致命洪流）',
          'Convulsion（抽搐）', 'Jolt（电击）', 'Primed Heated Charge（高阶加热装填）',
          'Sure Shot（精准射击）', 'Gunslinger（枪手）'],
        arcane: 'Secondary Encumber（副武器·累赘）',
        note: '触发手枪靠射速和触发几率；紫卡优先“触发 + 多重 + 射速”。'
      },
      hybrid: {
        aura: 'Pistol Amp（手枪增幅）',
        exilus: 'Steady Hands（稳定之手）',
        mods: ['Hornet Strike（黄蜂蜇刺）', 'Barrel Diffusion（枪管扩散）', 'Lethal Torrent（致命洪流）',
          'Pistol Gambit（手枪暴击）', 'Convulsion（抽搐）', 'Jolt（电击）',
          'Primed Heated Charge（高阶加热装填）', 'Sure Shot（精准射击）'],
        arcane: 'Secondary Merciless（副武器·无情）',
        note: '混合手枪紫卡“多重 + 暴击 + 触发”最稳。'
      }
    },
    melee: {
      crit: {
        aura: 'Steel Charge（钢铁充能）',
        exilus: 'Dispatch Overdrive（超速击杀）',
        mods: ['Primed Pressure Point（高阶压迫点）', 'Blood Rush（血腥冲刺）', 'Organ Shatter（器官粉碎）',
          'Sacrificial Steel（献祭钢铁）', 'Condition Overload（状态超载）', 'Berserker Fury（狂战士之怒）',
          'Primed Reach（高阶延伸）', 'Voltaic Strike（雷击）'],
        arcane: 'Melee Influence（近战·影响）',
        note: '近战暴击流核心是暴击几率+暴伤+攻速；紫卡“暴击 + 攻速 + 范围”是万能组合。'
      },
      status: {
        aura: 'Steel Charge（钢铁充能）',
        exilus: 'Dispatch Overdrive（超速击杀）',
        mods: ['Primed Pressure Point（高阶压迫点）', 'Condition Overload（状态超载）', 'Weeping Wounds（泣血伤痕）',
          'Virulent Scourge（病毒灾祸）', 'Voltaic Strike（雷击）', 'Vicious Frost（邪恶冰霜）',
          'Berserker Fury（狂战士之怒）', 'Primed Reach（高阶延伸）'],
        arcane: 'Melee Exposure（近战·暴露）',
        note: '近战触发流靠状态叠加；紫卡“触发 + 攻速 + 范围”优先。'
      },
      hybrid: {
        aura: 'Steel Charge（钢铁充能）',
        exilus: 'Dispatch Overdrive（超速击杀）',
        mods: ['Primed Pressure Point（高阶压迫点）', 'Blood Rush（血腥冲刺）', 'Organ Shatter（器官粉碎）',
          'Weeping Wounds（泣血伤痕）', 'Condition Overload（状态超载）', 'Berserker Fury（狂战士之怒）',
          'Primed Reach（高阶延伸）', 'Virulent Scourge（病毒灾祸）'],
        arcane: 'Melee Influence（近战·影响）',
        note: '近战混合流紫卡“暴击 + 攻速 + 范围”最通用。'
      }
    },
    archgun: {
      crit: {
        aura: '—',
        exilus: '—',
        mods: ['Rubedo-Lined Barrel（赤铁内衬枪管）', 'Dual Rounds（双发）', 'Parallax Scope（视差瞄准镜）',
          'Hollowed Bullets（空尖弹）', 'Automatic Trigger（自动扳机）', 'Charged Bullets（充能弹）',
          'Critical Focus（暴击聚焦）', 'Marked Target（标记目标）'],
        arcane: '—',
        note: 'Archgun 配卡空间小，紫卡词条别贪多，多重和基伤最实在。'
      },
      status: {
        aura: '—',
        exilus: '—',
        mods: ['Rubedo-Lined Barrel（赤铁内衬枪管）', 'Dual Rounds（双发）', 'Charged Bullets（充能弹）',
          'Venomous Clip（剧毒弹匣）', 'Inferno（炼狱）', 'Polar Magazine（极寒弹匣）',
          'Automatic Trigger（自动扳机）', 'Magazine Extension（弹匣扩容）'],
        arcane: '—',
        note: 'Archgun 触发流收益一般，优先多重。'
      },
      hybrid: {
        aura: '—',
        exilus: '—',
        mods: ['Rubedo-Lined Barrel（赤铁内衬枪管）', 'Dual Rounds（双发）', 'Automatic Trigger（自动扳机）',
          'Parallax Scope（视差瞄准镜）', 'Hollowed Bullets（空尖弹）', 'Charged Bullets（充能弹）',
          'Critical Focus（暴击聚焦）', 'Marked Target（标记目标）'],
        arcane: '—',
        note: 'Archgun 通用的多重 + 基伤组合。'
      }
    }
  }
};
