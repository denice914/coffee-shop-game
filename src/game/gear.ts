// 廚房機器的造型：每種機器 3 款可以換，只換外形，做東西的速度和原本一樣。模型在 scene/gear.ts。
import { MACHINE_IDS, type MachineId } from './kitchen.ts';

export interface Gear {
  machine: MachineId;
  name: string;
  icon: string;
  about: string;
  price: number;
}

export const GEAR = {
  train: { machine: 'roaster', name: '火車頭烘豆機', icon: '🚂', about: '豆子在鍋爐裡滾，輪子會跟著轉', price: 900 },
  ferris: { machine: 'roaster', name: '摩天輪烘豆機', icon: '🎡', about: '六個小車廂載著豆子轉圈圈', price: 1100 },
  dragon: { machine: 'roaster', name: '噴火小龍烘豆機', icon: '🐲', about: '小龍抱著烤盤，自己噴火來烘', price: 1200 },
  windmill: { machine: 'grinder', name: '風車磨豆機', icon: '🌾', about: '風車葉片一轉，豆子就磨好了', price: 800 },
  squirrel: { machine: 'grinder', name: '松鼠磨豆機', icon: '🐿️', about: '松鼠抱著大橡果幫你磨豆', price: 900 },
  gramophone: { machine: 'grinder', name: '留聲機磨豆機', icon: '🎺', about: '豆子從大喇叭倒進去，唱盤會轉', price: 1000 },
  whale: { machine: 'kettle', name: '鯨魚煮茶壺', icon: '🐳', about: '水滾了，頭頂會噴出水柱', price: 900 },
  elephant: { machine: 'kettle', name: '大象煮茶壺', icon: '🐘', about: '茶從長長的鼻子倒出來', price: 900 },
  samovar: { machine: 'kettle', name: '銅製老茶炊', icon: '🏺', about: '高高的銅壺，上面還溫著一把小茶壺', price: 1000 },
  cauldron: { machine: 'pot', name: '女巫大釜', icon: '🧙', about: '架在柴火上，咕嘟咕嘟冒泡泡', price: 900 },
  hotspring: { machine: 'pot', name: '溫泉木桶鍋', icon: '♨️', about: '小鴨和珍珠一起泡湯繞圈圈', price: 900 },
  volcano: { machine: 'pot', name: '小火山鍋', icon: '🌋', about: '珍珠在火山口裡翻滾', price: 1000 },
  octopus: { machine: 'mixer', name: '章魚攪拌機', icon: '🐙', about: '章魚師傅抱著攪拌盆不放', price: 900 },
  helicopter: { machine: 'mixer', name: '直升機攪拌機', icon: '🚁', about: '螺旋槳一轉，麵團就打好了', price: 1100 },
  bearChef: { machine: 'mixer', name: '熊師傅攪拌機', icon: '🐻', about: '戴高帽子的小熊抱著盆子攪麵糊', price: 1000 },
  pumpkin: { machine: 'oven', name: '南瓜烤箱', icon: '🎃', about: '烤東西時，南瓜的眼睛和嘴巴會發亮', price: 1200 },
  kiln: { machine: 'oven', name: '圓頂石窯', icon: '🧱', about: '用石頭砌的圓爐子，旁邊堆著木柴', price: 1100 },
  gingerHouse: { machine: 'oven', name: '薑餅屋烤箱', icon: '🏠', about: '糖霜屋頂的小房子，窗戶透出火光', price: 1300 },
  pagoda: { machine: 'steamer', name: '寶塔蒸籠', icon: '🏯', about: '一層一個翹屋簷，塔頂就是蓋子', price: 1000 },
  tortoise: { machine: 'steamer', name: '烏龜蒸籠', icon: '🐢', about: '烏龜背著蒸籠，龜殼就是蓋子', price: 900 },
  bunFace: { machine: 'steamer', name: '大包子蒸籠', icon: '🥟', about: '笑咪咪的大包子坐在蒸籠上', price: 800 },
  pirateShip: { machine: 'fryer', name: '海盜船炸鍋', icon: '🏴‍☠️', about: '船艙裡是熱油，炸籃掛在桅杆上', price: 1200 },
  crocodile: { machine: 'fryer', name: '鱷魚炸鍋', icon: '🐊', about: '鱷魚張大嘴，牙齒中間就是油鍋', price: 1100 },
  bathtub: { machine: 'fryer', name: '貓腳浴缸炸鍋', icon: '🛁', about: '甜甜圈在金黃色的浴缸裡載浮載沉', price: 1000 },
} satisfies Record<string, Gear>;

export type GearId = keyof typeof GEAR;
export const GEAR_IDS = Object.keys(GEAR) as GearId[];

/** 每種機器現在用哪一款；沒寫就是原本的樣子 */
export type Gears = Partial<Record<MachineId, GearId>>;

export const gearsOf = (machine: MachineId): GearId[] => GEAR_IDS.filter((id) => GEAR[id].machine === machine);

/** 存檔裡的內容：只留買過、而且是這種機器的 */
export function checkGears(saved: unknown, owned: readonly GearId[]): Gears {
  const gears: Gears = {};
  const from = (saved ?? {}) as Partial<Record<MachineId, GearId>>;
  for (const machine of MACHINE_IDS) {
    const id = from[machine];
    if (id && owned.includes(id) && GEAR[id].machine === machine) gears[machine] = id;
  }
  return gears;
}
