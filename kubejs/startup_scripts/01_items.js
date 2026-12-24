// 黒鉄文明 v0.21.22 追加アイテム/ブロック（テクスチャはバニラ流用）
// 壊れた銃部品・記録断片・栄養液・クローン再生ポッド。専用テクスチャは後日差し替え前提。
StartupEvents.registry('item', function (event) {
  event.create('civilization_core')
    .displayName('文明核 -Civilization Core-')
    .maxStackSize(1)
    .rarity('epic')
    .tooltip('全ての時代を積み上げた証。これを作ったらクリア。')
  event.create('broken_gun_parts')
    .displayName('壊れた銃部品')
    .tooltip('旧軍の銃の残骸。そのままでは撃てないが、素材として回収できる。')
  event.create('nutrient_solution')
    .displayName('栄養液')
    .tooltip('クローン再生ポッドの補充用。ポッドを右クリックで充填する。')
  event.create('record_fragment_1')
    .displayName('記録断片 I：冷凍睡眠施設')
    .maxStackSize(1)
    .tooltip('右クリックで記録を読む。')
  event.create('record_fragment_2')
    .displayName('記録断片 II：気候制御の停止')
    .maxStackSize(1)
    .tooltip('右クリックで記録を読む。')
  event.create('record_fragment_3')
    .displayName('記録断片 III：解放同盟')
    .maxStackSize(1)
    .tooltip('右クリックで記録を読む。')
})
StartupEvents.registry('block', function (event) {
  event.create('clone_pod')
    .displayName('クローン再生ポッド')
    .material('metal')
    .hardness(3.0)
    .resistance(6.0)
    .requiresTool(true)
})
// 帝国軍軍服（見た目専用。防御力0、コスメティックスロット用）
StartupEvents.registry('item', function (event) {
  var uniformParts = [
    ['imperial_uniform_helmet', 'helmet', '帝国軍軍帽'],
    ['imperial_uniform_chestplate', 'chestplate', '帝国軍上着'],
    ['imperial_uniform_leggings', 'leggings', '帝国軍ズボン'],
    ['imperial_uniform_boots', 'boots', '帝国軍ブーツ']
  ]
  uniformParts.forEach(function (part) {
    event.create(part[0], part[1])
      .displayName(part[2])
      .maxStackSize(1)
      .rarity('uncommon')
      .tooltip('黒鉄帝国軍の軍服。インベントリのコスメティックアーマー欄に入れると、防具を着ても軍服の姿になる。')
      .modifyTier(function (tier) {
        tier.slotProtections = [0, 0, 0, 0]
        tier.durabilityMultiplier = 1000
        tier.toughness = 0
        tier.knockbackResistance = 0
      })
  })
})

// 黒鉄文明 v0.21.33 医療アイテム（First Aid併用前提の即時小回復。回復量・クールダウンは16_medical.js）
StartupEvents.registry('item', function (event) {
  event.create('field_bandage')
    .displayName('野戦包帯')
    .maxStackSize(16)
    .tooltip('右クリックで使用：HPを2回復（クールダウン10秒）。序盤の応急処置。重傷はFirst Aidの治療を。')
  event.create('first_aid_kit')
    .displayName('救急キット')
    .maxStackSize(8)
    .tooltip('右クリックで使用：HPを6回復（クールダウン30秒）。鋼製ケース入りの軍用救急セット。')
  event.create('nano_medkit')
    .displayName('ナノ医療キット')
    .maxStackSize(4)
    .rarity('rare')
    .tooltip('右クリックで使用：HPを12回復（クールダウン60秒）。医療ナノマシンによる高速修復。')
})
