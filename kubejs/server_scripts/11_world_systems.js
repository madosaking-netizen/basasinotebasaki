// 黒鉄文明 世界観システム一括: クローン再生/季節異常/ネザー毒性/放射線/銃騒音/インプラント維持/文明核起動
var W_MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
var W_MobEffects = Java.loadClass('net.minecraft.world.effect.MobEffects')
function wMask(p){ try{ var h=p.getItemBySlot(Java.loadClass('net.minecraft.world.entity.EquipmentSlot').HEAD); var id=String(h.id); return id.includes('hazmat')||id.includes('mekasuit')||id.includes('mask')||id.includes('gas') }catch(e){ return false } }
function wArmor(p){ var s=0; try{ p.armorSlots.forEach(function(st){ var id=String(st.id); if(id.includes('hazmat')||id.includes('mekasuit')||id.includes('rubber'))s+=2; else if(id.includes('netherite')||id.includes('steel')||id.includes('titanium'))s+=1 }) }catch(e){} return s }

// 牛乳: 全効果消去を無効化（医薬品で治す設計）
ItemEvents.rightClicked(event => { try{ if(String(event.item.id)==='minecraft:milk_bucket'){ event.cancel(); event.player.tell('§e牛乳では汚染も毒も治らない。医薬品を用意してください、少佐。') } }catch(e){} })
// 銃の騒音: 発砲で周囲の敵対モブが寄る
ItemEvents.rightClicked(event => { try{
  var id=String(event.item.id); if(!id.includes('tacz')) return
  var p=event.player; var w=p.level
  var ents=w.getEntitiesWithin(p.boundingBox.inflate(48))
  ents.forEach(function(en){ try{ var t=String(en.type); if((t.includes('zombie')||t.includes('skeleton')||t.includes('pillager')||t.includes('spider')) && en.setTarget) en.setTarget(p) }catch(e){} })
}catch(e){} })
// 文明核起動開始
ItemEvents.rightClicked(event => { try{
  if(String(event.item.id)!=='kubejs:civilization_core') return
  var p=event.player
  if(p.persistentData.getBoolean('kurogane_core_done')){ p.tell('§b文明核は既に起動しています。帝国は復興しました。'); return }
  if(p.persistentData.getLong('kurogane_core_end')>0){ p.tell('§e文明核起動シーケンス進行中です。防衛を継続してください。'); return }
  p.persistentData.putLong('kurogane_core_end', p.level.dayTime + 12000)
  p.persistentData.putInt('kurogane_core_wave', 0)
  p.tell('§c[帝国復興プロトコル] 文明核起動シーケンス開始。完了まで約10分。解放同盟の末裔勢力が阻止に来ます。防衛してください、少佐。')
}catch(e){ console.error('[core] '+e) } })

