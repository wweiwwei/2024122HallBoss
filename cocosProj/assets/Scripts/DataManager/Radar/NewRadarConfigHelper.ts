import EventName from "../../Config/EventName";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BattleObject from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import { BattleObjectInfo } from "../../Helper/BattleNetWorkHelper";
import { GameConfigTbl } from "../../tblDataManager/GameConfigTbl";
import { RadarBattleTbl } from "../../tblDataManager/RadarBattleTbl";
import { RadarBossTbl } from "../../tblDataManager/RadarBossTbl";
import { RadarDialogueTbl } from "../../tblDataManager/RadarDialogueTbl";
import { RadarMapTbl } from "../../tblDataManager/RadarMapTbl";
import { RadarMonsterTbl } from "../../tblDataManager/RadarMonsterTbl";
import { RadarOrderTbl } from "../../tblDataManager/RadarOrderTbl";
import { RadarOrderTextTbl } from "../../tblDataManager/RadarOrderTextTbl";
import ArrayTool from "../../Utils/ArrayTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";
import { ReadyFightInitObject } from "../../Window/CommonReadyFightWindow";
import FormulaManager, { OrderType } from "../FormulaManager";
import GameDataManager from "../GameDataManager";
import MissionManager from "../MissionManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
import NewRadarManager from "./NewRadarManager";
import { RadarBattleEvent, RadarDialogueEvent, RadarEvent, RadarEventType, RadarOrderEvent } from "./RadarManager";

export default class NewRadarConfigHelper {

    private static _instance: NewRadarConfigHelper;

    public static get s_instance(): NewRadarConfigHelper {
        if (!NewRadarConfigHelper._instance) {
            NewRadarConfigHelper._instance = new NewRadarConfigHelper();
        }
        return NewRadarConfigHelper._instance;
    }

    private maybeReward: number[] = [];

    constructor() {
        // const battleTbls: RadarBattleTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBattleTbl());
        // const orderTbls: RadarOrderTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarOrderTbl());
        const set = new Set<number>();
        // battleTbls.forEach(tbl => {
        //     const items = ItemDataHelper.formatItemsFromList(tbl.rewards);
        //     items.forEach(data => set.add(data.id));
        // })
        // orderTbls.forEach(tbl => {
        //     const items = ItemDataHelper.formatItemsFromList(tbl.rewards);
        //     items.forEach(data => set.add(data.id));
        // })
        this.maybeReward = Array.from(set);
    }

    getMaybeReward() {
        return this.maybeReward;
    }

