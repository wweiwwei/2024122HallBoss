import CardItemSettlement from "../../Scripts/Components/UI/CardPool/CardItemSettlement";
import GameDef from "../../Scripts/Config/GameDef";
import CardPoolManager from "../../Scripts/DataManager/CardPoolManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import EventName from "../Config/EventName";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class CardRewardSettlementWindow extends BaseWindow {

    @property([CardItemSettlement])
    Cards: CardItemSettlement[] = [];

    @property(cc.Animation)
    Animation: cc.Animation = null;

    onShown(args?: any[]) {
        this.init();
    }

    onHide() {

    }

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc();
        }
    }

    popDown(closeFunc: Function) {
        if (closeFunc) {
            closeFunc();
        }
    }

    init() {
        const datas = GameDef.SystemInclude.serverSettlement ? GModel.cardPool.getCurrentDrawCardData() : CardPoolManager.s_instance.getCurrentDrawCardData();
        if (datas.length === 10) {
            this.Cards.forEach((card, i) => card.refresh(datas[i]));
            this.Animation.play("TenCardReward_Ani", 0);
        }
        else if (datas.length === 5) {
            this.Cards.forEach((card, i) => card.refresh(datas[i]));
            this.Animation.play("FiveCardReward_Ani", 0);
        } else if (datas.length === 1) {
            this.Cards[2].refresh(datas[0]);
            this.Animation.play("OneCardReward_Ani", 0);
        }
    }

    onClose() {
        Dispatcher.dispatchEvent(EventName.refSFragSelect2);
        Dispatcher.dispatchEvent(EventName.refSFragSelect1);
        WindowHelper.s_instance.closeWnd(WindowName.OpenRewardAnimation);
        WindowHelper.s_instance.closeWnd(WindowName.CardRewardSettlement);
        WindowHelper.s_instance.closeWnd(WindowName.LuckyRewardAnimation);
    }


}