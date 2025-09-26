import { RewardData } from "../../../Window/CongratulationWindow";
import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import NewBossOrderManager from "../../../DataManager/NewBossOrderManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { BossOrderRewardTbl } from "../../../tblDataManager/BossOrderRewardTbl";
import CalculateTool from "../../../Utils/CalculateTool";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/BossOrder/ActivityReward')
export default class ActivityReward extends BaseComp {

    @property(cc.Node)
    rewardItem: cc.Node = null;

    @property(cc.Label)
    activityCountLabel: cc.Label = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property([cc.SpriteFrame])
    currencyImgs: cc.SpriteFrame[] = [];

    @property([cc.Node])
    CanObtainEffect: cc.Node[] = [];

    private tbl: BossOrderRewardTbl;
    private index: number;

    private evalStr(str: string) {
        if (isNaN(Number(str))) {
            return CalculateTool.eval(str);
        } else {
            return Number(str);
        }
    }

    init(index: number) {
        this.index = index;
        this.CanObtainEffect.forEach(node => node.active = false);
        const Tbls = GameDataManager.s_instance.getConfigPool().getAllBossOrderRewardTbl();
        const tbl: BossOrderRewardTbl = Tbls[Object.keys(Tbls)[index]];
        this.tbl = tbl;
        const rewardItemContainer = this.rewardItem.parent;
        for (let i = 1; i < tbl.RewardType.length; i++) {
            const item = cc.instantiate(this.rewardItem);
            rewardItemContainer.addChild(item);
        }
        const Items = rewardItemContainer.children;
        Items.forEach((item, index) => {
            const comp = item.addComponent(rewardItem);
            Loader.loadCommonById(tbl.RewardType[index], (img: cc.SpriteFrame) => {
                const rewardCount = tbl.RewardCount[index].replace('lv', PlayerManager.s_instance.getLevel().toString());
                comp.setItem(img, this.evalStr(rewardCount));
            })
        })
        this.activityCountLabel.string = tbl.Activity.toString();
        this.checkProgress();
    }

    @message(EventName.refNewBossOrder)
    checkProgress() {
        this.completeNode.active = NewBossOrderManager.s_instance.getBossOrderData().activityRewardObtian[this.index] ? true : false;
        const rewardCount = this.rewardItem.parent.children.length;
        this.CanObtainEffect[rewardCount - 1].active = !this.completeNode.active && NewBossOrderManager.s_instance.getActivity() >= this.tbl.Activity;
    }

    onClick() {
        if (NewBossOrderManager.s_instance.getActivity() >= this.tbl.Activity) {
            if (NewBossOrderManager.s_instance.getBossOrderData().activityRewardObtian[this.index]) {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_bossOrder_7);
            } else {
                NewBossOrderManager.s_instance.obtainActivityReward(this.index);
                this.checkProgress();
                let rewardList: RewardData[] = [];
                this.tbl.RewardType.forEach((id, index) => {
                    const rewardCount = this.tbl.RewardCount[index].replace('lv', PlayerManager.s_instance.getLevel().toString());
                    rewardList.push(new RewardData(id, this.evalStr(rewardCount)));
                    // GetRewardHelper.getItemReward(id,this.evalStr(rewardCount));
                })
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewardList }]);
            }
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_bossOrder_6);
        }
    }

}

class rewardItem extends cc.Component {
    setItem(img: cc.SpriteFrame, count: number) {
        const iconSp = this.node.children[0].getComponent(cc.Sprite);
        const countLabel = this.node.children[1].getComponent(cc.Label);
        iconSp.spriteFrame = img;
        countLabel.string = numToString.s_instance.getNumString(count);
        iconSp.node.scale = 50 / img.getRect().height;
    }
}
