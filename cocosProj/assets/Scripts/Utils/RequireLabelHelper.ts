import GameDef from "../Config/GameDef";
import KnapsackManager from "../DataManager/KnapsackManager";
import PlayerManager from "../DataManager/PlayerManager";

export default class RequireLabelHelper {

    /**
    * 检测金币是否足够，不足时label变红
    */
    static checkMoneyEnough(label: cc.Label, require: number) {
        const currency = GameDef.SystemInclude.serverSettlement ? GModel.knapsack.getStorageById(0) : PlayerManager.s_instance.getMoney();
        if (currency < require) {
            const outLine = label.getComponent(cc.LabelOutline);
            if (outLine) {
                outLine.color = GameDef.defaultLabelRed;
            } else {
                label.node.color = GameDef.defaultLabelRed;
            }
        }
    }

    /**
    * 检测钻石是否足够，不足时label变红
    */
    static checkDiamondEnough(label: cc.Label, require: number) {
        const currency = GameDef.SystemInclude.serverSettlement ? GModel.knapsack.getStorageById(1) : PlayerManager.s_instance.getDiamond();
        if (currency < require) {
            const outLine = label.getComponent(cc.LabelOutline);
            if (outLine) {
                outLine.color = GameDef.defaultLabelRed;
            } else {
                label.node.color = GameDef.defaultLabelRed;
            }
        }
    }

    /**
    * 检测奖杯是否足够，不足时label变红
    */
    static checkTrophyEnough(label: cc.Label, require: number) {
        const currency = GameDef.SystemInclude.serverSettlement ? GModel.knapsack.getStorageById(2) : PlayerManager.s_instance.getTrophy();
        if (currency < require) {
            const outLine = label.getComponent(cc.LabelOutline);
            if (outLine) {
                outLine.color = GameDef.defaultLabelRed;
            } else {
                label.node.color = GameDef.defaultLabelRed;
            }
        }
    }

    /**
    * 检测奖杯是否足够，不足时label变红
    */
    static checkItemEnough(label: cc.Label, require: number, itemId: number) {
        const currency = GameDef.SystemInclude.serverSettlement ? GModel.knapsack.getStorageById(itemId) : KnapsackManager.s_instance.getGoodsById(itemId);
        if (currency < require) {
            const outLine = label.getComponent(cc.LabelOutline);
            if (outLine) {
                outLine.color = GameDef.defaultLabelRed;
            } else {
                label.node.color = GameDef.defaultLabelRed;
            }
        }
    }

}
