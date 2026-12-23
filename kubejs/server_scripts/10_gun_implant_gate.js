// 黒鉄文明 銃・インプラントの時代ゲート（レシピ素材）
// 銃本体の製造はTaCZワークベンチ側のため、ここでは弾薬・火薬・手術設備を時代素材化する。
ServerEvents.recipes(function (event) {
  function gate(output, pattern, key) {
    event.remove({ output: output })
    event.shaped(output, pattern, key)
  }
  // 手術室はMV（鋼・アルミ・回路）
  gate('cyber_ware_port:surgery_chamber',
    ['SCS', 'CHC', 'SCS'],
    { S: 'gtceu:aluminium_plate', C: 'gtceu:good_electronic_circuit', H: 'gtceu:mv_machine_hull' })
  // 義眼はMV、暗視はHV素材
  gate('cyber_ware_port:cybereyes',
    ['SCS', 'C C', 'SCS'],
    { S: 'gtceu:aluminium_plate', C: 'gtceu:good_electronic_circuit' })
  gate('cyber_ware_port:cybereye_upgrades_night_vision',
    ['SCS', 'CHC', 'SCS'],
    { S: 'gtceu:stainless_steel_plate', C: 'gtceu:advanced_integrated_circuit', H: 'gtceu:hv_machine_hull' })
  // 酸素肺はHV
  gate('cyber_ware_port:lungs_upgrades_oxygen',
    ['SCS', 'CHC', 'SCS'],
    { S: 'gtceu:stainless_steel_plate', C: 'gtceu:advanced_integrated_circuit', H: 'gtceu:hv_machine_hull' })
  // 義肢はEV、脳プロセッサはIV、人工心臓はLuV
  gate('cyber_ware_port:cyberlimbs_cyberarm_left',
    ['TCT', 'CHC', 'T T'],
    { T: 'gtceu:titanium_plate', C: 'gtceu:advanced_integrated_circuit', H: 'gtceu:ev_machine_hull' })
  gate('cyber_ware_port:brain_upgrades_matrix',
    ['WCW', 'CHC', 'WCW'],
    { W: 'gtceu:tungstensteel_plate', C: 'gtceu:advanced_integrated_circuit', H: 'gtceu:iv_machine_hull' })
  gate('cyber_ware_port:cyberheart',
    ['NCN', 'CHC', 'NCN'],
    { N: 'gtceu:naquadah_plate', C: 'gtceu:advanced_integrated_circuit', H: 'gtceu:luv_machine_hull' })
  // 弾薬ボックスはMV素材（真鍮・鉛・鋼）。単純な火薬レシピでの量産を防ぐ
  event.remove({ output: 'tacz:ammo_box' })
  event.shaped('tacz:ammo_box',
    ['B B', 'LPL', 'SSS'],
    { B: 'gtceu:brass_plate', L: 'gtceu:lead_plate', P: 'minecraft:gunpowder', S: 'gtceu:steel_plate' })
})
