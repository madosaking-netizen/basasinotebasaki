// 黒鉄文明 v0.17 リアリズム: 水圧・気圧・地下ガス・深度硬度・汚染水
const MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
const MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
const BlockPos = Java.loadClass('net.minecraft.core.BlockPos')

function armorScore(player) {
  let score = 0
  try {
    player.armorSlots.forEach(stack => {
      const id = String(stack.id)
      if (id.includes('hazmat') || id.includes('mekasuit') || id.includes('rubber')) score += 2
      else if (id.includes('netherite') || id.includes('steel') || id.includes('titanium')) score += 1
    })
  } catch (e) {}
  return score
}
function hasMask(player) {
  try {
    const head = player.getItemBySlot(Java.loadClass('net.minecraft.world.entity.EquipmentSlot').HEAD)
    const id = String(head.id)
    return id.includes('hazmat') || id.includes('mekasuit') || id.includes('mask') || id.includes('gas')
  } catch (e) { return false }
}

PlayerEvents.tick(event => {
  const player = event.player
  if (player.age % 40 !== 0 || player.creative || player.spectator) return
  try {
    const level = player.level
    const pos = player.blockPosition()
    const y = player.y
    const armor = armorScore(player)
    // --- 水圧 + 汚染水 ---
    if (player.isInWater()) {
      let depth = 0
      for (let i = 1; i <= 40; i++) {
        const st = level.getBlockState(new BlockPos(pos.x, pos.y + i, pos.z))
        if (String(st.block.id).includes('water')) depth++
        else break
      }
      if (depth > 12 && armor < 4) {
        player.hurt(player.damageSources().drown(), Math.min(4, (depth - 12) * 0.15))
        player.tell('警告：水圧が限界に近づいています。深度 ' + depth + 'm')
      }
      // 汚染水曝露（防護が薄い場合）
      if (armor < 2) {
        player.addEffect(new MobEffectInstance(MobEffects.WEAKNESS, 100, 0))
        if (player.age % 200 === 0) player.hurt(player.damageSources().magic(), 1)
      }
    }
    // --- 気圧（高高度の薄い空気） ---
    const dim = String(level.dimension)
    if (dim.includes('overworld') && y > 180 && !hasMask(player)) {
      player.addEffect(new MobEffectInstance(MobEffects.WEAKNESS, 100, y > 260 ? 1 : 0))
      player.addEffect(new MobEffectInstance(MobEffects.MOVEMENT_SLOWDOWN, 100, 0))
      if (y > 280 && player.age % 200 === 0) player.hurt(player.damageSources().magic(), 1)
    }
    // --- 地下ガス（深部・閉所） ---
    if (y < -16 && !level.canSeeSky(pos) && !hasMask(player)) {
      const gasChance = y < -48 ? 0.25 : 0.1
      if (Math.random() < gasChance) {
        player.addEffect(new MobEffectInstance(MobEffects.POISON, 80, 0))
        player.addEffect(new MobEffectInstance(MobEffects.CONFUSION, 100, 0))
        player.tell('警告：有毒ガスを検出。換気または防毒装備を推奨します。')
      }
    }
  } catch (e) { console.error('[realism] ' + e) }
})

