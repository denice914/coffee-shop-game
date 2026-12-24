// 每一套自製衣服是什麼布料；沒寫的就是棉布。布料的紋路、亮面和縫線在 finish.ts。
import type { OutfitId } from '../outfits.ts';
import type { Fabric } from './finish.ts';
import type { CostumeId } from './people.ts';

const OUTFIT: Partial<Record<OutfitId, Fabric>> = {
  lop: 'plush', dino: 'plush', kitty: 'plush', santa: 'plush', bee: 'plush', penguin: 'plush',
  detective: 'denim', farmer: 'denim', deckhand: 'denim', pirate: 'denim',
  kimono: 'silk', qipao: 'silk', hanbok: 'silk', mermaid: 'silk', princess: 'silk', ballet: 'silk', wizard: 'silk', fairy: 'silk', bat: 'silk',
  knight: 'metal',
  duck: 'rubber', astronaut: 'rubber', puffer: 'rubber', alien: 'rubber', pumpkin: 'rubber', pineapple: 'rubber',
};

const COSTUME: Partial<Record<CostumeId, Fabric>> = {
  diver: 'rubber', gingerbread: 'rubber', alien: 'rubber', treeSpirit: 'rubber', dragonling: 'rubber', snail: 'rubber', balloonist: 'knit',
  cottonCandy: 'plush', moonRabbit: 'silk', samurai: 'metal', roseKnight: 'metal', fox: 'silk', snowman: 'plush', reindeer: 'knit', thunder: 'plush',
  jazz: 'silk', postman: 'denim', grandpa: 'knit', grandma: 'knit', coach: 'rubber',
  tabby: 'plush', persian: 'plush', siamese: 'plush', fold: 'knit', tuxCat: 'plush', calico: 'plush', teddy: 'plush',
  octopus: 'rubber', puffer: 'rubber', shark: 'rubber', clownfish: 'rubber', turtle: 'rubber', jelly: 'silk',
  robot: 'metal', duckToy: 'rubber', matryoshka: 'rubber', windup: 'metal',
  guitar: 'knit', violin: 'silk', harp: 'silk', handpan: 'silk', flute: 'plush', xylophone: 'plush', trader: 'silk',
};

export const fabricOf = (body: OutfitId | null, costume: CostumeId | undefined): Fabric => (costume ? COSTUME[costume] : body && OUTFIT[body]) ?? 'cotton';
