import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import NetworkManager, { RadarQueueInfo } from "../../DataManager/NetworkManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import BattleObject from "../../Helper/Battle/BattleObject";
import { BattleProcessor } from "../../Helper/Battle/BattleProcessor";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import BattleHelper from "../../Helper/BattleHelper";
import BattleInfoBuilder from "../../Helper/BattleInfoBuilder";
import WindowHelper from "../../Helper/WindowHelper";
import BuildBlock from "../../Manor/BuildBlock";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import { GameConfigTbl } from "../../tblDataManager/GameConfigTbl";
import { RadarResourceTbl } from "../../tblDataManager/RadarResourceTbl";
import { ReadyFightInitObject } from "../CommonReadyFightWindow";
import { ResGrabbingData } from "./RadardFightResGrabbingWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarResourceItem extends UIListItem {

    @property(cc.Label) lv: cc.Label = null
    @property(cc.Label) time: cc.Label = null
    @property(KnapsackListItem) item: KnapsackListItem = null
    @property(cc.Node) drone1: cc.Node = null
    @property(cc.Node) drone2: cc.Node = null
    private action = null
    private tbl: RadarResourceTbl = null
    private initialPos: cc.Vec2 = new cc.Vec2()
    private upDrone: cc.Node = null
    private downDrone: cc.Node = null

    private selfInfo: { iconId: number, bp: number, name: string, isWin: boolean } = null
    private otherInfo: { iconId: number, bp: number, name: string, isWin: boolean } = null
    private startTime: number = 0
    private endTime: number = 0
    private myUserId: number = 0
    private movePos: number = 0
    // private stopActionB: boolean = false
    state: {
        id: number, resLandId: number, time: string, resourceId: string, queueInfo: RadarQueueInfo[]
    }
    setState(state: this["state"]) {
        this.upDrone = this.node.getChildByName("landNode").getChildByName("up")
        this.downDrone = this.node.getChildByName("landNode").getChildByName("down")
        this.upDrone.getChildByName("direction").active = false
        this.downDrone.getChildByName("direction").active = false
        this.myUserId = Number(GameDataManager.s_instance.getUserId())
        this.node.position = this.initialPos
        this.selfInfo = null
        this.otherInfo = null
        this.movePos = 0

        this.time.string = ""
        this.state = state

        this.initItem()
        this.schedule(() => {
            this.refTime()
        }, 1)

        this.initRes()
    }

    initPos() {
        this.initialPos = this.node.position
    }

    refTime() {
        if (this.state.queueInfo.length > 0) {
            this.state.queueInfo.forEach((info) => {
                if (info.win) {
                    let t = ((info.beginStamp + this.tbl.time * DateTool.OneMinute) - info.beginStamp) - (GameDataManager.s_instance.getPerformTime() - info.beginStamp)
                    if (t > 0)
                        this.time.string = DateTool.formatMillisecondTohhmmss(t)
                    else
                        this.time.string = ""
                }
            })
        }
    }

    initItem() {
        this.drone1.active = false
        this.drone2.active = false

        this.tbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(this.state.id)
        this.lv.string = "Lv." + this.tbl.level
        this.item.init(this.tbl.reward[0], this.tbl.reward[1], true, false, false, -1, false)

        this.isShowRes(true)

        this.item.node.on(cc.Node.EventType.TOUCH_END, () => {
            this.onClickItem()
        })


        if (this.state.queueInfo.length > 0) {
            this.state.queueInfo.forEach((info) => {
                if (this.state.resLandId == info.playerId) {//&& (info.playerId == this.myUserId)) {
                    this.drone2.active = true//自己
                    if (info.win) {
                        this.movePos = -1600
                        this.downDrone.getChildByName("direction").active = true
                    }
                }
                else {
                    if (info.win) {
                        this.movePos = -300
                        this.upDrone.getChildByName("direction").active = true
                    }

                    this.drone1.active = true
                }
                if (info.win) {
                    this.startTime = info.beginStamp
                    this.endTime = info.reachStamp
                }
                if (this.myUserId == info.playerId) {
                    this.selfInfo = {
                        iconId: info.playerIcon, name: info.playerName, bp: info.bp, isWin: info.win
                    }
                }
                else {
                    this.otherInfo = { iconId: info.playerIcon, name: info.playerName, bp: info.bp, isWin: info.win }
                }
            })
        }
    }

    moveResNode(time: number) {
        if (this.action != null) {
            this.node.stopAction(this.action)
            this.action = null
        }

        if (this.movePos == 0)
            return

        if (this.startTime > 0) {
            let pastTime = (GameDataManager.s_instance.getPerformTime() - this.startTime)
            let percentage = (pastTime / DateTool.OneMinute) / this.tbl.time

            let totalD = this.movePos - this.node.y

            this.node.setPosition(this.node.x, this.node.y + totalD * percentage)
        }

        this.action = cc.sequence(cc.moveTo(time, cc.v2(this.node.x, this.movePos)), cc.fadeOut(0.2), cc.callFunc(() => {

            this.drone1.active = false
            this.drone2.active = false
            this.node.opacity = 0

            this.scheduleOnce(() => {
                NetworkManager.request("radar/getResourceReward", {}).then(res => {
                    if (res.errCode != 0)
                        return
                    if (res.reward.length > 0)
                        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: res.reward }]);

                    this.node.active = false
                    this.node.opacity = 255
                })
            }, 1)
        }))
        this.node.runAction(this.action)
    }

    initRes() {
        if (this.startTime == 0) {
            return
        }
        let pastTime = (GameDataManager.s_instance.getPerformTime() - this.startTime)
        let percentage = (pastTime / DateTool.OneMinute) / this.tbl.time

        this.moveResNode((this.tbl.time - (this.tbl.time * percentage)) * 60)
    }

    stopAction() {
        if (this.action != null) {
            this.node.stopAction(this.action)
            this.action = null
        }
    }

    onClickItem() {

        let tbl: RadarResourceTbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(this.state.id)

        const info = new ReadyFightInitObject(
            null,
            null,
            null,
            null,
            (uids: number[], isSkip) => {
            },
            () => { },
            {
                attackLimit: tbl.limit,
                showSkipBtn: true,
            },
        )

        // NetworkManager.request("radar/map", { playerId: Number(GameDataManager.s_instance.getUserId()) }).then(res => {
        //     if (res.errCode != 0)
        //         return
        //     console.log("testdata2 =", res)
        //     // WindowHelper.s_instance.openWnd("NewRadarMapWindow", null, [{ resArr: res.resource }]);
        // })

        let resGrabbingData: ResGrabbingData = new ResGrabbingData(this.state.queueInfo, this.state.resourceId, this.state.id, this.state.resLandId, this.selfInfo, this.otherInfo, this.startTime, this.endTime)
        WindowHelper.s_instance.openWnd("RadardFightResGrabbingWindow", null, [info, null, resGrabbingData, () => {
            this.stopAction()
        }]);
    }

    isShowRes(isShow: boolean) {
        this.node.active = isShow
    }
}
