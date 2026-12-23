// 黒鉄文明 敵対エスカレーション: 時代進行で連合・軍閥の敵対が上がる
// HV(時代4)で村人取引停止、MV(時代3)以降は定期襲撃（前警告つき）
PlayerEvents.tick(event => {
  var p = event.player
  if (p.age % 200 !== 0 || p.creative || p.spectator) return
  try {
    var era = global.kuroganeEra || 0
    var seen = p.persistentData.getInt('kurogane_hostility_era')
    if (era > seen) {
      p.persistentData.putInt('kurogane_hostility_era', era)
      if (era === 3) p.tell('§e[帝国復興プロトコル] 警告：村落の衛兵が銃火器を配備し始めました。軍閥の襲撃が予想されます。')
      if (era === 4) p.tell('§c[帝国復興プロトコル] 警告：現地住民が少佐を「鉄の亡霊」と認定。村落との取引は停止され、民兵の攻撃が始まります。')
      if (era >= 5) p.tell('§c[帝国復興プロトコル] 警告：解放同盟の末裔勢力が全面戦争態勢に入りました。輸送路と工場への襲撃が激化します。')
    }
    // 襲撃: MV以降、約3日ごとに前警告→襲撃
    if (era >= 3) {
      var now = p.level.dayTime
      var nextRaid = p.persistentData.getLong('kurogane_next_raid')
      if (nextRaid === 0) { p.persistentData.putLong('kurogane_next_raid', now + 72000) }
      else if (now > nextRaid - 12000 && !p.persistentData.getBoolean('kurogane_raid_warned')) {
        p.persistentData.putBoolean('kurogane_raid_warned', true)
        p.tell('§e[帝国復興プロトコル] 警告：襲撃部隊の接近を検知。約半日後に到達します。防衛準備を。')
      } else if (now >= nextRaid) {
        p.persistentData.putLong('kurogane_next_raid', now + 72000)
        p.persistentData.putBoolean('kurogane_raid_warned', false)
        var kuroWorld = p.level
        var count = 3 + era
        for (var i = 0; i < count; i++) {
          var ang = Math.random() * Math.PI * 2
          var dist = 28 + Math.random() * 8
          var mx = Math.floor(p.x + Math.cos(ang) * dist)
          var mz = Math.floor(p.z + Math.sin(ang) * dist)
          var my = kuroWorld.getHeight('motion_blocking', mx, mz)
          var type = i % 3 === 2 ? 'minecraft:vindicator' : 'minecraft:pillager'
          var mob = kuroWorld.createEntity(type)
          mob.setPosition(mx + 0.5, my, mz + 0.5)
          mob.spawn()
        }
        p.tell('§c[帝国復興プロトコル] 襲撃部隊が到達しました。迎撃してください、少佐。')
      }
    }
  } catch (e) { console.error('[hostility] ' + e) }
})
// HV以降: 村人取引停止
ItemEvents.entityInteracted(event => {
  try {
    var target = event.target
    var p = event.player
    if (String(target.type).includes('villager') && (global.kuroganeEra || 0) >= 4 && !p.creative) {
      event.cancel()
      p.tell('§c村人は少佐を見て逃げ出した。取引はもうできない。')
    }
  } catch (e) {}
})
