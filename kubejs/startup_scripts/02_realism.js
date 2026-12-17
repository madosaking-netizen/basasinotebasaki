// 黒鉄文明 v0.17 深度硬度（startup）
// --- 深度による石の硬度上昇（採掘速度低下） ---
ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$BreakSpeed', event => {
  try {
    var pos = event.position
    if (!pos || pos.y >= 0) return
    var state = event.entity.level.getBlockState(pos)
    var hardness = state.getDestroySpeed(event.entity.level, pos)
    if (hardness <= 1) return
    var factor = Math.max(0.35, 1 + pos.y / 110) // y=-64 で約0.42倍
    event.setNewSpeed(event.getNewSpeed() * factor)
  } catch (e) {}
})
