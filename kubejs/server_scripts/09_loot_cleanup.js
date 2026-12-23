// 黒鉄文明 戦利品・取引整理: エンチャント品は入手経路によらず無効化
// インベントリ走査でエンチャントを剥離し、エンチャント本は通常の本に変換。
// MV未到達で落ちている銃アイテムは壊れた銃部品に変換する（時代飛ばし防止＋素材回収）。
PlayerEvents.tick(event => {
  var p = event.player
  if (p.age % 100 !== 0) return
  try {
    p.inventory.allItems.forEach(stack => {
      try {
        if (String(stack.id) === 'minecraft:enchanted_book') {
          stack.setCount(0)
          p.give('minecraft:book')
          p.tell('§7[帝国復興プロトコル] 旧式の強化媒体を通常の記録媒体に変換しました。')
        } else if (stack.nbt && stack.nbt.contains('Enchantments')) {
          stack.nbt.remove('Enchantments')
          stack.nbt.remove('StoredEnchantments')
        }
      } catch (e) {}
    })
  } catch (e) { console.error('[loot_cleanup] ' + e) }
})
EntityEvents.spawned(event => {
  try {
    var e = event.entity
    if (String(e.type) === 'minecraft:item' && e.item && String(e.item.id).includes('tacz:modern_kinetic_gun')) {
      if ((global.kuroganeEra || 0) < 3) {
        var converted = false
        try { e.setItem(Item.of('kubejs:broken_gun_parts', 1 + Math.floor(Math.random() * 2))); converted = true } catch (e2) {}
        if (!converted) {
          try {
            var drop = e.level.createEntity('minecraft:item')
            drop.setPosition(e.x, e.y, e.z)
            drop.item = Item.of('kubejs:broken_gun_parts', 1)
            drop.spawn()
          } catch (e3) {}
          e.kill()
        }
      }
    }
  } catch (err) {}
})
