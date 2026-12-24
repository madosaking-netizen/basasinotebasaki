// 黒鉄文明 v0.17 リアリズム: 水圧・気圧・地下ガス・深度硬度・汚染水
var MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
var MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
var BlockPos = Java.loadClass('net.minecraft.core.BlockPos')

function armorScore(player) {
  var score = 0
  try {
    player.armorSlots.forEach(stack => {
      var id = String(stack.id)
      if (id.includes('hazmat') || id.includes('mekasuit') || id.includes('rubber')) score += 2
      else if (id.includes('netherite') || id.includes('steel') || id.includes('titanium')) score += 1
    })
  } catch (e) {}
  return score
}
function hasMask(player) {
  try {
    var head = player.getItemBySlot(Java.loadClass('net.minecraft.world.entity.EquipmentSlot').HEAD)
    var id = String(head.id)
    return id.includes('hazmat') || id.includes('mekasuit') || id.includes('mask') || id.includes('gas')
  } catch (e) { return false }
}

PlayerEvents.tick(event => {
  var player = event.player
  if (player.age % 40 !== 0) return
  if (!player.persistentData.getBoolean('kurogane_v2134')) { player.persistentData.putBoolean('kurogane_v2134', true); player.tell('§b帝国復興プロトコル接続中（v0.21.34）') }
  if (player.isSpectator && player.isSpectator()) return
  try {
    var kuroWorld = player.level
    var pos = player.blockPosition()
    var y = player.y
    var armor = armorScore(player)
    // --- 水圧 + 汚染水 ---
    if (player.isInWater() && !player.persistentData.getBoolean('kurogane_core_done')) {
      var depth = 0
      for (var i = 1; i <= 40; i++) {
        var blk = kuroWorld.getBlock(pos.getX(), pos.getY() + i, pos.getZ())
        if (String(blk.id).includes('water')) depth++
        else break
      }
      if (depth > 12 && armor < 4) {
        player.tell('§c警告：水圧が限界に近づいています。深度 ' + depth + 'm')
        player.attack(player.damageSources().magic(), Math.min(4, (depth - 12) * 0.15))
      }
      // 汚染水曝露（防護が薄い場合）: 猶予5秒の後に継続ダメージ
      if (true) { // 警告は防護の有無によらず表示
        var exp = (player.persistentData.getInt('kurogane_water_exposure') || 0) + 40
        player.persistentData.putInt('kurogane_water_exposure', exp)
        if (exp <= 40) player.tell('§e警告：汚染水に接触しています。長時間の浸水は危険です。')
        if (exp > 100) {
          player.addEffect(new MobEffectInstance(MobEffects.WEAKNESS, 100, 0))
          player.addEffect(new MobEffectInstance(MobEffects.POISON, 60, 0))
          if (exp % 200 < 40) {
            player.tell('§c汚染曝露が進行しています。陸へ上がってください。')
            if (armor < 2) player.attack(player.damageSources().magic(), 1)
          }
        }
      }
    }
    if (!player.isInWater()) player.persistentData.putInt('kurogane_water_exposure', 0)
    // --- 気圧（高高度の薄い空気） ---
    var dim = String(kuroWorld.dimension)
    if (dim.includes('overworld') && y > 180 && !hasMask(player)) {
      player.addEffect(new MobEffectInstance(MobEffects.WEAKNESS, 100, y > 260 ? 1 : 0))
      player.addEffect(new MobEffectInstance(MobEffects.MOVEMENT_SLOWDOWN, 100, 0))
      if (y > 280 && player.age % 200 === 0) player.attack(player.damageSources().magic(), 1)
    }
    // --- 地下ガス（深部・閉所） ---
    if (y < -16 && !kuroWorld.canSeeSky(pos) && !hasMask(player)) {
      var gasChance = y < -48 ? 0.25 : 0.1
      if (Math.random() < gasChance) {
        player.addEffect(new MobEffectInstance(MobEffects.POISON, 80, 0))
        player.addEffect(new MobEffectInstance(MobEffects.CONFUSION, 100, 0))
        player.tell('警告：有毒ガスを検出。換気または防毒装備を推奨します。')
      }
    }
  } catch (e) { console.error('[realism] ' + e) }
})

