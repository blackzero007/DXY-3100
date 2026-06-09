import type { Fortune, FortuneLevel } from '../../shared/types';

export interface Interpretation {
  career: string;
  love: string;
  wealth: string;
  health: string;
}

const careerTemplates: Record<FortuneLevel, string[]> = {
  '上上签': [
    '仕途亨通，青云有路。贵人相助，事业如日中天。凡事顺势而为，必有所成。',
    '功业蒸蒸而上，名利双收之机。运筹帷幄之中，决胜千里之外。',
    '事业兴旺，财源广进。得天时地利人和之便，大展宏图指日可待。',
  ],
  '上签': [
    '事业顺遂，渐入佳境。稳中求进，终有所获。勤勉持之，前程似锦。',
    '仕途平稳，有贵人提携。脚踏实地，步步为营，终能成就一番事业。',
    '事业蒸蒸日上，虽有小波折，然终能化险为夷。守正待时，必有佳音。',
  ],
  '中签': [
    '事业平平，需勤勉努力。勿急勿躁，循序渐进。厚积薄发，终有所成。',
    '仕途平稳，无功无过。守本分，安其职，日久自见成效。',
    '事业波澜不惊，宜守不宜进。韬光养晦，以待天时。',
  ],
  '下签': [
    '事业多舛，诸事不顺。宜静不宜动，守旧待时。忍一时风平浪静，退一步海阔天空。',
    '仕途坎坷，小人作祟。凡事谨慎，三思而行。韬光养晦，以待来日。',
    '事业低迷，谋事难成。宜退守本业，不宜妄动。静待时机，方有转机。',
  ],
};

const loveTemplates: Record<FortuneLevel, string[]> = {
  '上上签': [
    '姻缘天定，佳偶天成。有情人终成眷属，琴瑟和鸣，白头偕老。',
    '桃花运盛，红鸾星动。良缘在即，两情相悦，幸福美满。',
    '感情顺遂，情深意重。相知相惜，共谱佳话，良缘永结。',
  ],
  '上签': [
    '感情和美，两相情愿。虽有小摩擦，然情比金坚。珍惜眼前人，幸福常伴。',
    '姻缘渐入佳境，有心人终能相聚。以诚相待，必能收获真心。',
    '桃花运佳，异性缘好。把握机会，主动出击，必能如愿以偿。',
  ],
  '中签': [
    '感情平淡，细水长流。平平淡淡才是真，相濡以沫，方得始终。',
    '姻缘平平，需耐心经营。勿强求，顺其自然，缘分自会到来。',
    '感情波澜不惊，宜守不宜攻。修身养性，花香蝶自来。',
  ],
  '下签': [
    '感情多舛，情缘难续。强求无益，不如放手。缘聚缘散，皆是天意。',
    '桃花运薄，知音难觅。宁缺毋滥，静待良缘。莫为寂寞误终身。',
    '情路坎坷，多有波折。宜静心反省，勿冲动行事。缘分自有天定。',
  ],
};

const wealthTemplates: Record<FortuneLevel, string[]> = {
  '上上签': [
    '财运亨通，财源广进。正财偏财皆旺，金银满仓，富贵可期。',
    '财星高照，日进斗金。投资得利，生意兴隆，富贵荣华享之不尽。',
    '财运旺盛，诸事皆利。求财有道，取之有方，财富自然而来。',
  ],
  '上签': [
    '财运渐佳，收入稳定。虽无横财，然正财可期。量入为出，积少成多。',
    '财星渐明，求财有望。脚踏实地，勤勉致富，终能有所积蓄。',
    '财运平稳，略有盈余。宜稳健投资，不宜冒险。细水长流，方为上策。',
  ],
  '中签': [
    '财运平平，收支相抵。宜节俭，勿奢侈。量入为出，方能无忧。',
    '财星暗淡，求财不易。宜守财，不宜投资。知足常乐，便是富贵。',
    '财运一般，难有大的进项。安分守己，勿贪横财，平安即是福。',
  ],
  '下签': [
    '财运低迷，破财消灾。宜守不宜攻，切勿投资。破财免灾，塞翁失马焉知非福。',
    '财星黯淡，入不敷出。凡事节俭，谨慎为要。留得青山在，不怕没柴烧。',
    '财运不济，求财多阻。宜退守本份，不宜妄动。静待时来运转。',
  ],
};

const healthTemplates: Record<FortuneLevel, string[]> = {
  '上上签': [
    '身强体健，精神焕发。百病不侵，福寿绵长。身心俱佳，万事如意。',
    '健康安泰，体魄强健。饮食有节，起居有常，自然长寿安康。',
    '气血充盈，神采奕奕。身心和谐，百病难侵，福寿双全。',
  ],
  '上签': [
    '身体康健，精力充沛。偶有小恙，亦能速愈。保持良好作息，健康常伴。',
    '健康状况良好，身心愉悦。注意劳逸结合，便可长保安康。',
    '体魄强健，精神饱满。饮食起居规律，自然无病无痛。',
  ],
  '中签': [
    '身体尚可，需注意调养。劳逸结合，作息规律。勿过度操劳，须知健康是本。',
    '健康平平，时有小疾。注重养生，防患未然。身体发肤，受之父母，不可不慎。',
    '体质一般，宜加强锻炼。饮食有节，起居有常，方能保持健康。',
  ],
  '下签': [
    '身体欠安，需多调养。凡事量力而行，勿过度操劳。健康为本，其余皆是浮云。',
    '体质虚弱，宜静心休养。寻医问药，切勿拖延。留得康健在，何愁事不成。',
    '健康堪忧，需格外注意。修身养性，调理身心。平安即是最大的福气。',
  ],
};

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pickTemplate(templates: string[], seed: number): string {
  const random = seededRandom(seed);
  const index = Math.floor(random() * templates.length);
  return templates[index];
}

function generateInterpretation(fortune: Fortune): Interpretation {
  const seed = fortune.id + fortune.level.length;

  return {
    career: pickTemplate(careerTemplates[fortune.level], seed + 1),
    love: pickTemplate(loveTemplates[fortune.level], seed + 2),
    wealth: pickTemplate(wealthTemplates[fortune.level], seed + 3),
    health: pickTemplate(healthTemplates[fortune.level], seed + 4),
  };
}

export function getFortuneInterpretation(fortune: Fortune): Interpretation {
  return generateInterpretation(fortune);
}

export function getInterpretationTitle(fortune: Fortune): string {
  const titles: Record<FortuneLevel, string> = {
    '上上签': '此签大吉，诸事皆宜',
    '上签': '此签尚佳，顺势而为',
    '中签': '此签平平，守正待时',
    '下签': '此签多蹇，谨言慎行',
  };
  return titles[fortune.level];
}
