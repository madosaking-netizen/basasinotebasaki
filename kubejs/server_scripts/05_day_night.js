// 黒鉄文明 v0.21.1 昼夜スポーン（v0.21の既知の問題への対処）
// 設定: 再起動死体・解体ロボットを動かすナノマシンは日光（紫外線）で制御が劣化する。
// 昼は少数が弱体化して徘徊し、夜は本来の活動を取り戻す。
// v0.21.1: (1) 近くの敵性モブ数による上限 (2) 屋根・工場床など人工面へのスポーン回避
//          (3) 昼クリーパーの爆発半径を1に弱体化（紫外線で起爆制御も劣化）
var DAY_TYPES = ['minecraft:zombie','minecraft:zombie','minecraft:skeleton','minecraft:spider']
var DAY_HOSTILE = ['zombie','skeleton','creeper','spider','enderman','witch','pillager','vindicator','evoker','ravager','husk','stray','drowned','phantom','slime','magma_cube','blaze','ghast','wither_skeleton','piglin','hoglin','guardian','shulker','vex','silverfish','endermite']
var DAY_CAP = 6          // 半径64以内に敵性モブがこの数以上いたら昼スポーンしない
var NATURAL_GROUND = ['grass','dirt','sand','gravel','stone','snow','podzol','mycelium','cobblestone','moss','clay','terracotta','concrete','asphalt','path','mud','soul','netherrack','basalt','blackstone','deepslate','tuff','calcite','dripstone','ice','leaves','log','wood']
function countNearbyHostiles(kuroWorld, player) {
  // KubeJSのレベルAPI差異に備え複数経路を試し、全て失敗したら -1（判定不能）
  try {
    var AABB = Java.loadClass('net.minecraft.world.phys.AABB')
    var box = new AABB(player.x - 64, player.y - 32, player.z - 64, player.x + 64, player.y + 32, player.z + 64)
    var list = null
    try { list = kuroWorld.getEntitiesWithin(box) } catch (e) {}
    if (!list) {
      var Monster = Java.loadClass('net.minecraft.world.entity.monster.Monster')
      list = kuroWorld.getEntitiesOfClass(Monster, box)
    }
    if (!list) return -1
    var n = 0
    list.forEach(e => { if (DAY_HOSTILE.some(h => String(e.type).includes(h))) n++ })
    return n
  } catch (e) { return -1 }
}
PlayerEvents.tick(event => {
  var player = event.player
  if (player.age % 200 !== 0) return
  if ((player.isCreative && player.isCreative()) || (player.isSpectator && player.isSpectator())) return
  try {
    var kuroWorld = player.level
    if (!String(kuroWorld.dimension).includes('overworld')) return
    var t = kuroWorld.dayTime % 24000
    if (t > 11000) return // 昼のみ（夕方以降はバニラの夜スポーン）
    if (Math.random() > 0.35) return // 約10秒ごとに35% = 平均30秒に1体程度
    // 上限: 近くに既に敵が多いときは追加しない（長時間滞在での溜まり防止）
    var nearby = countNearbyHostiles(kuroWorld, player)
    if (nearby >= DAY_CAP) return
    if (nearby < 0) {
      // 判定不能な環境向けの保険: 直近8分の昼スポーン履歴で上限をかける
      var now = Date.now()
      global.kuroganeDaySpawns = (global.kuroganeDaySpawns || []).filter(ts => now - ts < 480000)
      if (global.kuroganeDaySpawns.length >= 8) return
    }
    var angle = Math.random() * Math.PI * 2
    var dist = 32 + Math.random() * 16
    var x = Math.floor(player.x + Math.cos(angle) * dist)
    var z = Math.floor(player.z + Math.sin(angle) * dist)
    var y = Math.floor(player.y)
    try { y = kuroWorld.getHeight('motion_blocking', x, z) } catch (e) {}
    if (Math.abs(y - player.y) > 24) return
    // 人工面回避: 足元が自然地形・廃墟の地面でなければ湧かせない（屋根・工場床対策）
    try {
      var ground = String(kuroWorld.getBlock(x, y - 1, z).id)
      if (!NATURAL_GROUND.some(g => ground.includes(g))) return
    } catch (e) {}
    var type = DAY_TYPES[Math.floor(Math.random() * DAY_TYPES.length)]
    var mob = kuroWorld.createEntity(type)
    if (!mob) return
    mob.setPos(x + 0.5, y, z + 0.5)
    mob.persistentData.putBoolean('kurogane_day_spawn', true)
    // 昼クリーパーは爆発も弱体化（工場破壊リスクの緩和。夜のクリーパーは通常通り）
    if (type === 'minecraft:creeper') {
      try { mob.mergeNbt({ ExplosionRadius: 1 }) } catch (e) {}
    }
    kuroWorld.addFreshEntity(mob)
    if (nearby < 0) (global.kuroganeDaySpawns = global.kuroganeDaySpawns || []).push(Date.now())
  } catch (e) { console.error('[day_night] ' + e) }
})
