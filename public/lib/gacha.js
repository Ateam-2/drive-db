// ガチャ：飾りの一覧・レア度・抽選
// ・豆は走った1kmごとに1粒（距離やランキングとは別。使っても距離は減らない）
// ・1回 COST 粒。ダブったら「かけら」（ノーマル1・レア2・Sレア5個＝SHARD_BY）。かけら SHARD 個で好きな飾り（URレア以外）と交換
// ・2027-01-02：URレアのダブりは「URかけら」1個。URかけら UR_SHARD 個で好きなURレアと交換。10連ガチャ（確率は1回ずつと同じ）
// ・飾りは4か所（屋根・しっぽ・オーラ・名札）。URレアは特別セットで、つけると屋根・しっぽ・オーラの見た目を上書きする
(function () {
  'use strict';
  const COST = 150, SHARD = 10, SHARD_BY = { N: 1, R: 2, SR: 5 }, UR_SHARD = 3, TEN = 10; // 2027-01-02：かけらをレア度で・URかけら・10連
  const RATE = { N: 60, R: 30, SR: 9, UR: 1 }; // 出る確率（%）
  const KIND = { roof: '屋根の飾り', tail: 'しっぽ', aura: 'オーラ', frame: '名札の枠', ur: 'URレア' };
  const KIND_EN = { roof: 'Roof', tail: 'Trail', aura: 'Aura', frame: 'Name Tag', ur: 'Ultra Rare' };
  const SLOT_WORDS = { roof: ['屋根', 'やね', 'roof'], tail: ['しっぽ', 'シッポ', '尻尾', 'tail', 'trail'], aura: ['オーラ', 'aura'], frame: ['名札', 'なふだ', '枠', 'frame', 'tag'], ur: ['ur', 'URレア', '特別'] };
  // [種類, 番号, レア度, 名前, 英語名, もとになったキャラクター]
  const L = [
    // 屋根の飾り（すべてSレア）
    ['roof', 'ribbon', 'SR', '紅白の大きなリボン', 'Red & White Ribbon', '博麗霊夢'],
    ['roof', 'hat', 'SR', '星とリボンの魔女帽子', 'Starry Witch Hat', '霧雨魔理沙'],
    ['roof', 'bunny', 'SR', 'しなっとうさ耳', 'Floppy Bunny Ears', '鈴仙・優曇華院・イナバ'],
    ['roof', 'cat', 'SR', '猫耳とピアス', 'Cat Ears & Earring', '橙'],
    ['roof', 'ghost', 'SR', 'ふわふわ半霊', 'Fluffy Half-Phantom', '魂魄妖夢'],
    ['roof', 'bat', 'SR', 'ちいさなコウモリの羽', 'Little Bat Wings', 'レミリア・スカーレット'],
    ['roof', 'gem', 'SR', '宝石の羽', 'Jewel Wings', 'フランドール・スカーレット'],
    ['roof', 'ice', 'SR', '氷の羽', 'Ice Wings', 'チルノ'],
    ['roof', 'sakura', 'SR', '桜の花かんむり', 'Sakura Flower Crown', '西行寺幽々子'],
    ['roof', 'maidcap', 'SR', 'フリルのカチューシャ', 'Frilly Headband', '十六夜咲夜'],
    ['roof', 'frog', 'SR', 'カエルとヘビの髪飾り', 'Frog & Snake Hair Clips', '東風谷早苗'],
    ['roof', 'suwa', 'SR', '目玉つきの帽子', 'Hat with Eyes', '洩矢諏訪子'],
    ['roof', 'kasa', 'SR', 'からかさおばけ', 'Umbrella Ghost', '多々良小傘'],
    ['roof', 'flame', 'SR', '不死鳥の炎の羽', 'Phoenix Flame Wings', '藤原妹紅'],
    ['roof', 'peach', 'SR', '桃の髪飾り', 'Peach Hair Clip', '比那名居天子'],
    ['roof', 'horns', 'SR', '鬼の角とリボン', 'Oni Horns & Ribbon', '伊吹萃香'],
    ['roof', 'koishi', 'SR', '閉じた第三の目', 'Closed Third Eye', '古明地こいし'],
    ['roof', 'muff', 'SR', '和のヘッドホン', 'Wa Headphones', '豊聡耳神子'],
    ['roof', 'tokin', 'SR', 'ときんともみじ', 'Tokin & Maple Leaf', '射命丸文'],
    ['roof', 'mystia', 'SR', '小鳥の羽耳', 'Little Bird Wing-Ears', 'ミスティア・ローレライ'],
    ['roof', 'kyuuri', 'SR', 'きゅうりのお守り', 'Cucumber Charm', '河城にとり'],
    ['roof', 'carrot', 'SR', 'にんじんのペンダント', 'Carrot Pendant', '因幡てゐ'],
    ['roof', 'moon', 'SR', '三日月の飾り', 'Crescent Moon Ornament', 'パチュリー・ノーレッジ'],
    ['roof', 'parasol', 'SR', 'リボンの日傘', 'Ribbon Parasol', '八雲紫'],
    ['roof', 'beret', 'SR', '星のベレー帽', 'Star Beret', '紅美鈴'],
    ['roof', 'dog', 'SR', 'たれ犬耳', 'Floppy Dog Ears', '幽谷響子'],
    ['roof', 'hina', 'SR', 'フリルの大きなリボン', 'Big Frilly Ribbon', '鍵山雛'],
    ['roof', 'bamboo', 'SR', '竹とお月さま', 'Bamboo & Moon', '蓬莱山輝夜'],
    ['roof', 'shield', 'SR', 'もみじの盾', 'Maple Leaf Shield', '犬走椛'],
    ['roof', 'sunflower', 'SR', 'ひまわりの髪飾り', 'Sunflower Hair Clip', '風見幽香'],
    ['roof', 'hagoromo', 'SR', 'ひらひら羽衣', 'Flowing Hagoromo', '永江衣玖'],
    ['roof', 'lotus', 'SR', '蓮の花', 'Lotus Flower', '聖白蓮'],
    ['roof', 'mouse', 'SR', 'まるいねずみ耳', 'Round Mouse Ears', 'ナズーリン'],
    ['roof', 'crow', 'SR', '星空のカラスの羽', 'Starry Crow Wings', '霊烏路空'],
    ['roof', 'mask', 'SR', 'きつねのお面', 'Fox Mask', '秦こころ'],
    ['roof', 'satori', 'SR', 'ハートの第三の目', 'Heart Third Eye', '古明地さとり'],
    ['roof', 'pagoda', 'SR', 'きらきら宝塔', 'Sparkling Pagoda', '寅丸星'],
    // しっぽ
    ['tail', 'star', 'N', '星くず', 'Stardust'], ['tail', 'heart', 'N', 'ハート', 'Hearts'], ['tail', 'bubble', 'N', 'しゃぼん玉', 'Bubbles'],
    ['tail', 'note', 'N', '音符', 'Music Notes'], ['tail', 'momiji', 'N', 'もみじ', 'Maple Leaves'], ['tail', 'confetti', 'N', '紙ふぶき', 'Confetti'],
    ['tail', 'twinkle', 'N', 'キラキラ', 'Twinkles'], ['tail', 'sprout', 'N', '若葉', 'Sprouts'], ['tail', 'drop', 'N', 'しずく', 'Water Drops'],
    ['tail', 'tealeaf', 'N', '茶葉', 'Tea Leaves'],
    ['tail', 'petal', 'R', '桜の花びら', 'Sakura Petals'], ['tail', 'ofuda', 'R', 'お札', 'Ofuda Charms'], ['tail', 'danmaku', 'R', '弾幕', 'Danmaku'],
    ['tail', 'steam', 'R', 'コーヒーの湯気', 'Coffee Steam'], ['tail', 'snow', 'R', '雪の結晶', 'Snowflakes'], ['tail', 'flame', 'R', '炎', 'Flames'],
    ['tail', 'wisp', 'R', 'ふわふわ鬼火', 'Fluffy Wisps'], ['tail', 'butterfly', 'R', '蝶々', 'Butterflies'], ['tail', 'shoot', 'R', '流れ星', 'Shooting Stars'],
    ['tail', 'feather', 'R', '鳥の羽', 'Feathers'], ['tail', 'konpeito', 'R', '金平糖', 'Konpeito'], ['tail', 'crescent', 'R', '三日月', 'Crescent Moons'],
    ['tail', 'bolt', 'R', '雷', 'Lightning'], ['tail', 'coin', 'R', '六文銭', 'Six Coins'], ['tail', 'bell', 'R', '鈴', 'Bells'],
    ['tail', 'ribbon', 'R', 'ひらひらリボン', 'Fluttering Ribbons'], ['tail', 'macaron', 'R', 'マカロン', 'Macarons'], ['tail', 'paw', 'R', '猫の足あと', 'Cat Paw Prints'],
    ['tail', 'rainbow', 'SR', '虹', 'Rainbow'], ['tail', 'gem', 'SR', '宝石のかけら', 'Gem Shards'],
    // オーラ
    ['aura', 'red', 'R', '紅魔館の紅', 'Scarlet Mansion Red'], ['aura', 'moon', 'R', '月夜の青白', 'Moonlit Blue'], ['aura', 'sakura', 'R', '桜色', 'Sakura Pink'],
    ['aura', 'green', 'R', '森の緑', 'Forest Green'], ['aura', 'ice', 'R', '氷の水色', 'Ice Blue'], ['aura', 'fire', 'R', '炎の橙', 'Flame Orange'],
    ['aura', 'sunset', 'R', '夕焼け', 'Sunset'], ['aura', 'sea', 'R', '海の青', 'Ocean Blue'], ['aura', 'matcha', 'R', '抹茶', 'Matcha'],
    ['aura', 'latte', 'R', 'カフェラテ', 'Café Latte'], ['aura', 'ajisai', 'R', '紫陽花', 'Hydrangea'], ['aura', 'koyo', 'R', '紅葉', 'Autumn Leaves'],
    ['aura', 'himawari', 'R', 'ひまわり色', 'Sunflower Yellow'],
    ['aura', 'night', 'SR', '夜空の紫', 'Night Sky Purple'], ['aura', 'gold', 'SR', '金色のオーラ', 'Golden Aura'], ['aura', 'rainbow', 'SR', '虹のオーラ', 'Rainbow Aura'],
    ['aura', 'yinyang', 'SR', '陰陽のオーラ', 'Yin-Yang Aura'], ['aura', 'thunder', 'SR', '雷雲', 'Thundercloud'], ['aura', 'cloud', 'SR', '天界の雲', 'Heavenly Clouds'],
    ['aura', 'silver', 'SR', '星屑の銀', 'Silver Stardust'],
    // 名札の枠
    ['frame', 'wood', 'N', '木の札', 'Wooden Tag'], ['frame', 'copper', 'N', '銅の枠', 'Copper Frame'], ['frame', 'silver', 'N', '銀の枠', 'Silver Frame'],
    ['frame', 'lace', 'N', 'レース', 'Lace'], ['frame', 'kouhaku', 'N', '紅白', 'Red & White'], ['frame', 'sakura', 'N', '桜の枠', 'Sakura Frame'],
    ['frame', 'bamboo', 'N', '竹', 'Bamboo'], ['frame', 'ichimatsu', 'N', '市松', 'Checkered'], ['frame', 'polka', 'N', '水玉の枠', 'Polka Dots'],
    ['frame', 'gingham', 'N', 'ギンガムチェック', 'Gingham'], ['frame', 'chalk', 'N', 'カフェの黒板', 'Café Chalkboard'], ['frame', 'momiji', 'N', '紅葉の枠', 'Autumn Leaf Frame'],
    ['frame', 'gold', 'R', '金の枠', 'Gold Frame'], ['frame', 'wagara', 'R', '青海波', 'Wave Pattern'], ['frame', 'starry', 'R', '星空', 'Starry Sky'],
    ['frame', 'asanoha', 'R', '麻の葉', 'Hemp Leaf Pattern'], ['frame', 'yagasuri', 'R', '矢絣', 'Arrow Pattern'], ['frame', 'yinyang', 'R', '陰陽の枠', 'Yin-Yang Frame'],
    ['frame', 'rainbow', 'SR', '虹の枠', 'Rainbow Frame'], ['frame', 'jewel', 'SR', '宝石の枠', 'Jewel Frame'],
    // URレア（特別セット）
    ['ur', 'goldyy', 'UR', '金の陰陽玉', 'Golden Yin-Yang Orbs'], ['ur', 'hakkero', 'UR', 'ミニ八卦炉と虹のビーム', 'Mini Hakkero & Rainbow Beam'],
    ['ur', 'redmoon', 'UR', '紅い月', 'Scarlet Moon'], ['ur', 'sakurafull', 'UR', '満開の桜吹雪', 'Full Bloom Sakura Storm'],
    ['ur', 'danmakuring', 'UR', '七色の弾幕リング', 'Rainbow Danmaku Ring'],
  ];
  // ---- 期間限定（冬）2026-11-29 追加。絵は gacha_winter.js ----
  // 期間中は「引いたレア度の中で3回に1回」が限定の飾りになる（PICKUP）。ふだんの飾りの出やすさはあまり変わらない
  // 期間が終わっても、持っている飾りはずっと使える。新しく出るのと、かけらでの交換は期間中だけ
  const SEASONS = {
    winter: { n: '冬限定', icon: '❄', from: '12-01', to: '02-28' },
    newyear: { n: 'お正月限定', icon: '🎍', from: '12-26', to: '01-15', debut: '2026-12-26' }, // debut：初登場の日。それまでは図鑑・持ち物・サイトに出さない（2026-12-22）
    // 2026-12-21：日本一周を完走した人だけの飾り。ガチャでは出ない・かけらでも交換できない（ゴールしたときに自動でもらえる）
    goal: { n: '日本一周記念', en: 'Finisher only', icon: '🗼', never: true },
  };
  const PICKUP = 1 / 3;
  // [種類, 番号, レア度, 名前, 英語名, もとになったキャラクター, 期間]
  const W = [
    ['roof', 'snowman', 'SR', '氷精だるま', 'Ice Fairy Snowman', 'チルノ', 'winter'],
    ['roof', 'winterhat', 'SR', 'ふわふわ冬帽子', 'Fluffy Winter Hat', 'レティ・ホワイトロック', 'winter'],
    ['roof', 'teacup', 'SR', '紅茶のカップ', 'Hot Black Tea', '十六夜咲夜', 'winter'],
    ['roof', 'onbashira', 'SR', '御柱門松', 'Onbashira Kadomatsu', '八坂神奈子', 'newyear'],
    ['tail', 'snowball', 'N', 'もみじ雪玉', 'Maple Snowballs', '犬走椛', 'winter'],
    ['tail', 'mikan', 'N', '冬眠みかん', 'Hibernation Mikan', '八雲紫', 'winter'],
    ['tail', 'botan', 'N', '桜ぼたん雪', 'Sakura Snowflakes', '西行寺幽々子', 'winter'],
    ['tail', 'usagi', 'N', '雪うさぎ', 'Snow Bunnies', '因幡てゐ', 'winter'],
    ['tail', 'tsurara', 'N', '青いつらら', 'Blue Icicles', 'チルノ', 'winter'],
    ['tail', 'yakiimo', 'N', '焼きいも', 'Roasted Sweet Potatoes', '藤原妹紅', 'winter'],
    ['tail', 'yarn', 'N', '毛糸玉', 'Yarn Balls', 'アリス・マーガトロイド', 'winter'],
    ['tail', 'muffler', 'R', '白黒マフラー', 'Black & White Scarf', '霧雨魔理沙', 'winter'],
    ['tail', 'tsubaki', 'R', '寒椿', 'Winter Camellias', '風見幽香', 'winter'],
    ['tail', 'tako', 'R', '天狗の凧', 'Tengu Kites', '射命丸文', 'newyear'],
    ['aura', 'breath', 'N', '半霊のもや', 'Phantom Mist', '魂魄妖夢', 'winter'],
    ['aura', 'pokapoka', 'N', '小さな太陽', 'Little Sun', '霊烏路空', 'winter'],
    ['aura', 'yukiakari', 'R', '雪明かり', 'Snow Light', '東風谷早苗', 'winter'],
    ['aura', 'ginsekai', 'R', '銀世界', 'Silver Snowscape', 'レティ・ホワイトロック', 'winter'],
    ['aura', 'aurora', 'SR', 'オーロラ', 'Aurora', '永江衣玖', 'winter'],
    ['frame', 'knit', 'N', '紺のニット', 'Navy Knit', '十六夜咲夜', 'winter'],
    ['frame', 'kotatsu', 'N', 'こたつ布団', 'Kotatsu Quilt', '博麗霊夢', 'winter'],
    ['frame', 'hanten', 'N', '河童はんてん', 'Kappa Hanten', '河城にとり', 'winter'],
    ['frame', 'yukilace', 'R', '雪のレース', 'Snow Lace', 'アリス・マーガトロイド', 'winter'],
    ['frame', 'mizuhiki', 'R', '紅白水引', 'Red & White Mizuhiki', '博麗霊夢', 'newyear'],
    ['ur', 'blizzard', 'UR', '白銀のブリザード', 'Silver Blizzard', 'レティ・ホワイトロック', 'winter'],
    // 2026-12-26：お正月限定を120種類追加（屋根・しっぽ・オーラ・名札 各30）。絵は gacha_winter.js の最後
    ['roof', 'kagami', 'SR', '鏡餅', 'Kagami Mochi', '博麗霊夢', 'newyear'],
    ['roof', 'takarabune', 'SR', '宝船', 'Treasure Ship', '寅丸星', 'newyear'],
    ['roof', 'joya', 'SR', '除夜の鐘', 'Year-End Bell', '聖白蓮', 'newyear'],
    ['roof', 'soba', 'SR', '年越しそば', 'Toshikoshi Soba', '西行寺幽々子', 'newyear'],
    ['roof', 'osechi', 'SR', 'おせち重箱', 'Osechi Box', '十六夜咲夜', 'newyear'],
    ['roof', 'kumade', 'SR', '福の熊手', 'Lucky Rake', '天弓千亦', 'newyear'],
    ['roof', 'ema', 'SR', '御柱の絵馬', 'Ema Plaque', '八坂神奈子', 'newyear'],
    ['roof', 'shimekazari', 'SR', 'しめ飾り', 'Shimekazari', '洩矢諏訪子', 'newyear'],
    ['roof', 'shochikubai', 'SR', '松竹梅かざり', 'Pine Bamboo Plum Clip', '鍵山雛', 'newyear'],
    ['roof', 'amazake', 'SR', '甘酒の升', 'Amazake Cup', '伊吹萃香', 'newyear'],
    ['roof', 'daikoku', 'SR', '大黒頭巾', 'Daikoku Hood', 'ナズーリン', 'newyear'],
    ['roof', 'tai', 'SR', '恵比寿の鯛', 'Ebisu Sea Bream', 'わかさぎ姫', 'newyear'],
    ['roof', 'kozuchi', 'SR', '打ち出の小槌', 'Lucky Mallet', '少名針妙丸', 'newyear'],
    ['roof', 'hamaya', 'SR', '破魔矢', 'Hamaya Arrow', '東風谷早苗', 'newyear'],
    ['roof', 'daruma', 'SR', '紅白だるま', 'Daruma', '', 'newyear'],
    ['roof', 'shishi', 'SR', '獅子舞', 'Lion Dance Head', '高麗野あうん', 'newyear'],
    ['roof', 'hagoita', 'SR', '星の羽子板', 'Star Hagoita', '霧雨魔理沙', 'newyear'],
    ['roof', 'hitsuji', 'SR', '羊の耳', 'Sheep Ears', '', 'newyear'],
    ['roof', 'hinode', 'SR', '初日の出の冠', 'Sunrise Crown', '霊烏路空', 'newyear'],
    ['roof', 'tsuru', 'SR', '鶴の髪飾り', 'Crane Clip', '豊聡耳神子', 'newyear'],
    ['roof', 'genjii', 'SR', '玄爺の甲羅', 'Genjii Shell', '玄爺', 'newyear'],
    ['roof', 'omikuji', 'SR', 'おみくじ結び', 'Omikuji Knot', '博麗霊夢', 'newyear'],
    ['roof', 'okame', 'SR', 'おかめひょっとこ', 'Okame Masks', '秦こころ', 'newyear'],
    ['roof', 'fude', 'SR', '書き初めの筆', 'Kakizome Brush', '稗田阿求', 'newyear'],
    ['roof', 'koma', 'SR', 'からくり独楽', 'Clockwork Top', '河城にとり', 'newyear'],
    ['roof', 'fuji', 'SR', '一富士', 'Mt. Fuji Clip', '藤原妹紅', 'newyear'],
    ['roof', 'nasu', 'SR', 'なすび', 'Lucky Eggplant', '秋穣子', 'newyear'],
    ['roof', 'pochi', 'SR', 'ぽち袋', 'Pochi Envelope', '依神女苑', 'newyear'],
    ['roof', 'fukubukuro', 'SR', '空っぽの福袋', 'Empty Lucky Bag', '依神紫苑', 'newyear'],
    ['roof', 'nengajo', 'SR', '年賀状の束', 'New Year Cards', '姫海棠はたて', 'newyear'],
    ['tail', 'mochi', 'N', '紅白の餅', 'Red & White Mochi', '', 'newyear'],
    ['tail', 'koban', 'N', '小判', 'Gold Koban', '', 'newyear'],
    ['tail', 'suzu', 'N', '神社の鈴', 'Shrine Bells', '', 'newyear'],
    ['tail', 'matsuba', 'N', '松葉', 'Pine Needles', '', 'newyear'],
    ['tail', 'ume', 'N', '梅の花', 'Plum Blossoms', '', 'newyear'],
    ['tail', 'sasa', 'N', '竹の葉', 'Bamboo Leaves', '', 'newyear'],
    ['tail', 'youmou', 'N', 'ふわふわ羊毛', 'Fluffy Wool', '', 'newyear'],
    ['tail', 'hagaki', 'N', '年賀はがき', 'New Year Postcards', '', 'newyear'],
    ['tail', 'hane', 'N', '羽根つき', 'Shuttlecocks', '', 'newyear'],
    ['tail', 'otoshidama', 'N', 'お年玉', 'Otoshidama', '', 'newyear'],
    ['tail', 'chibikoma', 'N', 'ちび独楽', 'Tiny Tops', '', 'newyear'],
    ['tail', 'omikuji', 'N', 'おみくじ', 'Omikuji Slips', '', 'newyear'],
    ['tail', 'amazake', 'N', '甘酒の湯気', 'Amazake Steam', '', 'newyear'],
    ['tail', 'chibikado', 'N', 'ちび門松', 'Tiny Kadomatsu', '', 'newyear'],
    ['tail', 'kuromame', 'N', '黒豆', 'Black Beans', '', 'newyear'],
    ['tail', 'tsuru', 'R', '鶴', 'Cranes', '', 'newyear'],
    ['tail', 'kame', 'R', '亀', 'Turtles', '', 'newyear'],
    ['tail', 'hanabi', 'R', '年越し花火', 'New Year Fireworks', '', 'newyear'],
    ['tail', 'kinpaku', 'R', '金箔', 'Gold Leaf', '', 'newyear'],
    ['tail', 'sensu', 'R', '扇', 'Folding Fans', '', 'newyear'],
    ['tail', 'shide', 'R', '紙垂', 'Shide Papers', '', 'newyear'],
    ['tail', 'tai', 'R', '鯛', 'Sea Bream', '', 'newyear'],
    ['tail', 'maneki', 'R', 'まねき猫', 'Lucky Cats', '', 'newyear'],
    ['tail', 'takara', 'R', '小槌の宝', 'Mallet Treasures', '', 'newyear'],
    ['tail', 'kumade', 'R', '熊手の福', 'Rake Charms', '', 'newyear'],
    ['tail', 'fujiyuki', 'R', '富士の雪', 'Fuji Snow', '', 'newyear'],
    ['tail', 'kane', 'R', '除夜の鐘の音', 'Bell Echoes', '', 'newyear'],
    ['tail', 'senryo', 'R', '千両の実', 'Senryo Berries', '', 'newyear'],
    ['tail', 'hatsuhi', 'R', '初日の光', 'First Sunlight', '', 'newyear'],
    ['tail', 'nami', 'R', '宝船の波', 'Treasure Waves', '', 'newyear'],
    ['aura', 'kohaku', 'N', '紅白の光', 'Red & White Glow', '', 'newyear'],
    ['aura', 'kinaka', 'N', '金と赤', 'Gold & Red', '', 'newyear'],
    ['aura', 'matsu', 'N', '松の緑', 'Pine Green', '', 'newyear'],
    ['aura', 'umebeni', 'N', '梅の紅', 'Plum Red', '', 'newyear'],
    ['aura', 'hatsuzora', 'N', '初空の青', 'First Sky Blue', '', 'newyear'],
    ['aura', 'yukigesho', 'N', '雪化粧', 'Snow Dusting', '', 'newyear'],
    ['aura', 'sumi', 'N', '墨の黒', 'Ink Black', '', 'newyear'],
    ['aura', 'shu', 'N', '朱色', 'Vermilion', '', 'newyear'],
    ['aura', 'wakatake', 'N', '若竹', 'Young Bamboo', '', 'newyear'],
    ['aura', 'momoiro', 'N', '餅の桃色', 'Mochi Pink', '', 'newyear'],
    ['aura', 'hinodezora', 'R', '初日の出の空', 'Dawn Sky', '', 'newyear'],
    ['aura', 'yozora', 'R', '年越しの夜空', 'New Year\'s Eve Sky', '', 'newyear'],
    ['aura', 'hamon', 'R', '鐘の音の波紋', 'Bell Ripples', '', 'newyear'],
    ['aura', 'kinbyobu', 'R', '金屏風の光', 'Gold Screen Glow', '', 'newyear'],
    ['aura', 'toro', 'R', '神社の灯籠', 'Shrine Lanterns', '', 'newyear'],
    ['aura', 'zuiun', 'R', '瑞雲', 'Lucky Clouds', '', 'newyear'],
    ['aura', 'kinfubuki', 'R', '金の紙吹雪', 'Gold Confetti', '', 'newyear'],
    ['aura', 'nanairo', 'R', '七色の扇', 'Rainbow Fans', '', 'newyear'],
    ['aura', 'bairin', 'R', '梅林', 'Plum Grove', '', 'newyear'],
    ['aura', 'matsukaze', 'R', '松風', 'Pine Wind', '', 'newyear'],
    ['aura', 'setsugekka', 'R', '雪月花', 'Snow Moon Flower', '', 'newyear'],
    ['aura', 'kagamihikari', 'R', '鏡餅の光', 'Mochi Glow', '', 'newyear'],
    ['aura', 'ohinode', 'SR', '大きな初日の出', 'Great Sunrise', '', 'newyear'],
    ['aura', 'kinnami', 'SR', '宝船の金の波', 'Golden Waves', '', 'newyear'],
    ['aura', 'ryujin', 'SR', '龍神の雲', 'Dragon God Clouds', '', 'newyear'],
    ['aura', 'shichifuku', 'SR', '七福神の光の輪', 'Seven Lucky Gods Ring', '', 'newyear'],
    ['aura', 'fujihinode', 'SR', '富士と初日', 'Fuji Sunrise', '', 'newyear'],
    ['aura', 'iwato', 'SR', '天岩戸の光', 'Ama-no-Iwato Light', '', 'newyear'],
    ['aura', 'ohanabi', 'SR', '年越しの大花火', 'Grand Fireworks', '', 'newyear'],
    ['aura', 'houou', 'SR', '鳳凰', 'Hoo Firebird', '', 'newyear'],
    ['frame', 'shochikubai', 'N', '松竹梅', 'Pine Bamboo Plum', '', 'newyear'],
    ['frame', 'kohakumaku', 'N', '紅白幕', 'Kohaku Curtain', '', 'newyear'],
    ['frame', 'akaichimatsu', 'N', '赤の市松', 'Red Checker', '', 'newyear'],
    ['frame', 'seigaiha', 'N', '紺の青海波', 'Navy Seigaiha', '', 'newyear'],
    ['frame', 'shippo', 'N', '七宝', 'Shippo', '', 'newyear'],
    ['frame', 'kikko', 'N', '亀甲', 'Kikko', '', 'newyear'],
    ['frame', 'tsurumaru', 'N', '鶴丸', 'Crane Crest', '', 'newyear'],
    ['frame', 'umebachi', 'N', '梅鉢', 'Plum Crest', '', 'newyear'],
    ['frame', 'kinbuchi', 'N', '金の縁', 'Gold Rim', '', 'newyear'],
    ['frame', 'hanshi', 'N', '書き初めの半紙', 'Kakizome Paper', '', 'newyear'],
    ['frame', 'pochi', 'N', 'ぽち袋の札', 'Pochi Envelope Tag', '', 'newyear'],
    ['frame', 'hagaki', 'N', 'はがきの札', 'Postcard Tag', '', 'newyear'],
    ['frame', 'washi', 'N', '和紙', 'Washi Paper', '', 'newyear'],
    ['frame', 'chiyogami', 'N', '千代紙', 'Chiyogami', '', 'newyear'],
    ['frame', 'kotobuki', 'N', '寿', 'Kotobuki', '', 'newyear'],
    ['frame', 'kinbyobu', 'R', '金屏風', 'Gold Screen', '', 'newyear'],
    ['frame', 'awaji', 'R', 'あわじ結び', 'Awaji Knot', '', 'newyear'],
    ['frame', 'goshuin', 'R', '御朱印', 'Goshuin Seal', '', 'newyear'],
    ['frame', 'daikichi', 'R', 'おみくじ大吉', 'Great Fortune', '', 'newyear'],
    ['frame', 'hagoita', 'R', '羽子板', 'Hagoita Board', '', 'newyear'],
    ['frame', 'fujisan', 'R', '富士山', 'Mt. Fuji', '', 'newyear'],
    ['frame', 'takarabune', 'R', '宝船の札', 'Treasure Ship Tag', '', 'newyear'],
    ['frame', 'karakusa', 'R', '獅子舞の唐草', 'Lion Dance Karakusa', '', 'newyear'],
    ['frame', 'noshi', 'R', '熨斗', 'Noshi', '', 'newyear'],
    ['frame', 'masu', 'R', '檜の升', 'Hinoki Masu', '', 'newyear'],
    ['frame', 'kagami', 'R', '鏡餅の札', 'Kagami Mochi Tag', '', 'newyear'],
    ['frame', 'shimenawa', 'R', 'しめ縄', 'Shimenawa', '', 'newyear'],
    ['frame', 'shichifuku', 'R', '七福神', 'Seven Lucky Gods', '', 'newyear'],
    ['frame', 'hitsuji', 'R', '未年の年賀状', 'Year of the Sheep', '', 'newyear'],
    ['frame', 'hinode', 'R', '初日の出', 'First Sunrise', '', 'newyear'],
    // 2026-12-26：お正月限定のURレア2種。元日（2027-01-01）から出る（下の DEBUT）。絵は gacha_winter.js の最後
    ['ur', 'takarabune7', 'UR', '七福神の宝船', 'Seven Lucky Gods Ship', '村紗水蜜', 'newyear'],
    ['ur', 'hatsuryu', 'UR', '初日の出と龍神', 'Dragon of the First Sunrise', '', 'newyear'],
    // 2026-12-21：日本一周を完走した人だけ（絵は gacha_winter.js の最後）
    ['roof', 'tower', 'SR', '東京タワー', 'Tokyo Tower', '', 'goal'],
    ['aura', 'goalfete', 'SR', '完走の紙吹雪', 'Finish Confetti', '', 'goal'],
    ['frame', 'hall', 'SR', '殿堂入りの札', 'Hall of Fame Tag', '', 'goal'],
  ];
  const ITEMS = L.concat(W).map(([kind, key, rar, n, en, src, season]) => ({ id: kind + ':' + key, kind, key, rar, n, en, src: src || '', season: season || '' }));
  // 2026-12-26：飾りごとの初登場の日（期間の debut より後に出すもの）。この日までは図鑑・持ち物・サイトに出さず、ガチャでも出ない
  const DEBUT = { 'ur:takarabune7': '2027-01-01', 'ur:hatsuryu': '2027-01-01' };
  ITEMS.forEach((x) => { if (DEBUT[x.id]) x.debut = DEBUT[x.id]; });
  // 2026-12-05：名前を短くした（画面の図鑑で読みやすいように）。前の名前は on / oen に残して、探すときに使う
  const SHORT = {"roof:ribbon": ["紅白リボン", "Shrine Bow"], "roof:hat": ["魔女帽子", "Witch Hat"], "roof:bunny": ["うさ耳", "Bunny Ears"], "roof:cat": ["猫耳", "Cat Ears"], "roof:ghost": ["半霊", "Half Ghost"], "roof:bat": ["コウモリ羽", "Bat Wings"], "roof:sakura": ["桜かんむり", "Sakura Crown"], "roof:maidcap": ["カチューシャ", "Maid Band"], "roof:frog": ["カエル髪飾り", "Frog Clips"], "roof:suwa": ["目玉帽子", "Eyeball Hat"], "roof:kasa": ["からかさ", "Kasa Ghost"], "roof:flame": ["不死鳥の羽", "Phoenix"], "roof:peach": ["桃の髪飾り", "Peach Clip"], "roof:horns": ["鬼の角", "Oni Horns"], "roof:koishi": ["閉じた目", "Closed Eye"], "roof:muff": ["ヘッドホン", "Headphones"], "roof:tokin": ["ときん", "Tokin"], "roof:mystia": ["小鳥の羽耳", "Bird Ears"], "roof:kyuuri": ["きゅうり", "Cucumber"], "roof:carrot": ["にんじん", "Carrot"], "roof:moon": ["月飾り", "Moon Charm"], "roof:parasol": ["日傘", "Parasol"], "roof:dog": ["たれ犬耳", "Dog Ears"], "roof:hina": ["大リボン", "Big Ribbon"], "roof:bamboo": ["竹と月", "Bamboo Moon"], "roof:shield": ["もみじの盾", "Leaf Shield"], "roof:sunflower": ["ひまわり", "Sunflower"], "roof:hagoromo": ["羽衣", "Hagoromo"], "roof:mouse": ["ねずみ耳", "Mouse Ears"], "roof:crow": ["カラス羽", "Crow Wings"], "roof:satori": ["第三の目", "Third Eye"], "roof:pagoda": ["宝塔", "Pagoda"], "roof:snowman": ["氷精だるま", "Snow Fairy"], "roof:winterhat": ["冬帽子", "Winter Hat"], "roof:teacup": ["紅茶", "Black Tea"], "roof:onbashira": ["御柱門松", "Kadomatsu"], "tail:petal": ["桜の花びら", "Petals"], "tail:steam": ["コーヒー湯気", "Coffee Steam"], "tail:shoot": ["流れ星", "Meteors"], "tail:crescent": ["三日月", "Moons"], "tail:ribbon": ["リボン", "Ribbons"], "tail:paw": ["猫の足あと", "Paw Prints"], "tail:snowball": ["もみじ雪玉", "Snowballs"], "tail:mikan": ["冬眠みかん", "Mikan"], "tail:botan": ["桜ぼたん雪", "Sakura Snow"], "tail:yakiimo": ["焼きいも", "Yakiimo"], "tail:muffler": ["白黒マフラー", "Scarf"], "tail:tsubaki": ["寒椿", "Camellias"], "aura:red": ["紅魔館の紅", "Scarlet"], "aura:koyo": ["紅葉", "Autumn"], "aura:himawari": ["ひまわり色", "Sunny Yellow"], "aura:night": ["夜空の紫", "Night Purple"], "aura:yinyang": ["陰陽", "Yin-Yang"], "aura:cloud": ["天界の雲", "Heaven Cloud"], "aura:silver": ["星屑の銀", "Silver Dust"], "aura:ginsekai": ["銀世界", "Snowscape"], "frame:gingham": ["ギンガム", "Gingham"], "frame:chalk": ["カフェの黒板", "Chalkboard"], "frame:momiji": ["紅葉の枠", "Maple Tag"], "frame:asanoha": ["麻の葉", "Asanoha"], "frame:yagasuri": ["矢絣", "Yagasuri"], "frame:yinyang": ["陰陽の枠", "Yin-Yang Tag"], "frame:rainbow": ["虹の枠", "Rainbow Tag"], "frame:kotatsu": ["こたつ布団", "Kotatsu"], "frame:mizuhiki": ["紅白水引", "Mizuhiki"], "ur:goldyy": ["金の陰陽玉", "Gold Yin-Yang"], "ur:hakkero": ["八卦炉ビーム", "Hakkero Beam"], "ur:sakurafull": ["桜吹雪", "Sakura Storm"], "ur:danmakuring": ["弾幕リング", "Danmaku Ring"], "ur:blizzard": ["ブリザード", "Blizzard"]};
  for (const x of ITEMS) { const t = SHORT[x.id]; if (t) { x.on = x.n; x.oen = x.en; x.n = t[0]; x.en = t[1]; } }
  const BY_ID = new Map(ITEMS.map((x) => [x.id, x]));
  const BY_RAR = { N: [], R: [], SR: [], UR: [] }; ITEMS.forEach((x) => { if (!x.season) BY_RAR[x.rar].push(x); }); // ふだんの飾り
  // 日本時間の「月-日」で期間を判定（年をまたぐ期間にも対応）
  const mdNow = (t = Date.now()) => { const d = new Date(t + 9 * 3600e3); return String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
  const inSeason = (key, t) => { const S = SEASONS[key]; if (!S || S.never) return false; const m = mdNow(t); return S.from <= S.to ? m >= S.from && m <= S.to : m >= S.from || m <= S.to; };
  const available = (x, t) => (!x.season || inSeason(x.season, t)) && shown(x, t); // 今ガチャで出る・交換できるか（2026-12-26：初登場前は出さない）
  // 2026-12-22：図鑑・持ち物の数・データベースサイトに出すか。期間に debut（初登場の日 YYYY-MM-DD）があれば、その日まではかくす（持っている人には出す）
  const ymdNow = (t = Date.now()) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
  const shown = (x, t) => { const S = x && x.season ? SEASONS[x.season] : null; return (!S || !S.debut || ymdNow(t) >= S.debut) && (!x || !x.debut || ymdNow(t) >= x.debut); };
  const seasonOf = (x) => (x && x.season ? SEASONS[x.season] : null);
  const activeSeasons = (t) => Object.keys(SEASONS).filter((k) => inSeason(k, t));
  // 1回引く（rand は 0〜1 の乱数）
  function draw(rand = Math.random) {
    let p = rand() * 100, rar = 'N';
    for (const k of ['UR', 'SR', 'R', 'N']) { if (p < RATE[k]) { rar = k; break; } p -= RATE[k]; }
    const lim = ITEMS.filter((x) => x.season && x.rar === rar && available(x));
    const list = lim.length && rand() < PICKUP ? lim : BY_RAR[rar];
    return list[Math.floor(rand() * list.length) % list.length];
  }
  // 名前で探す（完全一致 → 前方一致 → 部分一致。英語名も可）。list を渡すとその中から
  const nk = (s) => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s・＆&'’「」『』（）()!！]/g, '');
  function findByName(q, list = ITEMS) {
    const k = nk(q); if (!k) return null;
    const names = (x) => [nk(x.n), nk(x.en), nk(x.on), nk(x.oen)]; // 2026-12-05：前の長い名前でも見つかる
    return list.find((x) => names(x).includes(k)) || list.find((x) => names(x).some((n) => n.startsWith(k))) || list.find((x) => names(x).some((n) => n.includes(k))) || null;
  }
  function slotOf(word) { const k = nk(word); for (const [s, ws] of Object.entries(SLOT_WORDS)) if (ws.some((w) => nk(w) === k)) return s; return null; }
  const GOAL_ITEMS = ITEMS.filter((x) => x.season === 'goal');
  // 2026-12-22：データベースサイト（このファイルの写しを lib/gacha.js として使う）では、初登場前の飾りを一覧から外す。
  // 配信の画面（localhost）とノートPCの書き出し（location なし）では全部のまま。BY_ID は全部入りなので、持っている飾りの名前は引ける
  const ON_SITE = typeof location !== 'undefined' && !!location.hostname && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const LIST = ON_SITE ? ITEMS.filter((x) => shown(x)) : ITEMS;
  window.GACHA = { shown, GOAL_ITEMS, COST, SHARD, SHARD_BY, UR_SHARD, TEN, RATE, KIND, KIND_EN, ITEMS: LIST, ALL_ITEMS: ITEMS, BY_ID, BY_RAR, TOTAL: LIST.length, draw, findByName, slotOf, SEASONS, PICKUP, inSeason, available, seasonOf, activeSeasons };
})();
