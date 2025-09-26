import EventName from "../../Scripts/Config/EventName";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper from "../../Scripts/Helper/ArenaNetWorkHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ArenaAddTimesWindow")
export default class ArenaAddTimesWindow extends BaseWindow {
    @property(cc.Label)
    moneySum: cc.Label = null;

    @property(cc.Label)
    count: cc.Label = null;

    @property(cc.Label)
    desc: cc.Label = null;

    private buyNum: number = 1;
    private maxNum: number = 1;
    private minNum: number = 1;

    onShown(args?: any[]) {
        //默认显示最大购买次数
        this.updateBuyLimit(args[0]);
    }

    updateBuyLimit(val) {
        let buyLimit = val;
        this.buyNum = buyLimit;
        this.maxNum = buyLimit;
        this.minNum = 1;
        this.desc.string = LanguageTool.paramAppend(MultilingualAllCode.ArenaTips_ch.text12, [buyLimit.toString()]);
        this.showTimesText();

        if (buyLimit == 0) {
            this.onCloseBtnClicked();
        }
    }

    @message(EventName.updateArenaInfo)
    updateArenaInfo() {
        //个人信息
        ArenaNetWorkHelper.ArenaInfo().then(info => {
            this.updateBuyLimit(info.remainPurchase);
        }).catch(() => {
            this.onCloseBtnClicked();
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text8);
        })
    }

    onHide() {

    }

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.ArenaAddTimesWindow);
    }

    onBuyBtnClicked() {
        let price = this.buyNum * 20
        let sum = PlayerManager.s_instance.getDiamond();
        if (sum < price) {
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text9);
            return;
        } else {
            ArenaNetWorkHelper.ArenaPurchase(this.buyNum).then(info => {
                PlayerManager.s_instance.subDiamond(price, true, "ArenaAddTimes");
                Dispatcher.dispatchEvent(EventName.updateArenaInfo);
            })
        }
    }

    showTimesText() {
        this.count.string = this.buyNum.toString();
        this.moneySum.string = (this.buyNum * 20).toString();
        this.moneySum.node.color = cc.Color.WHITE;
        let price = this.buyNum * 20
        let sum = PlayerManager.s_instance.getDiamond();
        if (sum < price) {
            this.moneySum.node.color = cc.Color.RED;
        }
    }

    onAddBtnClicked() {
        this.buyNum += 1;
        if (this.buyNum > this.maxNum) {
            this.buyNum = this.maxNum;
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text10);
            this.showTimesText();
            return;
        }
        this.showTimesText();
    }

    onSubBtnClicked() {
        this.buyNum -= 1;
        if (this.buyNum <= 0) {
            this.buyNum = this.minNum;
            ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text11);
            this.showTimesText();
            return;
        }
        this.showTimesText();
    }
}