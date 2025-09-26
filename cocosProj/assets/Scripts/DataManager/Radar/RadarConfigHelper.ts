import { RadarBattleTbl } from "../../tblDataManager/RadarBattleTbl";
import { RadarDialogueTbl } from "../../tblDataManager/RadarDialogueTbl";
import { RadarMonsterTbl } from "../../tblDataManager/RadarMonsterTbl";
import { RadarOrderTbl } from "../../tblDataManager/RadarOrderTbl";
import { RadarOrderTextTbl } from "../../tblDataManager/RadarOrderTextTbl";
import ArrayTool from "../../Utils/ArrayTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import FormulaManager, { OrderType } from "../FormulaManager";
import GameDataManager from "../GameDataManager";
import MissionManager from "../MissionManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
import { RadarBattleEvent, RadarDialogueEvent, RadarEvent, RadarEventType, RadarOrderEvent } from "./RadarManager";

export default class RadarConfigHelper {

    private static _instance: RadarConfigHelper;

    public static get s_instance(): RadarConfigHelper {
        if (!RadarConfigHelper._instance) {
            RadarConfigHelper._instance = new RadarConfigHelper();
        }
        return RadarConfigHelper._instance;
    }

    private maybeReward: number[] = [];

    constructor() {
        const battleTbls: RadarBattleTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBattleTbl());
        const orderTbls: RadarOrderTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarOrderTbl());
        const set = new Set<number>();
        battleTbls.forEach(tbl => {
            const items = ItemDataHelper.formatItemsFromList(tbl.rewards);
            items.forEach(data => set.add(data.id));
        })
        orderTbls.forEach(tbl => {
            const items = ItemDataHelper.formatItemsFromList(tbl.rewards);
            items.forEach(data => set.add(data.id));
        })
        this.maybeReward = Array.from(set);
    }

    getMaybeReward() {
        return this.maybeReward;
    }

    private getRandomBattleTbl(star: number) {
        const tbls: RadarBattleTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBattleTbl());
        const starTbls = tbls.filter(tbl => tbl.star === star);
        const weights = starTbls.map(tbl => tbl.weight);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        return starTbls[rdIndex];
    }

    private getRandomBattleTbl2(star: number) {
        const tbls: RadarMonsterTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMonsterTbl());
        const starTbls = tbls.filter(tbl => tbl.star === star);
        const weights = starTbls.map(tbl => tbl.weight);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        return starTbls[rdIndex];
    }

    private getRandomDialogueTbl() {
        const tbls: RadarDialogueTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarDialogueTbl());
        const weights = tbls.map(tbl => tbl.beginWeight);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        return tbls[rdIndex];
    }

    private getRandomOrderTextTbl() {
        const tbls: RadarOrderTextTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarOrderTextTbl());
        return ArrayTool.getRandomElement(tbls);
    }

    private getOrderTbl(star: number) {
        const tbls: RadarOrderTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarOrderTbl());
        const weights = tbls.map(tbl => tbl.starWeight[star - 1]);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        return tbls[rdIndex];
    }

    private generateTypeList(star: number) {
        const count = GConfig.radar.missionEventCount[star - 1];
        let result: RadarEventType[] = [];
        for (let i = 0; i < count; i++) {
            result.push(ProbabilityTool.getHappendIndexWitWeight(GConfig.radar.missionTypeWeight));
        }
        result[result.length - 1] = RadarEventType.Battle;
        return result;
    }

    private generateTypeList2() {
        const count = 20
        let result: RadarEventType[] = [];
        for (let i = 0; i < count; i++) {
            result.push(RadarEventType.Battle);
        }
        result[result.length - 1] = RadarEventType.Battle;
        return result;
    }

    generateEventList(star: number) {
        const typeList = this.generateTypeList(star);
        const generatePosList = (count: number) => {
            let res: number[] = [];
            for (let i = 0; i < count; i++) {
                const x = ProbabilityTool.getRandomInt(1, 99) * 100;
                const y = Math.floor(99 / count * i);
                res.push(x + y);
            }
            return res;
        }
        const posList = generatePosList(typeList.length);
        const eventList: RadarEvent[] = typeList.map((t, i) => {
            if (t === RadarEventType.Battle) {
                const tbl = this.getRandomBattleTbl(star);
                // const employeeList = EmployeeManager.s_instance.getEmployeeList().sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
                const mirrorOrigin = PropertyManager.s_instance.get("PlayerBaseTeam").slice(0, tbl.enemyStaff.length);
                const mirrors = mirrorOrigin.map((e, i) => {
                    const me = e.getReplaceMirror(tbl.enemyStaff[i]);
                    const info = me.getBattleObject().getInfo();
                    info.maxLife = Math.round(info.maxLife * tbl.lifeRate / 10000)
                    info.attack = Math.round(info.attack * tbl.attackRate / 10000)
                    return info
                })
                return new RadarBattleEvent(
                    tbl.id,
                    posList[i],
                    mirrors
                )
            } else if (t === RadarEventType.Order) {
                const tbl = this.getOrderTbl(star);
                const textTbl = this.getRandomOrderTextTbl();
                const requires = this.getOrderRequire();
                requires.forEach(i => {
                    i.count = Math.ceil(i.count * tbl.requireRate[star - 1] / 10000);
                })
                return new RadarOrderEvent(
                    tbl.id,
                    posList[i],
                    textTbl.id,
                    requires
                )
            } else if (t === RadarEventType.Dialogue) {
                const tbl = this.getRandomDialogueTbl();
                return new RadarDialogueEvent(
                    tbl.id,
                    posList[i],
                    []
                )
            }
        })
        return eventList;
    }

    private getOrderRequire() {
        const lvTbl = MissionManager.s_instance.getMissionLvTbl(PlayerManager.s_instance.getLevel());
        const requireList: ItemData[] = [];
        const type = ProbabilityTool.getRandomInt(lvTbl.BossOrderFormula[0], lvTbl.BossOrderFormula[1]);
        for (let i = 0; i < type; i++) {
            const idList = requireList.map(item => item.id);
            let id = FormulaManager.s_instance.randomFormula(OrderType.BossOrder);
            if (type < FormulaManager.s_instance.getData().unlockFormulas.length) {
                while (idList.indexOf(id) !== -1) {
                    id = FormulaManager.s_instance.randomFormula(OrderType.BossOrder);
                }
            }
            const item = new ItemData(
                id,
                ProbabilityTool.getRandomInt(lvTbl.BossOrderRequire[0], lvTbl.BossOrderRequire[1])
            );
            requireList.push(item);
        }
        return requireList;
    }

    getOrderReward(tbl: RadarOrderTbl, star: number) {
        const lv = PlayerManager.s_instance.getLevel();
        const lvScaler = tbl.rewardNum[lv <= 6 ? 0 : lv - 6] / 10000;
        const starScaler = tbl.rewardRate[star - 1] / 10000;
        return ItemDataHelper.formatItemsFromList(tbl.rewards.map((v, i) => {
            if (i % 2 === 0) {
                return v;
            } else {
                return Math.round(v * lvScaler * starScaler);
            }
        }))
    }


}
