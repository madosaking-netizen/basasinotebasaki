// 黒鉄文明 v0.2 地獄版 - ゲーティング
// 原則: スキップ道具は「その時代のGregTech素材」を要求する。
// 注意: アイテムIDは実機（JEI / /kubejs dump）で最終確認すること。
//       存在しないIDへの remove は警告のみで、起動は止まらない想定。

ServerEvents.recipes(function (event) {

  function gate(output, pattern, key) {
    event.remove({ output: output })
    event.shaped(output, pattern, key)
  }

  // ---- Create: メカニカルクラフターはMV ----
  gate('create:mechanical_crafter',
    ['SCS', 'CHC', 'SCS'],
    {
      S: 'gtceu:aluminium_plate',
      C: 'gtceu:good_electronic_circuit',
      H: 'gtceu:mv_machine_hull'
    })

  // ---- AE2: コントローラー（倉庫）はHV、自動クラフトはEV ----
  gate('ae2:controller',
    ['STS', 'CHC', 'STS'],
    {
      S: 'gtceu:stainless_steel_plate',
      T: 'gtceu:advanced_integrated_circuit',
      C: 'ae2:fluix_crystal',
      H: 'gtceu:hv_machine_hull'
    })

  gate('ae2:pattern_provider',
    ['SCS', 'CHC', 'SCS'],
    {
      S: 'gtceu:titanium_plate',
      C: 'gtceu:advanced_integrated_circuit',
      H: 'gtceu:ev_machine_hull'
    })

  // ---- Thermal: 機械フレームはHV ----
  gate('thermal:machine_frame',
    ['ASA', 'CHC', 'ASA'],
    {
      A: 'gtceu:stainless_steel_plate',
      S: 'gtceu:aluminium_plate',
      C: 'gtceu:advanced_integrated_circuit',
      H: 'gtceu:hv_machine_hull'
    })

  // ---- Ad Astra: ロケットは各時代の合金＋回路 ----
  gate('ad_astra:tier_1_rocket',
    [' S ', 'CHC', 'S S'],
    {
      S: 'gtceu:stainless_steel_plate',
      C: 'gtceu:advanced_integrated_circuit',
      H: 'gtceu:hv_machine_hull'
    })

  gate('ad_astra:tier_2_rocket',
    [' T ', 'CHC', 'T T'],
    {
      T: 'gtceu:titanium_plate',
      C: 'gtceu:advanced_integrated_circuit',
      H: 'gtceu:ev_machine_hull'
    })

  // ---- Mekanism: Digital Miner / Atomic Disassembler はLuV ----
  gate('mekanism:digital_miner',
    ['TCT', 'CHC', 'TCT'],
    {
      T: 'gtceu:rhodium_plated_palladium_plate',
      C: 'mekanism:ultimate_control_circuit',
      H: 'gtceu:luv_machine_hull'
    })

  gate('mekanism:atomic_disassembler',
    [' T ', 'CHC', ' T '],
    {
      T: 'gtceu:rhodium_plated_palladium_plate',
      C: 'mekanism:ultimate_control_circuit',
      H: 'gtceu:luv_machine_hull'
    })

  // ---- Industrial Foregoing: レーザードリルはLuV、モブ複製はZPM ----
  gate('industrialforegoing:laser_drill',
    ['TCT', 'CHC', 'TCT'],
    {
      T: 'gtceu:rhodium_plated_palladium_plate',
      C: 'gtceu:advanced_integrated_circuit',
      H: 'gtceu:luv_machine_hull'
    })

  gate('industrialforegoing:mob_duplicator',
    ['TCT', 'CHC', 'TCT'],
    {
      T: 'gtceu:iridium_plate',
      C: 'minecraft:nether_star',
      H: 'gtceu:zpm_machine_hull'
    })

  // ---- Waystones: HV（輸送の攻略を序盤で消さない）----
  gate('waystones:waystone',
    ['SCS', 'CHC', 'SCS'],
    {
      S: 'gtceu:stainless_steel_plate',
      C: 'gtceu:advanced_integrated_circuit',
      H: 'gtceu:hv_machine_hull'
    })

  // ---- 完全封印（攻略を消す道具）----
  // Flux Networks: 無線送電は送電網設計を消すため封印
  event.remove({ output: 'fluxnetworks:flux_controller' })
  event.remove({ output: 'fluxnetworks:flux_plug' })
  event.remove({ output: 'fluxnetworks:flux_point' })

  // Mekanism テレポーター: 移動の攻略を消すため封印（AE2量子リンクで代替）
  event.remove({ output: 'mekanism:teleporter' })
})