PlayerEvents.tick(event => {
  var p=event.player
  if(p.age%40!==0) return
  try{
    var w=p.level; var dim=String(w.dimension); var y=p.y
    var coreDone=p.persistentData.getBoolean('kurogane_core_done')
    // クローン再生: 死亡検出→復活時弱体+XP喪失
    if(p.health<=0 && !p.persistentData.getBoolean('kurogane_dead')) p.persistentData.putBoolean('kurogane_dead', true)
    if(p.health>0 && p.persistentData.getBoolean('kurogane_dead')){
      p.persistentData.putBoolean('kurogane_dead', false)
      var podCharge = p.persistentData.getInt('kurogane_pod_charge')
      if (podCharge > 0) {
        p.persistentData.putInt('kurogane_pod_charge', podCharge - 1)
        p.tell('§b[帝国復興プロトコル] クローン再生完了。栄養液を消費しました（残り ' + (podCharge - 1) + '/3）。適合データの一部が失われました。')
        p.addEffect(new W_MobEffectInstance(W_MobEffects.WEAKNESS, 1200, 0))
        p.addEffect(new W_MobEffectInstance(W_MobEffects.HUNGER, 600, 0))
        try{ p.setExperienceLevel(Math.max(0, Math.floor(p.experienceLevel*0.7))) }catch(e){}
      } else {
        p.tell('§c[帝国復興プロトコル] 栄養液不足のまま再生しました。適合データの損失が拡大しています。ポッドへ栄養液を補充してください。')
        p.addEffect(new W_MobEffectInstance(W_MobEffects.WEAKNESS, 3600, 1))
        p.addEffect(new W_MobEffectInstance(W_MobEffects.HUNGER, 1800, 1))
        p.addEffect(new W_MobEffectInstance(W_MobEffects.MOVEMENT_SLOWDOWN, 1800, 0))
        try{ p.setExperienceLevel(Math.max(0, Math.floor(p.experienceLevel*0.5))) }catch(e){}
      }
    }
    if(p.creative||p.spectator) return
    // 亀の甲羅の水中呼吸を無効化
    try{ var head=p.getItemBySlot(Java.loadClass('net.minecraft.world.entity.EquipmentSlot').HEAD); if(String(head.id).includes('turtle_helmet')) p.removeEffect(W_MobEffects.WATER_BREATHING) }catch(e){}
    // ネザー毒性曝露
    if(dim.includes('the_nether') && !coreDone){
      var ne=(p.persistentData.getInt('kurogane_nether_exp')||0)+40; p.persistentData.putInt('kurogane_nether_exp', ne)
      if(ne<=40) p.tell('§e警告：次元廃棄層の有毒ガスを検出。長時間滞在は危険です。')
      if(ne>600 && !wMask(p) && wArmor(p)<4){ p.addEffect(new W_MobEffectInstance(W_MobEffects.POISON,60,0)); if(ne%400<40){ p.tell('§c毒性曝露が進行しています。防毒装備か退避を。'); p.attack(p.damageSources().magic(),1) } }
    } else p.persistentData.putInt('kurogane_nether_exp',0)
    // 放射線: 深部(y<-48)曝露
    if(dim.includes('overworld') && y<-48 && !coreDone){
      var re=(p.persistentData.getInt('kurogane_rad_exp')||0)+40; p.persistentData.putInt('kurogane_rad_exp', re)
      if(re<=40) p.tell('§e警告：放射線反応を検出。黒鉄戦争の残留汚染の可能性があります。')
      if(re>1200 && wArmor(p)<4 && re%400<40){ p.tell('§c放射線曝露が進行しています。'); p.attack(p.damageSources().magic(),1) }
    } else p.persistentData.putInt('kurogane_rad_exp',0)
    // 季節ジャンプ異常: 約5日ごとに抽選、前日予告→異常気象デバフ1日
    if(dim.includes('overworld') && !coreDone && p.age%1200===0){
      var now=w.dayTime; var anomaly=p.persistentData.getLong('kurogane_anomaly_at')
      if(anomaly===0 && Math.random()<0.2){ p.persistentData.putLong('kurogane_anomaly_at', now+24000); p.tell('§e[帝国復興プロトコル] 警告：気候制御異常を検知。約1日後に季節ジャンプ（急激な寒冷化/熱波）が予想されます。作物と防寒の準備を。') }
      else if(anomaly>0 && now>=anomaly){ p.persistentData.putLong('kurogane_anomaly_at',0); p.persistentData.putLong('kurogane_anomaly_until', now+24000);
        var jumpSeasons = ['early_winter','mid_winter','mid_summer','late_autumn','early_spring']
        var jumpTo = jumpSeasons[Math.floor(Math.random() * jumpSeasons.length)]
        try { p.server.runCommandSilent('season set ' + jumpTo) } catch (e9) {}
        p.tell('§c[帝国復興プロトコル] 季節ジャンプ発生（' + jumpTo + '）。異常気象が約1日続きます。') }
      if(p.persistentData.getLong('kurogane_anomaly_until')>now){ p.addEffect(new W_MobEffectInstance(W_MobEffects.MOVEMENT_SLOWDOWN,100,0)); p.addEffect(new W_MobEffectInstance(W_MobEffects.WEAKNESS,100,0)) }
    }
    // インプラント維持コスト: cyberware所持数で空腹消耗
    if(p.age%1200===0){ var cnt=0; try{ p.inventory.allItems.forEach(function(st){ if(String(st.id).includes('cyberware')) cnt++ }) }catch(e){}
      if(cnt>=3){ p.addEffect(new W_MobEffectInstance(W_MobEffects.HUNGER,200,0)); if(cnt>=6) p.tell('§eインプラント維持のため栄養消費が増加しています。') } }
    // 文明核起動: 波状襲撃と完了
    var coreEnd=p.persistentData.getLong('kurogane_core_end')
    if(coreEnd>0){
      var remain=coreEnd-w.dayTime; var wave=p.persistentData.getInt('kurogane_core_wave')
      var expected=3-Math.floor(remain/4000)
      if(expected>wave && remain>0){ p.persistentData.putInt('kurogane_core_wave',expected)
        for(var i=0;i<4+expected*2;i++){ var ang=Math.random()*Math.PI*2; var mx=Math.floor(p.x+Math.cos(ang)*30); var mz=Math.floor(p.z+Math.sin(ang)*30); var my=w.getHeight('motion_blocking',mx,mz); var mob=w.createEntity(i%3===2?'minecraft:vindicator':'minecraft:pillager'); mob.setPosition(mx+0.5,my,mz+0.5); mob.spawn() }
        p.tell('§c[帝国復興プロトコル] 阻止部隊接近（第'+expected+'波）。文明核を守ってください。') }
      if(remain<=0){ p.persistentData.putLong('kurogane_core_end',0); p.persistentData.putBoolean('kurogane_core_done',true)
        p.tell('§b[帝国復興プロトコル] 文明核起動完了。気候制御復旧。汚染水・異常気象は解消されます。')
        p.tell('§b少佐、帝国復興は成りました。この世界は再び黒鉄帝国のものです。簒奪は完了しました。') }
    }
  }catch(e){ console.error('[world_systems] '+e) }
})
