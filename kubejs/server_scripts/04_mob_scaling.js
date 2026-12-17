// 黒鉄文明 v0.18 敵性モブ・スケーリング
// 進捗（到達時代）・距離・深度・次元で敵が強くなる。終盤の余裕を潰す。
// 時代判定: プレイヤーの所持品から到達時代を推定し、最高到達時代を保持する。
const Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
const Component = Java.loadClass('net.minecraft.network.chat.Component')
const HOSTILE = ['zombie','skeleton','spider','creeper','enderman','witch','pillager','vindicator','evoker','ravager','husk','stray','drowned','phantom','slime','magma_cube','blaze','ghast','wither_skeleton','piglin','hoglin','guardian','shulker','vex','silverfish','endermite','guard','recruit']
function isHostile(entity) {
  const id = String(entity.type)
  return HOSTILE.some(h => id.includes(h))
}
EntityEvents.spawned(event => {
  const e = event.entity
  try {
    if (!e || !e.isLiving() || e.isPlayer() || !isHostile(e)) return
    if (e.persistentData.getBoolean('kurogane_scaled')) return
    const level = e.level
    const dist = Math.sqrt(e.x * e.x + e.z * e.z)
    const dim = String(level.dimension)
    let factor = 1 + Math.min(dist / 2500, 2.5)              // 遠方ほど強い（最大3.5倍）
    if (e.y < 0) factor += Math.min(-e.y / 64, 1) * 0.8       // 深層ほど強い
    if (dim.includes('nether')) factor += 1.2
    if (dim.includes('the_end')) factor += 2
    if (dim.includes('moon') || dim.includes('mars') || dim.includes('venus') || dim.includes('mercury')) factor += 1.5
    factor += (global.kuroganeEra || 0) * 0.45 // 進捗: 到達時代ごとに+0.45（UHVで約+4）
    // 昼夜: 日光でナノマシン制御が劣化（昼スポーンは弱体化）、夜は本来の活動
    try {
      const t = level.dayTime % 24000
      if (e.persistentData.getBoolean('kurogane_day_spawn')) factor *= 0.45
      else if (t > 13000 && t < 23000 && e.y > 40) factor += 0.6
    } catch (err) {}
    const elite = Math.random() < 0.05 && !e.persistentData.getBoolean('kurogane_day_spawn')
    if (elite) factor *= 3
    const hp = e.getAttribute(Attributes.MAX_HEALTH)
    if (hp) { hp.setBaseValue(hp.getBaseValue() * factor); e.setHealth(e.getMaxHealth()) }
    const dmg = e.getAttribute(Attributes.ATTACK_DAMAGE)
    if (dmg) dmg.setBaseValue(dmg.getBaseValue() * Math.sqrt(factor))
    const spd = e.getAttribute(Attributes.MOVEMENT_SPEED)
    if (spd) spd.setBaseValue(spd.getBaseValue() * Math.min(1.35, 1 + factor * 0.04))
    const armor = e.getAttribute(Attributes.ARMOR)
    if (armor) armor.setBaseValue(armor.getBaseValue() + Math.min(12, factor * 1.5))
    const follow = e.getAttribute(Attributes.FOLLOW_RANGE)
    if (follow) follow.setBaseValue(Math.min(96, follow.getBaseValue() * (1 + factor * 0.15)))
    if (elite) {
      e.setCustomName(Component.literal('§4【変異個体】§r ' + e.getName().getString()))
      e.setGlowingTag(true)
    }
    e.persistentData.putBoolean('kurogane_scaled', true)
  } catch (err) { console.error('[mob_scaling] ' + err) }
})

// --- 進捗（到達時代）の検出 ---
const ERA_ITEMS = [
  [9, ['civilization_core']],
  [8, ['wetware_processor', 'osmium_ingot', 'crystal_processor']],
  [7, ['naquadah', 'luv_fusion_reactor', 'luv_machine_hull']],
  [6, ['tungstensteel', 'iv_machine_hull', 'assembly_line']],
  [5, ['titanium_ingot', 'ev_machine_hull', 'advanced_integrated_circuit']],
  [4, ['stainless_steel_ingot', 'hv_machine_hull', 'cleanroom']],
  [3, ['aluminium_ingot', 'mv_machine_hull', 'polyethylene']],
  [2, ['basic_electronic_circuit', 'lv_machine_hull', 'electric_blast_furnace']],
  [1, ['steel_ingot', 'primitive_blast_furnace', 'coke_oven']],
  [0, ['bronze_ingot']]
]
PlayerEvents.tick(event => {
  const player = event.player
  if (player.age % 100 !== 0) return
  try {
    let era = global.kuroganeEra || 0
    const items = []
    player.inventory.allItems.forEach(stack => items.push(String(stack.id)))
    try { player.armorSlots.forEach(stack => items.push(String(stack.id))) } catch (e) {}
    for (const [level, keys] of ERA_ITEMS) {
      if (level <= era) break
      if (items.some(id => keys.some(k => id.includes(k)))) { era = level; break }
    }
    if (era > (global.kuroganeEra || 0)) {
      global.kuroganeEra = era
      player.tell('プロトコル：脅威評価を更新。現地勢力の警戒レベルが上昇しています。（時代 ' + era + '）')
    }
  } catch (e) { console.error('[mob_scaling era] ' + e) }
})
