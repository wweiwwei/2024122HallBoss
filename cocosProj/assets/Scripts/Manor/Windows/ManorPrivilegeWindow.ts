import EventName from "../../Config/EventName";
import ManorManager from "../../DataManager/ManorManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorPrivilegeWindow extends BaseWindow {

    @property(cc.Node)
    goldenNode: cc.Node = null
    @property(cc.Node)
    blueNode: cc.Node = null
    @property(cc.Label)
    blueDayNumLab: cc.Label = null
    @property(cc.Label)
    goldenDayNumLab: cc.Label = null

    private posArr = [-95, -30]
    private zindexArr = [2, 1]

    onShown(args?: any[]) {
        this.goldenNode.zIndex = 2
        this.blueNode.zIndex = 1

        if (!ManorManager.s_instance.isMonthCard2) {

        }

        this.goldenNode.on(cc.Node.EventType.TOUCH_END, () => {

            // this.goldenNode.runAction(
            //     cc.spawn(
            //         cc.moveTo(0.2, new cc.Vec2(this.goldenNode.x, this.posArr[0])),
            //         cc.callFunc(() => {
            //             this.goldenNode.zIndex = this.zindexArr[0]
            //         }),
            //         // cc.sequence(
            //         //     // cc.fadeOut(0.2),
            //         //     cc.callFunc(() => {
            //         //         this.goldenNode.zIndex = this.zindexArr[0]
            //         //     }),
            //         //     // cc.fadeIn(0.5)
            //         // )
            //     ))

            // this.blueNode.runAction(
            //     cc.spawn(
            //         cc.moveTo(0.2, new cc.Vec2(this.blueNode.x, this.posArr[1])),
            //         cc.callFunc(() => {
            //             this.blueNode.zIndex = this.zindexArr[1]
            //         }),
            //         // cc.sequence(
            //         //     cc.fadeOut(0.2),
            //         //     cc.callFunc(() => {
            //         //         this.blueNode.zIndex = this.zindexArr[1]
            //         //     }),
            //         //     cc.fadeIn(0.5))
            //     ))

            this.blueNode.y = this.posArr[1]
            this.goldenNode.y = this.posArr[0]

            this.goldenNode.zIndex = this.zindexArr[0]
            this.blueNode.zIndex = this.zindexArr[1]
        })

        this.blueNode.on(cc.Node.EventType.TOUCH_END, () => {
            // this.goldenNode.runAction(
            //     cc.spawn(
            //         cc.moveTo(0.2, new cc.Vec2(this.goldenNode.x, this.posArr[1])),
            //         cc.callFunc(() => {
            //             this.goldenNode.zIndex = this.zindexArr[1]
            //         }),
            //         // cc.sequence(
            //         //     // cc.fadeOut(0.2),
            //         //     cc.callFunc(() => {
            //         //         this.goldenNode.zIndex = this.zindexArr[1]
            //         //     }),
            //         //     // cc.fadeIn(0.5)
            //         //     )
            //     ))

            // this.blueNode.runAction(
            //     cc.spawn(
            //         cc.moveTo(0.2, new cc.Vec2(this.blueNode.x, this.posArr[0])),
            //         cc.callFunc(() => {
            //             this.blueNode.zIndex = this.zindexArr[0]
            //         }),
            //         // cc.sequence(
            //         //     // cc.fadeOut(0.2),
            //         //     cc.callFunc(() => {
            //         //         this.blueNode.zIndex = this.zindexArr[0]
            //         //     }),
            //         //     // cc.fadeIn(0.5)
            //         // )
            //     ))

            this.blueNode.y = this.posArr[0]
            this.goldenNode.y = this.posArr[1]

            this.goldenNode.zIndex = this.zindexArr[1]
            this.blueNode.zIndex = this.zindexArr[0]
        })

        this.updateManorVipDayNum()
    }

    @message([EventName.UpdateManorVipDayNum])
    updateManorVipDayNum() {
        // if (ManorManager.s_instance.isMonthCard2) {
        if (PlayerManager.s_instance.isClearAd()) {
            this.blueNode.active = false
        }
        // console.log("初级天数 1=", ManorManager.s_instance.getPrivilege1RemainDay.toString())
        // console.log("高级天数 2=", ManorManager.s_instance.getPrivilege2RemainDay.toString())
        this.blueDayNumLab.string = ManorManager.s_instance.getPrivilege1RemainDay.toString()
        this.goldenDayNumLab.string = ManorManager.s_instance.getPrivilege2RemainDay.toString()
    }

    onHide() {

    }

    //初级
    onPlayBlue() {
        PlayerManager.s_instance.chargeDiamond(2218);
    }

    //高级
    onPlayGolden() {
        PlayerManager.s_instance.chargeDiamond(2219);
    }
}
