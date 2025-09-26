import EventName from "../../Config/EventName";
import CumulativeRechargeManager from "../../DataManager/CumulativeRechargeManager";
import GameActivityHelper from "../../DataManager/Pack/GameActivityHelper";
import { CLICKLOCK, message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import SmallTreasuryItem from "./SmallTreasuryItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SmallTreasuryWindow extends BaseWindow {

    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Prefab)
    itemPrfab: cc.Prefab = null;

    @property(cc.Label)
    remainCount: cc.Label = null;

    @property(cc.Node)
    todayHasGet: cc.Node = null;

    onShown(args?: any[]) {
        CumulativeRechargeManager.s_instance.checkTreasuryCount();
        GameActivityHelper.s_instance.refreshInfo();
        const ids = Object.keys(GTable.getAllSmallTreasuryTbl()).map((id) => Number(id));
        ids.forEach(id => {
            const item = cc.instantiate(this.itemPrfab);
            this.container.addChild(item);
            item.getComponent(SmallTreasuryItem).init(id);
        })
        this.refreshCount();
    }

    onHide() {

    }

    @message(EventName.refreshSmallTreasury)
    refreshCount() {
        this.remainCount.string = CumulativeRechargeManager.s_instance.getTreasuryCount().toString();
        this.todayHasGet.active = CumulativeRechargeManager.s_instance.isTodayCountHasGet();
    }

    @CLICKLOCK(0.5)
    onObtainClick() {
        CumulativeRechargeManager.s_instance.obtainTreasury();
    }


}
