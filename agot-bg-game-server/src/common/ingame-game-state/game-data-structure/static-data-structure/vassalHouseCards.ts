import HouseCard from "../house-card/HouseCard";
import houseCardAbilities from "../house-card/houseCardAbilities";

export const varys = new HouseCard("varys", "瓦里斯", 0, 0, 0, houseCardAbilities.get("varys"));
export const syrioForel = new HouseCard("syrio-forel", "西利欧·佛瑞尔", 1, 0, 0, houseCardAbilities.get("syrio-forel"));
export const jaqenHGhar = new HouseCard("jaqen-h-ghar", "贾昆·赫加尔", 1, 0, 0, houseCardAbilities.get("jaqen-h-ghar"));
export const janosSlynt = new HouseCard("janos-slynt", "杰诺斯·史林特", 2, 2, 1, null);
export const jonConnington = new HouseCard("jon-connington", "琼恩·克林顿", 2, 0, 0, houseCardAbilities.get("jon-connington"));
export const bericDondarrion = new HouseCard("beric-dondarrion", "贝里·唐德利恩", 3, 0, 0, houseCardAbilities.get("beric-dondarrion"));
export const bronn = new HouseCard("bronn", "波隆", 4, 0, 0, houseCardAbilities.get("bronn"));

export const vassalHouseCards = [
    varys,
    syrioForel,
    jaqenHGhar,
    janosSlynt,
    jonConnington,
    bericDondarrion,
    bronn
];