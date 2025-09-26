import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import SDKManager from "../../../DataManager/SDKManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import DateTool from "../../../Utils/DateTool";
import NodeHelper from "../../../Utils/NodeHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FreeDiamondItem2 extends BaseComp {
    @property(cc.Node)
    description: cc.Node = null;

    @property(cc.Label)
    TimeLabel: cc.Label = null;

    @property(cc.Label)
    videoCountLabel: cc.Label = null;

    @property(cc.Label)
    diamondLabel: cc.Label = null;

    init() {
        this.diamondLabel.string = "x" + GameDef.DiamondGift.BaseDiamond.toString();
        this.refresh();
        this.refTime();
        this.schedule(this.refTime, 1);
    }

    refTime() {
        const now = GameDataManager.s_instance.getPerformTime();
        const data = PropertyManager.s_instance.get("dailyFreeDiamond");
        this.node.getChildByName("redDot").active = now >= data.nextAvailableTime && data.todayGet < 5;
        if (data.todayGet >= 5 || now > data.nextAvailableTime) {
            this.TimeLabel.node.active = false;
            this.description.active = true;
            return;
        }
        this.TimeLabel.node.active = true;
        this.description.active = false;
        this.TimeLabel.string = DateTool.formatMillisecondTommss(data.nextAvailableTime - now);
    }

    refresh() {
        const data = PropertyManager.s_instance.get("dailyFreeDiamond");
        const now = GameDataManager.s_instance.getPerformTime();
        this.videoCountLabel.string = `gkey_3637 ??value1==${(data.todayGet > 5 ? 5 : data.todayGet)}`;
        this.node.getChildByName("redDot").active = data.todayGet < 5 && now >= data.nextAvailableTime;
        if (data.todayGet >= 5) {
            NodeHelper.setNodeGray(this.node);
        } else {
            NodeHelper.setNodeNormal(this.node);
        }
    }

    @CLICKLOCK(2)
    onFreeBtnClick() {
        const data = PropertyManager.s_instance.get("dailyFreeDiamond");
        if (data.todayGet >= GameDef.todayFreeCionVideoCount) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Charge2);
            return;
        }
        const now = GameDataManager.s_instance.getPerformTime();
        if (now >= data.nextAvailableTime) {
            SDKManager.s_instance.showRewardVedio(() => {
                data.todayGet++;
                data.nextAvailableTime = now + (PlayerManager.s_instance.isClearAd() ? 1 : 2 * DateTool.OneMinute);
                PropertyManager.s_instance.set("dailyFreeDiamond", data);
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [{ id: 1, count: GameDef.DiamondGift.BaseDiamond }] }]);
                this.refresh();
                Dispatcher.dispatchEvent(EventName.checkFreeDiamondRedDot);
            }, null, "DiamondGift");
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_10);
        }
    }
}

