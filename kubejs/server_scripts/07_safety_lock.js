// 黒鉄文明 v0.21.22 安全ロック: 未到達時代のアイテムは使用・設置・装備・攻撃できない
// 解禁判定は証明クエスト達成（FTBQuestsEvents.completed）で進む個人の証明時代。
// 旧セーブ移行: 証明時代が未記録のプレイヤーは、初回のみ所持品推定時代(global.kuroganeEra)から引き継ぐ。
// JEI非表示は Decursio Stages の制限ファイル（config/decursio_stages/restrictions/）と連動。
var SL_ERA_NAMES = ['青銅','蒸気','LV','MV','HV','EV','IV','LuV','ZPM/UV','UHV']
var SL_LOCKED = [
  [7, ['mekanism:digital_miner','mekanism:atomic_disassembler','industrialforegoing:laser_drill','cyber_ware_port:cyberheart']],
  [6, ['cyber_ware_port:brain_upgrades','cyber_ware_port:muscle_upgrades_wired_reflexes','mekanism:']],
  [5, ['ae2:pattern_provider','ad_astra:tier_2_rocket','cyber_ware_port:cyberlimbs','cyber_ware_port:skin_upgrades']],
  [4, ['ae2:','thermal:','waystones:','ad_astra:','pneumaticcraft:','cyber_ware_port:lungs_upgrades_oxygen','cyber_ware_port:cybereye_upgrades_night_vision']],
  [3, ['tacz:','immersiveengineering:','cyber_ware_port:','create:mechanical_crafter']],
  [2, ['fluxnetworks:','mekanism:teleporter','gtceu:lv_','gtceu:electric_blast_furnace','gtceu:basic_electronic_circuit','create:brass_','create:electron_tube','create:precision_mechanism']],
  [1, ['create:','createbigcannons:','tfmg:','railways:','gtceu:coke_oven','gtceu:primitive_blast_furnace','gtceu:lp_steam_','gtceu:hp_steam_','gtceu:steam_']]
]
var SL_PROOF_QUESTS = {
  '02B4B55FF505B213': 1,
  '2EFD7033A2A9C1B9': 2,
  '01904A461FB48D21': 3,
  '0BE9238BBA3C2150': 4,
  '4C2118EB7038571F': 5,
  '4E7F8D5325FE2E51': 6,
  '43DE4DB7CEF053B7': 7,
  '63D5D7CBA323C92C': 8,
  '6EC8750D9D7129F4': 9
}
function slRequiredEra(id) {
  var s = String(id)
  for (var i = 0; i < SL_LOCKED.length; i++) {
    var pats = SL_LOCKED[i][1]
    for (var j = 0; j < pats.length; j++) if (s.includes(pats[j])) return SL_LOCKED[i][0]
  }
  return -1
}
function slProofEra(player) {
  try {
    if (!player.persistentData.getBoolean('kurogane_proof_migrated')) {
      player.persistentData.putBoolean('kurogane_proof_migrated', true)
      player.persistentData.putInt('kurogane_proof_era', global.kuroganeEra || 0)
    }
    return player.persistentData.getInt('kurogane_proof_era')
  } catch (e) { return global.kuroganeEra || 0 }
}
function slGrantStages(player, era) {
  try {
    for (var i = 1; i <= era; i++) {
      player.server.runCommandSilent('decstages add ' + player.username + ' kurogane_era' + i)
    }
    player.persistentData.putInt('kurogane_stage_synced_era', era)
  } catch (e) {}
}
function slLockCheck(player, id) {
  var req = slRequiredEra(id)
  if (req > slProofEra(player) && !player.creative) {
    player.tell('§c[安全ロック] ' + SL_ERA_NAMES[req] + '時代の技術です。' + SL_ERA_NAMES[req] + 'の証明を完了するまで使用できません。')
    return true
  }
  return false
}
BlockEvents.placed(event => { try { if (event.player && slLockCheck(event.player, event.block.id)) event.cancel() } catch (e) {} })
ItemEvents.rightClicked(event => { try { if (slLockCheck(event.player, event.item.id)) event.cancel() } catch (e) {} })
try {
  EntityEvents.hurt(event => {
    try {
      var src = event.source
      var attacker = src && src.actual ? src.actual : null
      if (attacker && attacker.isPlayer && attacker.isPlayer()) {
        var hand = attacker.mainHandItem
        if (hand && slRequiredEra(hand.id) > slProofEra(attacker) && !attacker.creative) {
          attacker.tell('§c[安全ロック] 未解禁の技術では攻撃できません。')
          event.cancel()
        }
      }
    } catch (e) {}
  })
} catch (e) {}
PlayerEvents.tick(event => {
  var p = event.player
  if (p.age % 100 !== 0 || p.creative) return
  try {
    var era = slProofEra(p)
    if (p.persistentData.getInt('kurogane_stage_synced_era') !== era) slGrantStages(p, era)
    p.armorSlots.forEach(stack => { if (slRequiredEra(stack.id) > era) slLockCheck(p, stack.id) })
  } catch (e) {}
})
FTBQuestsEvents.completed(function (event) {
  try {
    var obj = event.object
    var hex = ''
    try { hex = String(obj.getID()) } catch (e1) {}
    if (!SL_PROOF_QUESTS[hex]) {
      try {
        hex = Number(obj.id).toString(16).toUpperCase()
        while (hex.length < 16) hex = '0' + hex
      } catch (e2) {}
    }
    var unlock = SL_PROOF_QUESTS[hex]
    if (!unlock) return
    var players = event.notifiedPlayers
    if (!players || players.length === 0) { if (event.player) players = [event.player] }
    if (!players) return
    players.forEach(function (player) {
      var cur = slProofEra(player)
      if (unlock > cur) {
        player.persistentData.putInt('kurogane_proof_era', unlock)
        if ((global.kuroganeEra || 0) < unlock) global.kuroganeEra = unlock
        slGrantStages(player, unlock)
        player.tell('§b[帝国復興プロトコル] 証明を確認。' + SL_ERA_NAMES[unlock] + '時代の設計図と安全ロックを解除しました。')
      }
    })
  } catch (e) { console.error('[safety_lock proof] ' + e) }
})
