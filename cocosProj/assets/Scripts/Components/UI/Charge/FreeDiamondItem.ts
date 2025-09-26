import EventName from "../../../Config/EventName";
import FormulaManager from "../../../DataManager/FormulaManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import SDKManager from "../../../DataManager/SDKManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { ChargeTbl } from "../../../tblDataManager/ChargeTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import DateTool from "../../../Utils/DateTool";
import NodeHelper from "../../../Utils/NodeHelper";
import numToString from "../../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FreeDiamondItem extends BaseComp {
    @property(cc.Node)
    acc: cc.Node = null;

    @property(cc.Label)
    TimeLabel: cc.Label = null;

    @property(cc.Label)
    videoCountLabel: cc.Label = null;

    init() {
        this.refresh();
        this.schedule(this.refTime, 1);
    }

    refTime() {
        const now = GameDataManager.s_instance.getPerformTime();
        const data = PropertyManager.s_instance.get("dailyFreeCoin");
        this.node.getChildByName("redDot").active = now >= data.nextAvailableTime && data.todayGet < 5;
        if (data.todayGet >= 5 || now > data.nextAvailableTime) {
            this.TimeLabel.node.active = false;
            this.acc.active = true;
            return;
        }
        this.TimeLabel.node.active = true;
        this.acc.active = false;
        this.TimeLabel.string = DateTool.formatMillisecondTommss(data.nextAvailableTime - now);
    }

    refresh() {
        const data = PropertyManager.s_instance.get("dailyFreeCoin");
        const ChargeTbls: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
        const tbl = ChargeTbls.filter(tbl => tbl.Type === 1)[0];
        this.node.getChildByName("Label").getChildByName("diamondGet").getComponent(cc.Label).string = numToString.s_instance.getNumString(FormulaManager.s_instance.getMostExpensivePrice() * tbl.Diamond);
        this.videoCountLabel.string = `gkey_3636 ??value1==${(data.todayGet > 5 ? 5 : data.todayGet)}`;
        if (data.todayGet >= 5) {
            NodeHelper.setNodeGray(this.node);
        } else {
            NodeHelper.setNodeNormal(this.node);
        }
        this.refTime();
    }
    @CLICKLOCK(0.5)
    onFreeCoinClicked() {
        const data = PropertyManager.s_instance.get("dailyFreeCoin");
        if (data.todayGet >= 5) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Charge2);
            return;
        }
        const now = GameDataManager.s_instance.getPerformTime();
        if (now >= data.nextAvailableTime) {
            const ChargeTbls: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
            const tbl = ChargeTbls.filter(tbl => tbl.Type === 1)[0];
            SDKManager.s_instance.showRewardVedio(() => {
                data.todayGet++;
                data.nextAvailableTime = now + (PlayerManager.s_instance.isClearAd() ? 1 : 2 * DateTool.OneMinute);
                PropertyManager.s_instance.set("dailyFreeCoin", data);
                const price = FormulaManager.s_instance.getMostExpensivePrice();
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: 0, count: price * tbl.Diamond }] }]);
                this.refresh();
                Dispatcher.dispatchEvent(EventName.checkFreeCoinRedDot);
            }, null, "freeCionVideo");
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Charge_Coin_CD);
        }
    }

}

