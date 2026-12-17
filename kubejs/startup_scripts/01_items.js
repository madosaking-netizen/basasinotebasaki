// 黒鉄文明 v0.1 - 最終目標アイテム
// レシピはUV時代の素材が確定してから v0.2 で追加する（Extended Crafting想定）。

StartupEvents.registry('item', function (event) {
  event.create('civilization_core')
    .displayName('文明核 -Civilization Core-')
    .maxStackSize(1)
    .rarity('epic')
    .tooltip('全ての時代を積み上げた証。これを作ったらクリア。')
})
