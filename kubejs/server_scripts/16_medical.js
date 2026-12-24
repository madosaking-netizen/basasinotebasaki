// 黒鉄文明 v0.21.33 医療アイテム＋料理ゲート
// 即時回復はFirst Aidの部位別HPを壊さないよう小回復＋長めクールダウン。
// 包帯=序盤(HP2/10秒) 救急キット=蒸気以降の鋼(HP6/30秒) ナノ医療=HV素材(HP12/60秒)
var MED_ITEMS = {
  'kubejs:field_bandage': [2, 200, '野戦包帯'],
  'kubejs:first_aid_kit': [6, 600, '救急キット'],
  'kubejs:nano_medkit': [12, 1200, 'ナノ医療キット']
}
ItemEvents.rightClicked(event => {
  try {
    var id = String(event.item.id)
    var spec = MED_ITEMS[id]
    if (!spec) return
    var p = event.player
    event.cancel()
    if (p.health >= p.maxHealth) { p.tell('§e[医療] HPは満タンです、少佐。'); return }
    var now = p.age
    var last = p.persistentData.getLong('kurogane_med_last')
    if (!p.creative && now - last < spec[1]) {
      p.tell('§e[医療] 処置の間隔が短すぎます。あと約' + Math.ceil((spec[1] - (now - last)) / 20) + '秒待ってください。')
      return
    }
    p.persistentData.putLong('kurogane_med_last', now)
    p.heal(spec[0])
    if (!p.creative) event.item.shrink(1)
    p.tell('§a[医療] ' + spec[2] + 'を使用。HP+' + spec[0] + '（重傷部位はFirst Aid画面で治療してください）')
  } catch (e) {}
})
ServerEvents.recipes(function (event) {
  // 野戦包帯: 序盤（羊毛＋糸）
  event.shaped('2x kubejs:field_bandage', ['WSW', ' S '], { W: '#minecraft:wool', S: 'minecraft:string' })
  // 救急キット: 蒸気時代の鋼板ケース＋包帯＋消毒用アルコール代わりの発酵素材
  event.shaped('kubejs:first_aid_kit', [' B ', 'SBS', ' P '], {
    B: 'kubejs:field_bandage', S: 'gtceu:steel_plate', P: 'minecraft:paper'
  })
  // ナノ医療キット: HV素材（ステンレス＋発展回路＋救急キット）
  event.shaped('kubejs:nano_medkit', [' C ', 'SKS', ' C '], {
    C: 'gtceu:advanced_integrated_circuit', S: 'gtceu:stainless_steel_plate', K: 'kubejs:first_aid_kit'
  })
  // 料理ゲート: 缶詰の空き缶は鉄インゴット直行をやめ、蒸気時代の鋼板製に（缶詰工業は蒸気以降）
  event.remove({ output: 'provisionersdelight:food_can' })
  event.shaped('2x provisionersdelight:food_can', [' S ', 'N N', ' S '], {
    S: 'gtceu:steel_plate', N: 'minecraft:iron_nugget'
  })
})
