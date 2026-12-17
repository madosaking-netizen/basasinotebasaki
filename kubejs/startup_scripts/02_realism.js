// 黒鉄文明 v0.17 深度硬度（startup）
// --- 深度による石の硬度上昇（採掘速度低下） ---
ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$BreakSpeed', event => {
  try {
    const pos = event.position
    if (!pos || pos.y >= 0) return
    const state = event.entity.level.getBlockState(pos)
    const hardness = state.getDestroySpeed(event.entity.level, pos)
    if (hardness <= 1) return
    const factor = Math.max(0.35, 1 + pos.y / 110) // y=-64 で約0.42倍
    event.setNewSpeed(event.getNewSpeed() * factor)
  } catch (e) {}
})
