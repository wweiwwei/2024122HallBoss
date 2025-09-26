import EventName from "../../../Scripts/Config/EventName";
import GameDef from "../../../Scripts/Config/GameDef";
import KnapsackManager from "../../../Scripts/DataManager/KnapsackManager";
import NewPlayerSevenDayManager from "../../../Scripts/DataManager/NewPlayerSevenDayManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import { NewPlayerSevenDayRewardTbl } from "../../../Scripts/tblDataManager/NewPlayerSevenDayRewardTbl";
import NewPlayerSevenDayProgressItem from "./NewPlayerSevenDayProgressItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerSevenDayProgress extends BaseComp {

    @property(cc.Node)
    ItemsContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    pointProgressMask: cc.Node = null;

    private originWidth = null;
    private maxPoint: number;

    initOnLoad(): void {
        this.originWidth = this.pointProgressMask.width;
        const tbls: NewPlayerSevenDayRewardTbl[] = NewPlayerSevenDayManager.s_instance.getPointRewardTbls();
        this.maxPoint = Math.max(...tbls.map(t => t.PointRequire));
        this.ItemsContainer.removeAllChildren();
        tbls.forEach(tbl => {
            const item = cc.instantiate(this.ItemPrefab);
            item.getComponent(NewPlayerSevenDayProgressItem).setData(tbl);
            this.ItemsContainer.addChild(item);
            item.x = this.ItemsContainer.width * (tbl.PointRequire / this.maxPoint);
        })
        this.refresh();
    }

    @message(EventName.refStorage)
    refresh() {
        const currentPoint = KnapsackManager.s_instance.getGoodsById(GameDef.NewPlayerSevenDayPointItemId);
        this.pointProgressMask.width = currentPoint / this.maxPoint * this.originWidth;
    }

}