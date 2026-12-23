// 文明核最終レシピ + 亀の甲羅レシピ削除
ServerEvents.recipes(function (event) {
  try { event.remove({ output: 'minecraft:turtle_helmet' }) } catch (e) {}
  try {
    event.shaped('kubejs:civilization_core', ['ABC','DEF','GHI'], {
      A: 'mekanism:pellet_antimatter', B: 'gtceu:uv_field_generator', C: 'mekanism:pellet_antimatter',
      D: 'gtceu:wetware_processor', E: 'minecraft:nether_star', F: 'gtceu:wetware_processor',
      G: 'gtceu:osmium_block', H: 'gtceu:uv_emitter', I: 'gtceu:osmium_block'
    })
  } catch (e) { console.error('[core_recipe] ' + e) }
})
