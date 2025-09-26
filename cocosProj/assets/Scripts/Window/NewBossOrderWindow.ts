import ActivityReward from "../../Scripts/Components/UI/NewBossOrder/ActivityReward";
import BossOrderItem from "../../Scripts/Components/UI/NewBossOrder/BossOrderItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import { OrderType } from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import NewBossOrderManager from "../../Scripts/DataManager/NewBossOrderManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import { BossOrderRewardTbl } from "../../Scripts/tblDataManager/BossOrderRewardTbl";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/NewBossOrderWindow")
export default class NewBossOrderWindow extends BaseWindow {

    @property(cc.Node)
    orderContainer: cc.Node = null;

    @property(cc.Prefab)
    orderPrefab: cc.Prefab = null;

    // @property(cc.Node)
    // NewsLabelsParentNode: cc.Node = null;

    @property(cc.Label)
    activityLabel: cc.Label = null;

    @property(cc.Node)
    activityContentNode: cc.Node = null;

    @property(cc.Node)
    activityProgressMask: cc.Node = null;

    @property(cc.Prefab)
    activityRewardPrefab: cc.Prefab = null;

    @property(cc.Label)
    remainLabel: cc.Label = null;

    @property(cc.Label) coinLabel: cc.Label = null;
    @property(cc.Label) throphyLabel: cc.Label = null;

    onShown(args?: any[]) {
        for (let i = 0; i < 6; i++) {
            const node = cc.instantiate(this.orderPrefab);
            this.orderContainer.addChild(node);
            node.getComponent(BossOrderItem).init(i);
        }
        const tblKeys = Object.keys(GameDataManager.s_instance.getConfigPool().getAllBossOrderRewardTbl());
        const maxActivity = GameDef.BossOrderConfig.Count * GameDef.BossOrderConfig.Activity;
        const Tbls = GameDataManager.s_instance.getConfigPool().getAllBossOrderRewardTbl();
        for (let i = 0; i < tblKeys.length; i++) {
            const node = cc.instantiate(this.activityRewardPrefab);
            this.activityContentNode.addChild(node);
            const tbl: BossOrderRewardTbl = Tbls[Object.keys(Tbls)[i]];
            const progress = tbl.Activity / maxActivity;
            node.x = 740 * progress - 370;
            node.getComponent(ActivityReward).init(i);
        }
        const buff = BuffHelper.getBossOrderBuff();
        this.coinLabel.string = `X${(GameDef.OrderCoefficient.Coin[OrderType.BossOrder] + buff).toFixed(1)}`;
        this.throphyLabel.string = `X${(GameDef.OrderCoefficient.Trophy[OrderType.BossOrder] + buff).toFixed(1)}`;
        this.refBossOrder();
        this.refNews();
    }

    onHide() {

    }

    @message(EventName.refNewBossOrder)
    refBossOrder() {
        this.remainLabel.string = NewBossOrderManager.s_instance.getRemainCanComplete().toString();

        const activity = NewBossOrderManager.s_instance.getActivity();
        this.activityLabel.string = activity.toString();
        this.activityProgressMask.width = 740 * (activity / (GameDef.BossOrderConfig.Count * GameDef.BossOrderConfig.Activity));
    }

    refNews() {
        // const newsLabel = this.NewsLabelsParentNode.children.map(node => node.getComponent(cc.Label));
        // const NewsText = NewsManager.s_instance.getNewsText();
        // newsLabel.forEach(label => label.string = NewsText);
        // const duration = NewsText.length / 2;
        // const plusDistance = 600;
        // newsLabel[0].node.x = newsLabel[0].node.width / 2 + plusDistance;
        // newsLabel[1].node.x = newsLabel[0].node.width / 2 + plusDistance + 100;
        // const Tween1 = cc.tween(newsLabel[0].node).by(duration, { x: -newsLabel[0].node.width - plusDistance * 2 }).call(() => {
        //     newsLabel[0].node.x = newsLabel[0].node.width / 2 + plusDistance;
        // });
        // const Tween2 = cc.tween(newsLabel[1].node).by(duration, { x: -newsLabel[1].node.width - plusDistance * 2 }).call(() => {
        //     newsLabel[1].node.x = newsLabel[1].node.width / 2 + plusDistance + 100;
        // });
        // this.scheduleOnce(() => {
        //     cc.tween(newsLabel[0].node).repeatForever(Tween1).start();
        // }, 0.1)
        // this.scheduleOnce(() => {
        //     cc.tween(newsLabel[1].node).repeatForever(Tween2).start();
        // }, duration / 2 + 0.1)
    }
}
