// 黒鉄文明 v0.21.22 村人取引整理・機械忌避・クローン再生ポッド・記録断片
// 取引: 高度品（エンチャント本・ダイヤ/ネザライト装備等）を除去し、序盤は割高化。
// 機械忌避: 近くの機械が多い/銃を持つと値上げ、強すぎると取引拒否＋逃走。
var VC_BANNED_TRADE = ['enchanted_book','diamond_','netherite_','enchanted_golden_apple','totem_of_undying','elytra','trident','tacz:']
var VC_MACHINE_PREFIX = ['create:','gtceu:','immersiveengineering:','thermal:','mekanism:','ae2:','tfmg:','createbigcannons:']
var VC_RECORDS = {
  'kubejs:record_fragment_1': ['§7[記録断片 I] 冷凍睡眠施設の保守記録。','§7「少佐の覚醒は文明再建プロトコルの起動条件である。施設の電力は既に尽きている。」','§7「再生ポッドは栄養液なしでは不完全な再生しかできない。補充を怠るな。」'],
  'kubejs:record_fragment_2': ['§7[記録断片 II] 気候制御局の最終報告。','§7「文明核の停止により季節順序と水質浄化が失われた。地表水は汚染されている。」','§7「復旧には文明核の再起動が必要である。それまで異常気象は続く。」'],
  'kubejs:record_fragment_3': ['§7[記録断片 III] 解放同盟の檄文。','§7「鉄の亡霊が目覚めた。旧帝国の再建は、我々の自由の終わりを意味する。」','§7「村落は警戒せよ。工場が増えるほど、彼らの敵意は増すだろう。」']
}
function vcEra(player) {
  try { return player.persistentData.getInt('kurogane_proof_era') } catch (e) { return global.kuroganeEra || 0 }
}
function vcMachineScore(player) {
  var score = 0
  try {
    var w = player.level
    var cx = Math.floor(player.x); var cy = Math.floor(player.y); var cz = Math.floor(player.z)
    for (var dx = -12; dx <= 12; dx += 2) {
      for (var dy = -4; dy <= 6; dy += 2) {
        for (var dz = -12; dz <= 12; dz += 2) {
          var id = String(w.getBlock(cx + dx, cy + dy, cz + dz).id)
          for (var i = 0; i < VC_MACHINE_PREFIX.length; i++) {
            if (id.indexOf(VC_MACHINE_PREFIX[i]) === 0) { score++; break }
          }
        }
      }
    }
  } catch (e) {}
  return score
}
ItemEvents.entityInteracted(event => {
  try {
    var target = event.target
    var p = event.player
    if (!String(target.type).includes('villager') || p.creative) return
    var era = vcEra(p)
    if (era >= 4) return // HV以降の取引停止は08_hostility側
    var held = String(p.mainHandItem.id)
    var gunHeld = held.indexOf('tacz:') === 0
    var score = vcMachineScore(p)
    if (gunHeld || score >= 10) {
      event.cancel()
      p.tell(gunHeld ? '§c村人は銃を見て逃げ出した。取引はできない。' : '§c村人は機械の多さに怯えて逃げ出した。取引はできない。')
      try {
        var vx = target.x - p.x; var vz = target.z - p.z
        var len = Math.sqrt(vx * vx + vz * vz) || 1
        target.setDeltaMovement(vx / len * 0.7, 0.35, vz / len * 0.7)
      } catch (e2) {}
      return
    }
    // 取引整理: 高度品除去＋序盤割高＋機械忌避の値上げ
    try {
      var offers = target.getOffers()
      var removeIdx = []
      for (var i = 0; i < offers.size(); i++) {
        var offer = offers.get(i)
        var resultId = String(offer.getResult().id)
        var banned = false
        for (var b = 0; b < VC_BANNED_TRADE.length; b++) if (resultId.includes(VC_BANNED_TRADE[b])) banned = true
        if (banned) removeIdx.push(i)
      }
      for (var r = removeIdx.length - 1; r >= 0; r--) offers.remove(removeIdx[r])
      var markKey = 'kurogane_trade_mark_' + era + '_' + Math.min(score, 9)
      if (!target.persistentData.getBoolean(markKey)) {
        target.persistentData.putBoolean(markKey, true)
        var markup = era === 0 ? 0.5 : (era === 1 ? 0.3 : (era === 2 ? 0.15 : 0))
        markup += Math.min(score, 9) * 0.05
        if (markup > 0) {
          for (var j = 0; j < offers.size(); j++) {
            var of2 = offers.get(j)
            var base = of2.getCostA().count
            var extra = Math.max(1, Math.floor(base * markup))
            of2.setSpecialPriceDiff(of2.getSpecialPriceDiff() + extra)
          }
          if (score >= 3) p.tell('§e村人は近くの機械を警戒している。取引価格が上がっている。')
        }
      }
    } catch (e3) { console.error('[villager_trade] ' + e3) }
  } catch (e) {}
})
// 記録断片を読む
ItemEvents.rightClicked(event => {
  try {
    var lines = VC_RECORDS[String(event.item.id)]
    if (!lines) return
    var p = event.player
    var now = p.level.dayTime
    if (now - p.persistentData.getLong('kurogane_record_read_at') < 20) return
    p.persistentData.putLong('kurogane_record_read_at', now)
    lines.forEach(function (line) { p.tell(line) })
  } catch (e) {}
})
// クローン再生ポッド: 右クリックで登録、栄養液で充填
BlockEvents.rightClicked(event => {
  try {
    if (String(event.block.id) !== 'kubejs:clone_pod') return
    var p = event.player
    var pos = event.block.pos
    if (String(p.mainHandItem.id) === 'kubejs:nutrient_solution') {
      var charge = p.persistentData.getInt('kurogane_pod_charge')
      if (charge >= 3) { p.tell('§e再生ポッドは満充填です。'); return }
      if (!p.creative) p.mainHandItem.shrink(1)
      p.persistentData.putInt('kurogane_pod_charge', charge + 1)
      p.tell('§b[帝国復興プロトコル] 栄養液を充填しました（' + (charge + 1) + '/3）。')
      event.cancel()
      return
    }
    p.persistentData.putInt('kurogane_pod_x', pos.x)
    p.persistentData.putInt('kurogane_pod_y', pos.y + 1)
    p.persistentData.putInt('kurogane_pod_z', pos.z)
    p.persistentData.putBoolean('kurogane_pod_registered', true)
    try { p.server.runCommandSilent('spawnpoint ' + p.username + ' ' + pos.x + ' ' + (pos.y + 1) + ' ' + pos.z) } catch (e2) {}
    p.tell('§b[帝国復興プロトコル] 再生地点を登録しました。栄養液の残量: ' + p.persistentData.getInt('kurogane_pod_charge') + '/3。未充填の再生は弱体化が強くなります。')
    event.cancel()
  } catch (e) { console.error('[clone_pod] ' + e) }
})
// ベッドは睡眠専用: 再生地点はポッドに固定し直す（未登録時は初期スポーン）
PlayerEvents.tick(event => {
  var p = event.player
  if (p.age % 600 !== 0 || p.creative || p.spectator) return
  try {
    if (p.persistentData.getBoolean('kurogane_pod_registered')) {
      p.server.runCommandSilent('spawnpoint ' + p.username + ' ' + p.persistentData.getInt('kurogane_pod_x') + ' ' + p.persistentData.getInt('kurogane_pod_y') + ' ' + p.persistentData.getInt('kurogane_pod_z'))
    } else {
      try { p.setRespawnPosition(null, null, 0, false, false) } catch (e2) {}
    }
  } catch (e) {}
})
BlockEvents.rightClicked(event => {
  try {
    if (String(event.block.id).includes('_bed') && event.player && !event.player.creative) {
      event.player.tell('§7ベッドは睡眠専用です。再生地点はクローン再生ポッドで登録してください。')
    }
  } catch (e) {}
})
ServerEvents.recipes(function (event) {
  try {
    event.shaped('kubejs:clone_pod', ['BGB', 'GCG', 'BIB'], {
      B: 'gtceu:bronze_ingot', G: 'minecraft:glass', C: 'minecraft:copper_ingot', I: 'minecraft:iron_ingot'
    })
  } catch (e) { console.error('[clone_pod recipe] ' + e) }
  try { event.shapeless('2x kubejs:nutrient_solution', ['minecraft:honey_bottle', 'minecraft:milk_bucket']) } catch (e) {}
  try { event.smelting('minecraft:iron_nugget', 'kubejs:broken_gun_parts').xp(0.1) } catch (e) {}
  try { event.blasting('minecraft:iron_nugget', 'kubejs:broken_gun_parts').xp(0.1) } catch (e) {}
  try {
    event.shaped('minecraft:iron_ingot', ['PP', 'PP'], { P: 'kubejs:broken_gun_parts' })
  } catch (e) {}
})
