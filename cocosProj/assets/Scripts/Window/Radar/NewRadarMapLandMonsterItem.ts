import EventName from "../../Config/EventName";
import EmployeeManager from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import NetworkManager from "../../DataManager/NetworkManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import NewRadarManager, { RadarMissionData } from "../../DataManager/Radar/NewRadarManager";
import { RadarBattleEvent, RadarEventType } from "../../DataManager/Radar/RadarManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import BattleObject from "../../Helper/Battle/BattleObject";
import { BattleProcessor } from "../../Helper/Battle/BattleProcessor";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import BattleHelper from "../../Helper/BattleHelper";
import BattleInfoBuilder from "../../Helper/BattleInfoBuilder";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import RaceData from "../../Race/Data/RaceData";
import Loader from "../../Utils/Loader";
import { RadarBossTbl } from "../../tblDataManager/RadarBossTbl";
import { RadarMapTbl } from "../../tblDataManager/RadarMapTbl";
import { RadarMonsterTbl } from "../../tblDataManager/RadarMonsterTbl";
import { ReadyFightInitObject } from "../CommonReadyFightWindow";
import RadardFightBossWindow, { FightBossData } from "./RadardFightBossWindow";

const decorationPos = {
    1: [-9, -29],
    2: [-24, -38],
    3: [2.5, -38],
    4: [-1, -21],
    5: [0, 45],
    6: [-16, -17],
    7: [13, -38],
    8: [0, -39],
    9: [-34, -33],
}
const { ccclass, property } = cc._decorator;
@ccclass
export default class NewRadarMapLandMonsterItem extends UIListItem {

    @property(cc.Node) employeeNode: cc.Node = null
    @property(sp.Skeleton) spine: sp.Skeleton = null;
    private rdData: RadarMissionData = null;
    private index: number = -1;
    private userId: number = 0

    initSpine() {
        this.spine.node.active = false
    }

    init(radarMissionData: RadarMissionData, index: number, userId: number) {
        this.rdData = radarMissionData
        this.index = index;
        this.userId = userId
        const e = this.rdData.events[this.index] as RadarBattleEvent;
        let img = e.team[0].img
        if (!this.rdData.isChallengeWinList[this.index])
            this.loadSpine(img);
        else {
            this.initSpine()
        }

        this.spine.node.on(cc.Node.EventType.TOUCH_END, () => {
            this.handleClick()
        })
    }

    state: { tbl: RadarMapTbl }
    setState(state: this["state"]) {
        this.state = state


    }

    initOnLoad() { }

    handleClick() {
        //todo是否被邀请打boss,没有点击不了
        if (this.rdData && !this.rdData.isChallengeWinList[this.index] && this.rdData.bossType == "miniBoss") {//小怪
            const event = this.rdData.events[this.index];
            if (event.type === RadarEventType.Battle) {
                const e = this.rdData.events[this.index] as RadarBattleEvent;
                const battleTbl: RadarMonsterTbl = GameDataManager.s_instance.getConfigPool().getRadarMonsterTblById(e.id);
                // console.log("battleTbl.name =", battleTbl.name)
                const info = new ReadyFightInitObject(
                    battleTbl.monsterStaff[0],
                    battleTbl.name,

                    e.team.map(i => new BattleObject(i)),
                    ItemDataHelper.formatItemsFromList(battleTbl.rewards),
                    (uids: number[], isSkip) => {
                        let func = () => {
                            NewRadarManager.s_instance.addSignalLevel(1)
                            this.rdData.isChallengeWinList[this.index] = true
                        }
                        const i = BattleInfoBuilder.buildRadarFightInfo(uids, e, isSkip, func);
                        BattleHelper.s_instance.initWithInfo(i);
                    },
                    () => { },
                    {
                        attackLimit: battleTbl.limit,
                        showSkipBtn: true,
                    },
                )
                WindowHelper.s_instance.openWnd("CommonReadyFight", null, [info, { index: this.index }]);
            } else if (event.type === RadarEventType.Order) {
                WindowHelper.s_instance.openWnd("RadarOrder", null, [event]);
            } else if (event.type === RadarEventType.Dialogue) {
                console.error("对话类型未完成");
            } else {
                console.error("不存在该雷达事件类型");
            }
        }
        // else if (this.rdData && !this.rdData.isChallengeWinList[this.index] && this.rdData.bossType == "maxBoss")//大boss
        // {
        //     //todo http获取boss血量
        //     const e = this.rdData.events[this.index] as RadarBattleEvent;
        //     // let btbl: RadarBossTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBossTbl())
        //     const info = new ReadyFightInitObject(
        //         e.id,
        //         e.team[0].name,
        //         e.team.map(i => new BattleObject(i)),
        //         this.rdData.reward,
        //         (uids: number[], isSkip) => {
        //             Dispatcher.dispatchEvent(EventName.refRadarPower)
        //             this.rdData.isChallengeWinList[this.index] = true
        //             // NewRadarManager.s_instance.addSignalLevel(1)
        //             const i = BattleInfoBuilder.buildRadarBossFightInfo(uids, e, isSkip);
        //             BattleHelper.s_instance.initWithInfo(i);

        //             const bossTbl: RadarBossTbl = GameDataManager.s_instance
        //                 .getConfigPool()
        //                 .getRadarBossTblById(e.id);
        //             const selfAttack = uids.map((uid) => {
        //                 // RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(uid)
        //                 return EmployeeManager.s_instance.getEmployeeExpDataById(uid);
        //             });
        //             const EnemyTeam: BattleObject[] = [
        //                 BattleCalculateHelper.getBattleObjByMTblAndLife(
        //                     bossTbl,
        //                     10000000000
        //                 ),
        //             ];
        //             const PlayerTeam: BattleObject[] = selfAttack.map((data) =>
        //                 data.getBattleObject()
        //             );
        //             const processor = new BattleProcessor(PlayerTeam, EnemyTeam);
        //             const damage = processor.getDefendLifeReduce();
        //             console.log("伤害 damage =", damage)
        //             NetworkManager.request("radar/attackBoss", { playerId: this.userId, damage: damage }).then(res => {
        //                 console.log("radar/attackBoss res=", res)
        //             })
        //         },
        //         () => { },
        //         {
        //             attackLimit: 16,
        //             showSkipBtn: true,
        //         },
        //     )
        //     let newFightBossData: FightBossData = new FightBossData(null, this.rdData.reward, this.rdData.miniLife, this.rdData.maxLife)
        //     WindowHelper.s_instance.openWnd("RadardFightBossWindow", null, [info, null, newFightBossData]);
        // }
        else
            if (this.rdData) {
                ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text9);//不可重复挑战
            }
    }


    private loadSpine(spineName: string) {
        Loader.loadEmployeeSpine(spineName, (img: sp.SkeletonData) => {
            this.spine.skeletonData = img;
            this.spine.animation = "idle";
            this.spine.node.active = true
        })
    }
}