    private getRandomBattleTblBuyStar(minStar?: number) {
        const tbls: RadarMonsterTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMonsterTbl());
        const starTbls = tbls.filter(tbl => { return tbl.star >= minStar });
        const weights = starTbls.map(tbl => tbl.weight);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        if (starTbls[rdIndex].star == 5) {
            NewRadarManager.s_instance.getData().signal = 1
            Dispatcher.dispatchEvent(EventName.refRadarSignal)
        }
        return starTbls[rdIndex];
    }

    private getRandomBattleTbl(star?: number) {
        const tbls: RadarMonsterTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMonsterTbl());
        const starTbls = tbls//.filter(tbl => tbl.star === star);
        const weights = starTbls.map(tbl => tbl.weight);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        return starTbls[rdIndex];
    }

    getRandomBossBattleTbl() {
        const tbls: RadarMonsterTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMonsterTbl());
        const _starTbls = tbls.filter(tbl => tbl.star === 5);
        // const _weights = _starTbls.map(tbl => tbl.weight);
        // const _rdIndex = ProbabilityTool.getHappendIndexWitWeight(_weights);
        return _starTbls[0] //_starTbls[_rdIndex];
    }

    private generateTypeList(count: number) {
        let result: RadarEventType[] = [];
        for (let i = 0; i < count; i++) {
            result.push(RadarEventType.Battle);
        }
        result[result.length - 1] = RadarEventType.Battle;
        return result;
    }

    refreshEvenList(index: number, isRandom: boolean = false) {
        let radarData = NewRadarManager.s_instance.getData()
        let posId: number = 0
        let events = radarData.radarMission[0].events
        let randomNum: number = 0
        let randomNumArr: number[] = []
        if (!isRandom) { posId = events[index].pos }
        else {
            events.forEach((d, index) => {
                if (!radarData.radarMission[0].isChallengeWinList[index]) {
                    randomNumArr.push(index)
                }
            });
            randomNum = randomNumArr[ArrayTool.randomInt(0, randomNumArr.length - 1)]
            posId = events[randomNum].pos
        }
        let arr: RadarMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMapTbl())
        arr = arr.filter((tbl) => {
            let array = events
            let b = true
            array.forEach(element => {
                if (tbl.event != element.pos)
                    false
            });
            if (b)
                return tbl
        })
        // let tag = ArrayTool.randomSlice(arr, 1)
        const tbl = this.getRandomBattleTblBuyStar(radarData.signal);

        const mirrorOrigin = PropertyManager.s_instance.get("PlayerBaseTeam").slice(0, tbl.monsterStaff.length);
        const mirrors = mirrorOrigin.map((e, i) => {
            const me = e.getReplaceMirror(tbl.monsterStaff[i]);
            const info = me.getBattleObject().getInfo();
            info.maxLife = Math.round(info.maxLife * tbl.lifeRate / 10000)
            info.attack = Math.round(info.attack * tbl.attackRate / 10000)
            return info
        })

        if (!isRandom) {
            radarData.radarMission[0].events[index] = new RadarBattleEvent(
                tbl.id,
                posId,//目标
                mirrors
            )
        }
        else {
            radarData.radarMission[0].events[randomNum] = new RadarBattleEvent(
                tbl.id,
                posId,//目标
                mirrors
            )
        }
    }

    generateEventList() {
        let arr: RadarMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMapTbl())
        arr = arr.filter((tbl) => { return tbl.event == 1 })
        let configTbl: GameConfigTbl = GameDataManager.s_instance.getConfigPool().getGameConfigTblById(1054)
        const typeList = this.generateTypeList(Number(configTbl.config));
        let tag = ArrayTool.randomSlice(arr, typeList.length)
        const eventList: RadarEvent[] = typeList.map((t, i) => {
            if (t === RadarEventType.Battle) {
                const tbl = this.getRandomBattleTbl();

                const mirrorOrigin = PropertyManager.s_instance.get("PlayerBaseTeam").slice(0, tbl.monsterStaff.length);
                const mirrors = mirrorOrigin.map((e, i) => {
                    const me = e.getReplaceMirror(tbl.monsterStaff[i]);
                    const info = me.getBattleObject().getInfo();
                    info.maxLife = Math.round(info.maxLife * tbl.lifeRate / 10000)
                    info.attack = Math.round(info.attack * tbl.attackRate / 10000)
                    return info
                })
                return new RadarBattleEvent(
                    tbl.id,
                    tag[i].id,//目标
                    mirrors
                )
            }
        })
        return eventList;
    }

    getBossGenerateEventList(bossId: number, maxLife: number, mapId: number) {
        let arr: RadarMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMapTbl())
        arr = arr.filter((tbl) => { return tbl.event == 3 })
        const typeList = this.generateTypeList(1);
        let tag = ArrayTool.randomSlice(arr, typeList.length)
        // console.log("tag =", tag)
        const eventList: RadarEvent[] = typeList.map((t, i) => {
            if (t === RadarEventType.Battle) {
                let rbTbl: RadarBossTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBossTbl())
                const tbl = rbTbl.find(tbl => { return tbl.id == bossId })//ArrayTool.getRandomElement(rbTbl)
                return new RadarBattleEvent(
                    tbl.id,
                    mapId,//目标
                    [new BattleObjectInfo(tbl.Quality, 1, tbl.Img, tbl.Name, 0, maxLife, tbl.Attack, tbl.Hit, tbl.Agility, tbl.Crit, tbl.crit_immune, tbl.crit_damage, tbl.cirt_resistance, tbl.damage_enforce, tbl.Defend, tbl.skills)]
                )
            }
        })
        return eventList;
    }

    getResEventList(resArr) {
        const typeList = this.generateTypeList(5);
        const eventList: RadarEvent[] = typeList.map((t, i) => {
            if (t === RadarEventType.Battle) {
                const tbl = this.getRandomBattleTbl();

                const mirrorOrigin = PropertyManager.s_instance.get("PlayerBaseTeam").slice(0, tbl.monsterStaff.length);
                const mirrors = mirrorOrigin.map((e, i) => {
                    const me = e.getReplaceMirror(tbl.monsterStaff[i]);
                    const info = me.getBattleObject().getInfo();
                    info.maxLife = Math.round(info.maxLife * tbl.lifeRate / 10000)
                    info.attack = Math.round(info.attack * tbl.attackRate / 10000)
                    return info
                })
                return new RadarBattleEvent(
                    tbl.id,
                    resArr[i].pos,//目标
                    mirrors
                )
            }
        })
        return eventList;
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

    private getOrderTbl(star: number) {
        const tbls: RadarOrderTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarOrderTbl());
        const weights = tbls.map(tbl => tbl.starWeight[star - 1]);
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(weights);
        return tbls[rdIndex];
    }
    private getRandomOrderTextTbl() {
        const tbls: RadarOrderTextTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarOrderTextTbl());
        return ArrayTool.getRandomElement(tbls);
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
}
