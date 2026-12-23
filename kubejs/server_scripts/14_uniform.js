// 帝国軍軍服の初期配布と再配布（着脱不可の代替: 紛失時にプロトコルが再支給）
var UNIFORM_PARTS = ['kubejs:imperial_uniform_helmet', 'kubejs:imperial_uniform_chestplate', 'kubejs:imperial_uniform_leggings', 'kubejs:imperial_uniform_boots']
function uniformCount(p) {
  var cnt = 0
  try {
    p.inventory.allItems.forEach(function (st) { if (UNIFORM_PARTS.indexOf(String(st.id)) >= 0) cnt++ })
    p.armorSlots.forEach(function (st) { if (UNIFORM_PARTS.indexOf(String(st.id)) >= 0) cnt++ })
  } catch (e) {}
  return cnt
}
function giveUniform(p, msg) {
  UNIFORM_PARTS.forEach(function (id) { p.give(id) })
  p.tell(msg)
}
PlayerEvents.tick(event => {
  var p = event.player
  if (p.age % 100 !== 0) return
  try {
    if (!p.persistentData.getBoolean('kurogane_uniform_issued')) {
      p.persistentData.putBoolean('kurogane_uniform_issued', true)
      if (uniformCount(p) === 0) giveUniform(p, '§b[帝国復興プロトコル] 帝国軍軍服を支給しました。インベントリ画面のコスメティックアーマー欄（防具アイコンのボタン）に入れると、防具着用時も軍服の姿になります、少佐。')
    } else if (p.age % 1200 === 0 && uniformCount(p) === 0) {
      giveUniform(p, '§b[帝国復興プロトコル] 軍服の紛失を検知。再支給しました。')
    }
  } catch (e) { console.error('[uniform] ' + e) }
})
