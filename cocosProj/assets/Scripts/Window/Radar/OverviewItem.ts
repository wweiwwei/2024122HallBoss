import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import NetworkManager, { RadarMapInfo, RadarQueueInfo, RadarResourceInfo } from "../../DataManager/NetworkManager";
import NewRadarManager from "../../DataManager/Radar/NewRadarManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import DateTool from "../../Utils/DateTool";
import Loader from "../../Utils/Loader";
import { RadarResourceTbl } from "../../tblDataManager/RadarResourceTbl";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;
export class OverviewItemData {
    // playerId: number
    // tblId: number
    info: any = null
    // player1IconName: string = ""
    // player2IconName: string = ""
    // reward: { id: number, count: number } = { id: 0, count: 0 }
    // lv: number = 0
    // time: string = ""
    // showBjNode: "left" | "right"
}
@ccclass//总览
export default class OverviewItem extends UIListItem {

    @property(cc.Sprite) player1IconSp: cc.Sprite = null
    @property(cc.Node) player1IconNode: cc.Node = null
    @property(cc.Label) player1Name: cc.Label = null
    @property(cc.Label) player1Bp: cc.Label = null

    @property(KnapsackListItem) rewardScript: KnapsackListItem = null
    @property(cc.Sprite) player2IconSp: cc.Sprite = null
    @property(cc.Node) player2IconNode: cc.Node = null
    @property(cc.Label) player2Name: cc.Label = null
    @property(cc.Label) player2Bp: cc.Label = null

    @property(cc.Label) lvLabel: cc.Label = null
    @property(cc.Label) timeLabel: cc.Label = null

    @property(cc.Node) bj1Node: cc.Node = null
    @property(cc.Node) bj2Node: cc.Node = null

    @property(cc.Node) leftJTNode: cc.Node = null//箭头
    @property(cc.Node) rightJTNode: cc.Node = null//箭头
    @property(cc.Node) QWNode: cc.Node = null

    private queueId: string = null
    private tbl: RadarResourceTbl = null
    private userId: number = 0
    private playerName: string = ""
    private myUserId: number = 0

    private resGrabbingData: any = null

    private queueInfo: any = null
    state: { data: OverviewItemData }
    setState(state: this["state"]) {
        this.myUserId = Number(GameDataManager.s_instance.getUserId())
        this.leftJTNode.active = false
        this.rightJTNode.active = false
        this.state = state
        this.initItem()

        NetworkManager.request("radar/map", { playerId: state.data.info.resourcePlayerId }).then(res => {
            if (res.errCode != 0)
                return

            res.resource.forEach((element) => {
                if (element.resourceId == state.data.info.resourceId) {
                    this.resGrabbingData = element
                }
            });

            // console.log("testdata1 =", res)
            res.resource.forEach(element => {
                if (element.resourceId == state.data.info.resourceId) {
                    this.queueInfo = element.queueInfo
                    this.showPlayer(element.queueInfo)
                }
            });
        })


        this.schedule(() => {
            if (this.queueInfo)
                this.refTime(this.queueInfo)
        }, 1)
    }

    refTime(queueInfo) {
        if (queueInfo.length > 0) {
            queueInfo.forEach((info) => {
                if (info.win && this.tbl) {
                    let t = ((info.beginStamp + this.tbl.time * DateTool.OneMinute) - info.beginStamp) - (GameDataManager.s_instance.getPerformTime() - info.beginStamp)
                    if (t > 0)
                        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(t)
                    else
                        this.timeLabel.string = ""
                }
            })
        }
    }

    showPlayer(queueInfo) {
        let selfInfo: { iconId: number, name: string, bp: number, isWin: boolean } = null
        let otherInfo: { iconId: number, name: string, bp: number, isWin: boolean } = null
        if (queueInfo.length > 0) {
            queueInfo.forEach((info) => {
                if (info.playerId == Number(GameDataManager.s_instance.getUserId()))
                    this.queueId = info.queueId
                // if (this.state.data.info.win) {
                //     startTime = this.state.data.info.beginStamp
                //     endTime = this.state.data.info.reachStamp
                // }
                if (Number(GameDataManager.s_instance.getUserId()) == info.playerId) {
                    selfInfo = {
                        iconId: info.playerIcon, name: info.playerName, bp: info.bp, isWin: info.win
                    }
                }
                else {
                    otherInfo = { iconId: info.playerIcon, name: info.playerName, bp: info.bp, isWin: info.win }
                }
            })
        }

        if (selfInfo) {
            this.player1IconNode.active = true
            const EmployeeTbl = GameDataManager.s_instance
                .getConfigPool()
                .getEmployeeTblById(selfInfo.iconId);
            Loader.loadEmployeeIconImg(EmployeeTbl.Img, (img: cc.SpriteFrame) => {
                this.player1IconSp.spriteFrame = img;
            });

            this.player1Name.string = selfInfo.name
            this.player1Bp.string = selfInfo.bp.toString()
            this.leftJTNode.active = selfInfo.isWin
        }
        else {
            this.player1IconNode.active = false
        }

        if (otherInfo) {
            this.player2IconNode.active = true
            const EmployeeTbl = GameDataManager.s_instance
                .getConfigPool()
                .getEmployeeTblById(otherInfo.iconId);
            Loader.loadEmployeeIconImg(EmployeeTbl.Img, (img: cc.SpriteFrame) => {
                this.player2IconSp.spriteFrame = img;
            });

            this.player2Name.string = otherInfo.name
            this.player2Bp.string = otherInfo.bp.toString()
            this.rightJTNode.active = otherInfo.isWin
        }
        else {
            this.player2IconNode.active = false
        }
    }

    initItem() {
        this.userId = this.state.data.info.resourcePlayerId
        this.playerName = this.state.data.info.resourcePlayerName

        if (this.myUserId == this.userId) this.QWNode.active = true
        else {
            this.QWNode.active = true
        }
        // let startTime: number = null, endTime: number = null

        this.tbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(this.state.data.info.resourceTblId)
        this.rewardScript.init(this.tbl.reward[0], 0)

        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(DateTool.OneMinute * this.tbl.time)

        const reward = this.tbl.reward
        this.rewardScript.init(reward[0], reward[0], false);
        this.lvLabel.string = 'lv.' + this.tbl.level
    }

    /**撤退 */
    onRetreat() {
        if (!this.queueId)
            return
        NetworkManager.request("radar/recallQueue", { queueId: this.queueId }).then(res => {
            if (res.errCode != 0)
                return
            if (res.errCode != 0) {
                ToastHelper.showTip("召回失败")
                return
            }

            if (!this.resGrabbingData) {
                ToastHelper.showTip("召回失败")
                return
            }
            ToastHelper.showTip("召回成功")

            Dispatcher.dispatchEvent(EventName.RefreshRadarMapItem)
            // console.log("this.resGrabbingData.queueInfo =", this.resGrabbingData.queueInfo)
            this.resGrabbingData.queueInfo.forEach(element => {
                if (this.myUserId == element.playerId) {
                    NewRadarManager.s_instance.recallSwitchClerk(element.hero)
                }
            });

            WindowHelper.s_instance.closeWnd(WindowName.OverviewWindow)

            Dispatcher.dispatchEvent(EventName.OpenOverviewWindow)
        })
    }

    /**前进 */
    onForward() {
        WindowHelper.s_instance.closeWnd(WindowName.OverviewWindow)
        Dispatcher.dispatchEvent(EventName.ExplorationForward, [{ userId: this.userId, name: this.playerName }])
    }

}
