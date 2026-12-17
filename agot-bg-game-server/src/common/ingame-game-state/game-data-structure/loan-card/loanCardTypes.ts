import BetterMap from "../../../../utils/BetterMap";
import CustomsOfficerLoanCardType from "./CustomsOfficerLoanCardType";
import ExpertArtificerLoanCardType from "./ExpertArtificerLoanCardType";
import FullHostLoanCardType from "./FullHostLoanCardType";
import LoanCardType from "./LoanCardType";
import LoyalMaesterLoanCardType from "./LoyalMaesterLoanCardType";
import MasterAtArmsLoanCardType from "./MasterAtArmsLoanCardType";
import PyromancerLoanCardType from "./PyromancerLoanCardType";
import SavvyStewardLoanCardType from "./SavvyStewardLoanCardType";
import SeaRaidersLoanCardType from "./SeaRaidersLoanCardType";
import SiegeEngineersLoanCardType from "./SiegeEngineersLoanCardType";
import SpymasterLoanCardType from "./SpymasterLoanCardType";
import TheFacelessMenLoanCardType from "./TheFacelessMenLoanCardType";
import VanguardCavalryLoanCardType from "./VanguardCavalryLoanCardType";

export const customsOfficer = new CustomsOfficerLoanCardType(
  "customs-officer",
  "海关官员",
  "获得10枚权力令牌。",
);

export const expertArtificer = new ExpertArtificerLoanCardType(
  "expert-artificer",
  "能工巧匠",
  "选择任意陆地区域并在那里放置一个权力改进。\n然后获得8枚权力令牌。",
);

export const fullHost = new FullHostLoanCardType(
  "full-host",
  "满编部队",
  "在你控制或已有单位的区域放置一名步兵、一名骑士、一台攻城器械和一艘舰船。",
);

export const loyalMaester = new LoyalMaesterLoanCardType(
  "loyal-maester",
  "忠诚学士",
  "选择任意两个陆地区域，在每个区域放置一个补给改进。",
);

export const masterAtArms = new MasterAtArmsLoanCardType(
  "master-at-arms",
  "武术总管",
  "选择任意两个含城堡的区域。\n将这些城堡升级为要塞。",
);

export const pyromancer = new PyromancerLoanCardType(
  "pyromancer",
  "野火术士",
  "选择任意一个含城堡的区域并降级该城堡。\n然后在该区域放置一个权力改进或补给改进。",
);

export const savvySteward = new SavvyStewardLoanCardType(
  "savvy-steward",
  "精明管事",
  "选择任意陆地区域并在那里放置一个补给改进。\n然后在补给轨道上提升一格。",
);

export const seaRaiders = new SeaRaidersLoanCardType(
  "sea-raiders",
  "海上劫掠者",
  "在你控制或已有单位的区域放置一名步兵和3艘舰船。",
);

export const siegeEngineers = new SiegeEngineersLoanCardType(
  "siege-engineers",
  "攻城工程师",
  "在你控制或已有单位的区域放置一名步兵和2台攻城器械。",
);

export const spymaster = new SpymasterLoanCardType(
  "spymaster",
  "谍报长官",
  "从任意一个维斯特洛牌组顶部抽取两张牌。秘密查看后，\n以任意顺序将其中任意数量放回牌组底部，\n其余以任意顺序放回牌组顶部。",
);

export const theFacelessMen = new TheFacelessMenLoanCardType(
  "the-faceless-men",
  "无面者",
  "在任意一个区域摧毁一名骑士，在另一个区域摧毁一名步兵。\n这些单位可属于任意玩家或附庸。",
  true,
);

export const vanguardCavalry = new VanguardCavalryLoanCardType(
  "vanguard-cavalry",
  "先锋骑兵",
  "在你控制或已有单位的区域放置3名骑士。",
);

const loanCardTypes = new BetterMap<string, LoanCardType>([
  [customsOfficer.id, customsOfficer],
  [expertArtificer.id, expertArtificer],
  [fullHost.id, fullHost],
  [loyalMaester.id, loyalMaester],
  [masterAtArms.id, masterAtArms],
  [pyromancer.id, pyromancer],
  [savvySteward.id, savvySteward],
  [seaRaiders.id, seaRaiders],
  [siegeEngineers.id, siegeEngineers],
  [spymaster.id, spymaster],
  [theFacelessMen.id, theFacelessMen],
  [vanguardCavalry.id, vanguardCavalry],
]);

export default loanCardTypes;
