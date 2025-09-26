import EventName from "../../../Scripts/Config/EventName";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import FundHelper, { FundGetState } from "../../../Scripts/DataManager/Pack/FundHelper";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import { FundRewardTbl } from "../../../Scripts/tblDataManager/FundRewardTbl";
import Loader from "../../../Scripts/Utils/Loader";
import CommonFundKnapsackListItem from "./CommonFundKnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonFundItem extends BaseComp {
    @property(cc.Label)
    dayLabel: cc.Label = null;

    @property(cc.Node)
    freeItemContainer: cc.Node = null;

    @property(cc.Node)
    rechargeItemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    ligthNode: cc.Node = null;// 高光

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property(cc.Node)
    circleSp: cc.Sprite = null;

    @property(cc.SpriteFrame)
    circleImgs: cc.SpriteFrame[] = [];

    private fundId: number;
    private fundRewardTbl: FundRewardTbl;

    init(fundId: number, tbl: FundRewardTbl) {
        this.fundId = fundId;
        this.fundRewardTbl = tbl;
        this.dayLabel.string = `${tbl.day}`;
        const freeRewardItems = ItemDataHelper.formatItemsFromList(tbl.freeItem);
        freeRewardItems.forEach(data => {
            const node = cc.instantiate(this.itemPrefab);
            this.freeItemContainer.addChild(node);
            node.getComponent(CommonFundKnapsackListItem).init(data, () => {
                this.obtainReward();
            });
        })
        const rechargeRewardItems = ItemDataHelper.formatItemsFromList(tbl.rechargeItem);
        rechargeRewardItems.forEach(data => {
            const node = cc.instantiate(this.itemPrefab);
            this.rechargeItemContainer.addChild(node);
            node.getComponent(CommonFundKnapsackListItem).init(data, () => {
                this.obtainReward();
            });
        })
        this.refresh();
    }

    @message(EventName.refCommonFund)
    refresh() {
        const freeState = FundHelper.s_instance.getFreeRewardState(this.fundId, this.fundRewardTbl.day);
        this.freeItemContainer.children.forEach(child => {
            child.getComponent(CommonFundKnapsackListItem).setGetState(freeState);
        })
        const rechargeState = FundHelper.s_instance.getRechargeRewardState(this.fundId, this.fundRewardTbl.day);
        this.rechargeItemContainer.children.forEach(child => {
            child.getComponent(CommonFundKnapsackListItem).setGetState(rechargeState);
        })
        const configTbl = FundHelper.s_instance.getFundConfigByFundId(this.fundId);
        if (freeState === FundGetState.CanGet || rechargeState === FundGetState.CanGet) {
            this.ligthNode.active = true;
            this.circleSp.spriteFrame = this.circleImgs[0];
            Loader.loadFundImgWithPromise(configTbl.imgs[1]).then(img => this.bgSp.spriteFrame = img);
        } else {
            this.ligthNode.active = false;
            this.circleSp.spriteFrame = this.circleImgs[1];
            Loader.loadFundImgWithPromise(configTbl.imgs[2]).then(img => this.bgSp.spriteFrame = img);
        }
    }

    @CLICKLOCK(0.2, false)
    obtainReward() {
        FundHelper.s_instance.obtainReward(this.fundId, this.fundRewardTbl.day);
    }

}
