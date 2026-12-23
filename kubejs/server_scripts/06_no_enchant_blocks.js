// 黒鉄文明: エンチャント台の完全除去（構造物生成分も含む）
BlockEvents.rightClicked('minecraft:enchanting_table', event => {
  event.cancel()
  event.player.tell('§7[帝国復興プロトコル] 旧式の強化装置は使用不能です。強化はインプラントで行ってください。')
})
BlockEvents.placed('minecraft:enchanting_table', event => { event.cancel() })
PlayerEvents.tick(event => {
  try {
    var p = event.player
    if (p.age % 100 !== 0) return
    var kuroWorld = p.level
    var px = Math.floor(p.x), py = Math.floor(p.y), pz = Math.floor(p.z)
    for (var dx = -16; dx <= 16; dx++)
      for (var dy = -8; dy <= 8; dy++)
        for (var dz = -16; dz <= 16; dz++) {
          var b = kuroWorld.getBlock(px + dx, py + dy, pz + dz)
          if (String(b.id) === 'minecraft:enchanting_table') {
            b.set('minecraft:air')
            p.tell('§7[帝国復興プロトコル] 旧式の強化装置を撤去しました。')
          }
        }
  } catch (e) {}
})
