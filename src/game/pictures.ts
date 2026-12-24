// 餐點和材料的圖示：不用手機內建的表情符號，改用遊戲自己的模型拍的小圖。
// 每張圖有一個專用的字元，可以直接寫在句子裡；顯示時由 icons.ts 換成圖。

/** 順序就是圖集裡的格子，也會寫進日記存檔：只能往後面加，不能改順序 */
export const PICTURES = [
  'americano', 'matcha', 'fruitTea', 'latte', 'bubbleTea', 'lemonade', 'cappuccino', 'berryShake', 'mocha', 'macchiato',
  'cookie', 'pudding', 'cake', 'donut', 'croissant', 'cupcake', 'iceCream', 'pie', 'waffle', 'pancake',
  'tiramisu', 'macaron', 'fruitTart', 'scone', 'dorayaki', 'canele', 'starMousse', 'puffTower',
  'raw-beans', 'raw-milk', 'raw-matcha', 'raw-tapioca', 'raw-caramel', 'raw-flour', 'raw-sugar', 'raw-cream',
  'roasted', 'ground', 'pearls', 'dough', 'batter', 'sponge',
] as const;
export type PictureId = (typeof PICTURES)[number];

export const FIRST_PICTURE = 0xe000;
export const pictureOf = (id: PictureId): string => String.fromCodePoint(FIRST_PICTURE + PICTURES.indexOf(id));
