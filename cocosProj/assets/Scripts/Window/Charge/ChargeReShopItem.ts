import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import ReShopHelper, { ReshopDaySatate } from "../../../Scripts/Helper/ReShopHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import Logger from "../../../Scripts/Utils/Logger";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ChargeReShopItem extends BaseComp {

    @property(cc.Label)
    dayLabel: cc.Label = null;

    @property(cc.Node)
    itemContainer: cc.Node = null;

    @property([cc.Node])
    btns: cc.Node[] = [];

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    private pakageId: number;
    private day: number;

    init(pakageId: number, day: number) {
        this.pakageId = pakageId;
        this.day = day;
        const tbls = ReShopHelper.s_instance.getReshopTables(this.pakageId);
        const tbl = tbls.filter(t => t.Day === this.day)[0];
        if (tbl.Items.length % 2 !== 0) {
            Logger.error("reshoptbl", `check ${tbl.id} items`);
        }
        for (let i = 0; i < tbl.Items.length; i += 2) {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(tbl.Items[i], tbl.Items[i + 1], false);
            this.itemContainer.addChild(item);
        }
        this.dayLabel.string = tbl.DayText;
        this.refresh();
    }

    @message(EventName.refreshReShop)
    refresh() {
        this.btns.forEach(n => n.active = false);
        const state = ReShopHelper.s_instance.getDayState(this.pakageId, this.day);
        this.btns[state].active = true;
    }

    @CLICKLOCK(1, false)
    handleRewardClick() {
        const state = ReShopHelper.s_instance.getDayState(this.pakageId, this.day);
        if (state === ReshopDaySatate.canGet) {
            ReShopHelper.s_instance.obtainReward(this.pakageId, this.day);
        } else if (state === ReshopDaySatate.canNotGet) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ChargeReShopTip1);
        } else if (state === ReshopDaySatate.hasGet) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ChargeReShopTip2);
        }
    }

}
