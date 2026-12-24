// 黒鉄文明 v0.21.32 感染症警告: Plague Delightの病気に感染したらプロトコルが警告し治療法を示す
// 警告はダメージより先に独立して出す（感染検知のみ。症状自体はMOD側）
var INF_DISEASES = {
  'plaguedelight:anthrax': ['炭疽', 'ペニシリン'],
  'plaguedelight:coronavirus': ['コロナウイルス感染症', '抗ウイルス薬'],
  'plaguedelight:dysentery': ['赤痢', 'ペニシリン'],
  'plaguedelight:malaria': ['マラリア', 'キニーネトニック'],
  'plaguedelight:plague': ['ペスト', 'ペニシリン'],
  'plaguedelight:rabies': ['狂犬病', '狂犬病予防薬（培養から製造）'],
  'plaguedelight:salmonella': ['サルモネラ症', 'ペニシリン'],
  'plaguedelight:scarlet_fever': ['猩紅熱', 'インフェルニシリン'],
  'plaguedelight:smallpox': ['天然痘', '抗ウイルス薬'],
  'plaguedelight:swine_flu': ['豚インフルエンザ', '抗ウイルス薬']
}
var INF_ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
var INF_ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
function infHas(p, id) {
  try {
    var eff = INF_ForgeRegistries.MOB_EFFECTS.getValue(new INF_ResourceLocation(id))
    return eff != null && p.hasEffect(eff)
  } catch (e) { return false }
}
PlayerEvents.tick(event => {
  var p = event.player
  if (p.age % 40 !== 0) return
  try {
    var ids = Object.keys(INF_DISEASES)
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i]
      var key = 'kurogane_inf_' + id.split(':')[1]
      var has = infHas(p, id)
      if (has && !p.persistentData.getBoolean(key)) {
        p.persistentData.putBoolean(key, true)
        p.tell('§c[帝国復興プロトコル] 警告：' + INF_DISEASES[id][0] + 'に感染しました。治療：' + INF_DISEASES[id][1] + '。放置すると衰弱します。')
      } else if (!has && p.persistentData.getBoolean(key)) {
        p.persistentData.putBoolean(key, false)
        p.tell('§a[帝国復興プロトコル] ' + INF_DISEASES[id][0] + 'の症状が治まりました。')
      }
    }
  } catch (e) {}
})
