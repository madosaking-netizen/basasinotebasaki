// 黒鉄文明 v0.7 - エンチャント廃止
// 強化はインプラント（Cyberware: Reforged）と素材グレードで代替する。
// 注意: ルートテーブル・村人取引からのエンチャント本除去は
//       データパック側の上書きが別途必要（MEMO_未実装・変更不可.md参照）。

ServerEvents.recipes(function (event) {
  event.remove({ output: 'minecraft:enchanting_table' })
})
