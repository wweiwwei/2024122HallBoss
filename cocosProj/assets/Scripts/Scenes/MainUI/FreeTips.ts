import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../DataManager/GameSimpleDataCacheManager";
import MissionManager from "../../DataManager/MissionManager";
import PropertyManager from "../../DataManager/PropertyManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import { PlatformEnum } from "../../MiniGameSDK/HandsomeMiniGameSDK";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FreeTips extends BaseComp {

    @property(cc.Node)
    CoinTipsNode: cc.Node = null;

    @property(cc.Node)
    DiamondTips: cc.Node = null;

    start(): void {
        this.refCoinTip()
        this.refDiamondTip()
        this.schedule(() => {
            this.refCoinTip();
            this.refDiamondTip();
        }, 1)
    }

    @message(EventName.checkFreeCoinRedDot)
    refCoinTip() {
        if (!HandsomeMiniGameSDK.isShowPay) {
            this.CoinTipsNode.active = false;
            return;
        }
        const data = PropertyManager.s_instance.get("dailyFreeCoin");
        const now = GameDataManager.s_instance.getPerformTime();
        let bCount = data.todayGet < 5;
        let bTime = now >= data.nextAvailableTime
        let bSysLock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.cionTips)
        this.CoinTipsNode.active = bCount && bTime && bSysLock && this.isFinishedPre5();
    }

    @message(EventName.checkFreeDiamondRedDot)
    refDiamondTip() {
        // 字节钻石的位置不需要红点
        if (!HandsomeMiniGameSDK.isShowPay || HandsomeMiniGameSDK._platform == PlatformEnum.bytedance) {
            this.DiamondTips.active = false;
            return;
        }
        const data = PropertyManager.s_instance.get("dailyFreeDiamond");
        const now = GameDataManager.s_instance.getPerformTime();
        let bCount = data.todayGet < 5;
        let bTime = now >= data.nextAvailableTime
        let bSysLock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.diamondGift)
        this.DiamondTips.active = bCount && bTime && bSysLock && this.isFinishedPre5();
    }

    isFinishedPre5() {//主线五连抽前置任务是否完成
        let bfinished = true
        if (!GameSimpleDataCacheManager.s_instance.getStorageValue('finishedMissionPre5')) {
            bfinished = MissionManager.s_instance.isMissionComplete(220024)
            if (bfinished) {
                GameSimpleDataCacheManager.s_instance.setStorageValue('finishedMissionPre5', true)
            }
        }
        return bfinished
    }
}
