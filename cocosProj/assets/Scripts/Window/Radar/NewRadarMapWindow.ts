import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import MissionManager from "../../DataManager/MissionManager";
import NetworkManager from "../../DataManager/NetworkManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import PlayerManager from "../../DataManager/PlayerManager";
import NewRadarConfigHelper from "../../DataManager/Radar/NewRadarConfigHelper";
import NewRadarManager, { RadarData, RadarMissionData } from "../../DataManager/Radar/NewRadarManager";
import RadarManager, { RadarBattleEvent, RadarEvent } from "../../DataManager/Radar/RadarManager";
import { TalentInfo } from "../../DataManager/TalentEffectManager";
import { CLICKLOCK, message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIScrollList from "../../Framework/UI/UIScrollList";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import ArrayTool from "../../Utils/ArrayTool";
import { GameConfigTbl } from "../../tblDataManager/GameConfigTbl";
import { RadarBossTbl } from "../../tblDataManager/RadarBossTbl";
import { RadarMapTbl } from "../../tblDataManager/RadarMapTbl";
import { RadarMonsterTbl } from "../../tblDataManager/RadarMonsterTbl";
import { ReadyFightInitObject } from "../CommonReadyFightWindow";
import NewRadarMapLandItem from "./NewRadarMapLandItem";
const { ccclass, property, menu } = cc._decorator;
const gridData = {
    spacingLeft: 50,
    spacingRight: 50,
    spacingTop: 50,
    spacingButton: 50,
    spacingX: 0,
    spacingY: 137
}
@ccclass
@menu("Window/NewRadarMapWindow")
export default class NewRadarMapWindow extends BaseWindow {

    @property(cc.ScrollView) scrollNode: cc.Node = null
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Prefab) prefab: cc.Prefab = null;
    @property(cc.Prefab) resourcesPrefab: cc.Prefab = null;
    // @property(cc.Label) territory: cc.Label = null;//提示谁的领地
    private newRadarMapLandList: NewRadarMapLandItem[] = []

    @property(cc.Label) landNode: cc.Label = null
    @property(cc.Node) signalNode: cc.Node = null
    @property([cc.SpriteFrame]) signalPics: cc.SpriteFrame[] = [];
    @property(cc.Label) signalLabel: cc.Label = null;
    @property([cc.Color]) signalLabelColors: cc.Color[] = [];
    @property(cc.Node) resRefreshNode: cc.Node = null
    private resArr: any = []
    private landId: number = 0
    private playerName: string = ""
    onShown(args?: [{ resArr: any }]) {
        this.resArr = args[0].resArr
        NewRadarManager.s_instance.isNextDay()
        NewRadarManager.s_instance.initMission()
        // NewRadarManager.s_instance.initBossMission()
        // NewRadarManager.s_instance.initRadarResMission(args[0].resArr)

        this.landId = Number(GameDataManager.s_instance.getUserId())
        this.initMap()

        // this.landNode.string = "自己的领地"
        this.showUiInfo()
        this.refreshSign()
        // console.log("用户id =", GameDataManager.s_instance.getUserId())

        cc.game.on(cc.game.EVENT_SHOW, () => {
            // console.log("游戏进入前台"),
            this.refMapRes({ userId: this.landId, name: this.playerName })
        }, this);
    }

    @message(EventName.refRadarSignal)
    refMonster() {
        if (NewRadarManager.s_instance.getSignalLevel() == 5)
            NewRadarConfigHelper.s_instance.refreshEvenList(0, true)
    }

    @message([EventName.ExplorationForward, EventName.OverviewForward, EventName.DailyRecordForward])
    toOpenMap() {
    }

    onHide() {

    }

    // @message(EventName.ExplorationForward)
    showUiInfo() {
        if (this.landId == Number(GameDataManager.s_instance.getUserId())) {
            this.landNode.node.active = false
            this.signalNode.parent.active = true
            this.resRefreshNode.active = true
        }
        else {
            this.landNode.node.active = true
            this.signalNode.parent.active = false
            this.resRefreshNode.active = false
        }
    }

    initMap() {
        let arr: RadarMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMapTbl())
        let scene1Arr: RadarMapTbl[] = []
        let scene2Arr: RadarMapTbl[] = []
        let scene3Arr: RadarMapTbl[] = []
        arr.map((tbl) => {
            switch (tbl.screen) {
                case 1:
                    scene1Arr.push(tbl)
                    break;
                case 2:
                    scene2Arr.push(tbl)
                    break;
                case 3:
                    scene3Arr.push(tbl)
                    break;
            }
        })

        let initWidth = gridData.spacingLeft +
            (this.prefab.data.width * 6) +
            (this.prefab.data.width * 6) +
            (this.prefab.data.width * 4) +
            gridData.spacingRight + this.prefab.data.width / 2

        let initHeight = gridData.spacingTop +
            (this.prefab.data.height * 12) +
            gridData.spacingButton + this.prefab.data.height / 2

        this.contentNode.width = initWidth
        this.contentNode.height = initHeight
        this.contentNode.y = -gridData.spacingTop + gridData.spacingY * 7 + -gridData.spacingButton

        this.contentNode.x = -this.prefab.data.width * 7

        let arr2 = scene2Arr.concat(scene3Arr)
        let arr3 = arr2.sort((a, b) => {
            return a.grid[0] - b.grid[0]
        })


        this._frameLoad(this._getItemGenerator(arr3.concat(scene1Arr)), 1)
    }

    cItem(tbl: RadarMapTbl) {
        let node = cc.instantiate(this.prefab)
        node.setParent(this.contentNode)
        let x = this.prefab.data.width / 2 + (tbl.screen == 1 ? 0 : tbl.screen == 2 ? this.prefab.data.width * 6 : this.prefab.data.width * 12) + ((tbl.grid[1] - 1) * this.prefab.data.width);
        x += gridData.spacingLeft
        if (tbl.grid[0] % 2 != 0) {
            x += (this.prefab.data.width / 2)
        }
        let y = -(tbl.grid[0] * gridData.spacingY)
        y -= gridData.spacingTop

        node.setPosition(x, y)
        let script = node.getComponent(NewRadarMapLandItem)
        this.newRadarMapLandList.push(script)
        script.setState({ tbl: tbl })
        script.createResNode(this.resArr)

        this.initBossMapItem(script)
        // node.zIndex = 3 - tbl.screen

        // NetworkManager.request("radar/generateBoss", { playerId: myUserId }).then(res => {
        // console.log("radar/generateBoss res=", res)
        // this.newRadarMapLandList.forEach(script => {
        //     let rmd = this.newRadarMissionData(11045, 1000000, 0, 101093)
        //     NewRadarManager.s_instance.getData().radarMission[1] = rmd
        //     script.createMonsterNode(rmd, 0, myUserId)
        // })
        // })
        // let mission: RadarMissionData = null
        // if (NewRadarManager.s_instance.isAttackBoss()) {
        //     // mission = NewRadarManager.s_instance.getMonsterBossMission()
        // }
        // else {
        //     mission = NewRadarManager.s_instance.getMonsterMission()
        // }
        // console.log("mission =", mission)
        // this.initBossMapItem(script)
        // script.init(mission)
    }

    // scrollEventsCallBack() {
    //     return
    //     var viewRect = cc.rect(-this.scrollNode.width / 2, -this.contentNode.y - this.scrollNode.height, this.scrollNode.width, this.scrollNode.height);
    //     for (let i = 0; i < this.contentNode.children.length; i++) {
    //         const node = this.contentNode.children[i];
    //         if (viewRect.intersects(node.getBoundingBox())) {
    //             node.opacity = 255;
    //         }
    //         else {
    //             node.opacity = 0;
    //         }
    //     }
    // }

    private * _getItemGenerator(arr: RadarMapTbl[]) {
        for (const iterator of arr) {
            yield this.cItem(iterator)
        }
    }

    @message(EventName.refRadarSignal)
    refreshSign() {
        const signalLv = NewRadarManager.s_instance.getSignalLevel();
        console.log(" signalLv =", signalLv)
        const map = [0, 0, 1, 1, 2];
        const text = [MultilingualAllCode.RadarTips_ch.text10, MultilingualAllCode.RadarTips_ch.text11, MultilingualAllCode.RadarTips_ch.text12];
        this.signalNode.children.forEach((node, index) => {
            node.getComponent(cc.Sprite).spriteFrame = signalLv > index ? this.signalPics[map[signalLv - 1] + 1] : this.signalPics[4];
            this.signalLabel.node.color = this.signalLabelColors[map[signalLv - 1]];
            this.signalLabel.string = text[map[signalLv - 1]];
        })
    }


    // /**打开自己地图 */
    // @message([EventName.ExplorationForward])
    // openSelfMap(userId: number) {
    //     let myUserId = Number(GameDataManager.s_instance.getUserId())
    //     if (userId != myUserId)
    //         return
    //     //todo 去到在别人地图标识
    //     this.territory.string = "自己的领地"

    //     NetworkManager.request("radar/map", { playerId: myUserId }).then(res => {
    //         let mission: RadarMissionData[] = []
    //         // if (NewRadarManager.s_instance.isAttackBoss()) {
    //         //     // mission.push(NewRadarManager.s_instance.getMonsterBossMission())

    //         //     // NetworkManager.request("radar/generateBoss", { playerId: myUserId }).then(res => {
    //         //     console.log("radar/generateBoss res=", res)
    //         //     this.newRadarMapLandList.forEach(script => {
    //         //         let rmd = this.newRadarMissionData(11045, 1000000, 0, 101093)
    //         //         NewRadarManager.s_instance.getData().radarMission[1] = rmd
    //         //         script.createMonsterNode(rmd, myUserId, true)
    //         //     })
    //         //     // })
    //         // }
    //         // else {
    //         mission.push(NewRadarManager.s_instance.getMonsterMission())
    //         // }
    //         // console.log("mission =", mission)

    //         this.newRadarMapLandList.forEach(script => {
    //             script.createResNode(res.resource)
    //         });
    //     })
    // }

    initBossMapItem(script: NewRadarMapLandItem) {
        script.init(NewRadarManager.s_instance.getMonsterMission())
    }

    // /**打开别人地图 */
    // @message([EventName.ExplorationForward])
    // openOtherMap(info: any) {
    //     console.log("userId =", info.userId)
    //     if (info.userId == Number(GameDataManager.s_instance.getUserId()))
    //         return
    //     this.territory.string = info.userId + "的领地"

    //     NetworkManager.request("radar/map", { playerId: info.userId }).then(res => {
    //         // console.log("别人地图资源 =", res)
    //         this.newRadarMapLandList.forEach(script => {
    //             script.createResNode(res.resource)
    //         })
    //     })
    //     this.newRadarMapLandList.forEach(script => {
    //         script.createMonsterNode(this.newRadarMissionData(11045, 1000000, 0, 101093), info.userId, true)
    //     })
    // }

    // newRadarMissionData(bossId: number, maxLife: number, miniLife: number, mapId: number) {
    //     let monsterBossMission: RadarMissionData = new RadarMissionData()
    //     monsterBossMission.bossType = "maxBoss"
    //     let tbls: RadarBossTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBossTbl())
    //     let tbl = tbls.find(tbl => { return tbl.id == bossId })
    //     const eventList = NewRadarConfigHelper.s_instance.getBossGenerateEventList(bossId, maxLife, mapId);
    //     monsterBossMission.events = eventList;
    //     monsterBossMission.reward = ItemDataHelper.formatItemsFromList(tbl.reward)
    //     monsterBossMission.miniLife = miniLife
    //     monsterBossMission.maxLife = maxLife
    //     return monsterBossMission
    // }

    @message([EventName.ExplorationForward])
    refMapRes(info: any) {
        if (this.landId != info.userId) {
            this.landId = info.userId
            this.playerName = info.name
        }
        this.showUiInfo()
        // if (this.landId == Number(GameDataManager.s_instance.getUserId()))
        //     this.territory.string = "自己的领地"
        // else
        if (info.name)
            this.landNode.string = info.name + "的领地"
        NetworkManager.request("radar/map", { playerId: this.landId }).then(res => {
            if (res.errCode != 0)
                return
            this.newRadarMapLandList.forEach(script => {
                if (info.userId != Number(GameDataManager.s_instance.getUserId())) {
                    script.hideMonster()
                }
                else {
                    this.initBossMapItem(script)//刷新小boss
                }
                script.createResNode(res.resource)//产生、刷新资源点
            });
        })
    }

    /**
    * 分帧执行 Generator 逻辑
    *
    * @param generator 生成器
    * @param duration 持续时间（ms）
    *          每次执行 Generator 的操作时，最长可持续执行时长。
    *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
    */
    _frameLoad(generator: Generator, duration: number) {
        return new Promise<void>((resolve, reject) => {
            const execute = () => {
                let startTime = Date.now();
                for (let iter = generator.next(); ; iter = generator.next()) {
                    if (iter == null || iter.done) {
                        resolve();
                        return;
                    }
                    if (Date.now() - startTime > duration) {
                        this.scheduleOnce(() => {
                            execute();
                        });
                        return;
                    }
                }
            };
            execute();
        })
    }


    /**随机 */
    random() {
        let arr: RadarMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarMapTbl())

        let tag = ArrayTool.randomSlice(arr, 20)

        console.log("tag =", tag)
    }

    /**总览 */
    @CLICKLOCK(0.5)
    @message(EventName.OpenOverviewWindow)
    onOverview() {
        NetworkManager.request("radar/info", { playerId: Number(GameDataManager.s_instance.getUserId()) }).then(res => {
            if (res.errCode != 0)
                return
            WindowHelper.s_instance.openWnd("OverviewWindow", null, [res])
        })
    }

    /**探索 */
    @CLICKLOCK(0.5)
    onExploration() {
        NetworkManager.request("radar/mapList", {}).then(res => {
            if (res.errCode != 0)
                return
            WindowHelper.s_instance.openWnd("ExplorationWindow", null, [res])
        })
    }

    /**日志 */
    @CLICKLOCK(0.5)
    onDailyRecord() {
        NetworkManager.request("radar/history", {}).then(res => {
            if (res.errCode != 0)
                return
            WindowHelper.s_instance.openWnd("DailyRecordWindow", null, [res])
        })
    }


    /**刷新资源点*/
    @CLICKLOCK(0.5)
    onRefreshRes() {
        NetworkManager.request("radar/refreshResource", {}).then(res => {
            if (res.errCode != 0)
                return

            WindowHelper.s_instance.openWnd("CommonConfirm", null, [
                "gkey_6378",
                () => {
                    if (!PlayerManager.s_instance.subDiamond(50)) {
                        return
                    }
                    this.refMapRes({ userId: this.landId, name: this.playerName })
                    ToastHelper.showTip("刷新成功")
                }])

        })
    }

    @CLICKLOCK(0.5)
    onOpenChallengeBoss() {
        WindowHelper.s_instance.openWnd("BossChallengeWindow")
    }

    @CLICKLOCK(0.5)
    onCloseWindow() {
        let userId: number = Number(GameDataManager.s_instance.getUserId())
        if (this.landId == userId) {
            this.onCloseBtnClicked(null, "NewRadarMapWindow")
        }
        else {
            this.refMapRes({ userId: userId })
        }
    }

    @message(EventName.RefreshRadarMapItem)
    refreshMap(name: string) {
        this.refMapRes({ userId: this.landId, name: this.playerName })
        // this.openSelfMap(Number(GameDataManager.s_instance.getUserId()))
    }
}
