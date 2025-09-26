import EventName from "../../../Scripts/Config/EventName";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import RecruitActivityHelper from "../../../Scripts/Helper/Activitys/RecruitActivityHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import RecruitActivityRewardItem from "./RecruitActivityRewardItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RecruitActivityReward extends BaseComp {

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
        const isShow = RecruitActivityHelper.s_instance.isShowActivity()
        this.node.active = isShow;
        if (!isShow) return;
        this.originWidth = this.pointProgressMask.width;
        const tbls = RecruitActivityHelper.s_instance.getRecruitRewardTbls();
        const maxPoint = tbls[tbls.length - 1].Count;
        tbls.sort((a, b) => a.Count - b.Count);
        this.maxPointLabel.string = "/" + maxPoint.toString();
        this.ItemsContainer.removeAllChildren();
        tbls.forEach(tbl => {
            const item = cc.instantiate(this.ItemPrefab);
            item.getComponent(RecruitActivityRewardItem).setData(tbl);
            item.x = this.ItemsContainer.width * (tbl.Count / maxPoint);
            this.ItemsContainer.addChild(item);
        })
        this.refresh();
    }

    @message(EventName.refreshRecruitReward)
    refresh() {
        const isShow = RecruitActivityHelper.s_instance.isShowActivity()
        if (!isShow) return;
        const tbls = RecruitActivityHelper.s_instance.getRecruitRewardTbls();
        const curentPoint = RecruitActivityHelper.s_instance.getRecruitCount();
        const maxPoint = tbls[tbls.length - 1].Count;
        this.currentPointLabel.string = curentPoint.toString();
        this.pointProgressMask.width = curentPoint / maxPoint * this.originWidth;
    }

}
