
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import AncientTreeStarRewardItem, { AncientTreeStarRewardItemData } from "./AncientStarRewardItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class AncientTreeStarReward extends BaseComp {

    @property(cc.Node)
    ItemsContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Label)
    currentPointLabel: cc.Label = null;

    @property(cc.Label)
    maxPointLabel: cc.Label = null;

    @property(cc.Node)
    pointProgressMask: cc.Node = null;

    private originWidth = null;

    initOnLoad(): void {
        this.originWidth = this.pointProgressMask.width;
    }

    setData(datas: AncientTreeStarRewardItemData[], curentPoint: number, maxPoint: number) {
        this.currentPointLabel.string = curentPoint.toString();
        this.maxPointLabel.string = "/" + maxPoint.toString();
        this.pointProgressMask.width = curentPoint / maxPoint * this.originWidth;
        this.ItemsContainer.removeAllChildren();
        datas.forEach(data => {
            const item = cc.instantiate(this.ItemPrefab);
            item.getComponent(AncientTreeStarRewardItem).setData(data);
            item.x = this.ItemsContainer.width * (data.point / maxPoint);
            this.ItemsContainer.addChild(item);
        })
    }

}
