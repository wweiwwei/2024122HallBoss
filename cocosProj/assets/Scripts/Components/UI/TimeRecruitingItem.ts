import EventName from "../../Config/EventName";
import PropertyManager from "../../DataManager/PropertyManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import WindowHelper from "../../Helper/WindowHelper";
import { RecruitMissionTbl } from "../../tblDataManager/RecruitMissionTbl";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TimeRecruitingItem extends cc.Component {
    @property(cc.Label) showLabel: cc.Label = null; // 第一阶段
    @property(cc.Label) countLabel: cc.Label = null;// 5/5
    @property(cc.Label) getLabel: cc.Label = null;// 5/5
    @property(cc.Node) KnapsackListItem: cc.Node = null; // 展示节点
    @property(cc.ProgressBar) progress: cc.ProgressBar = null; // 进度条
    @property(cc.Material) mats: cc.Material[] = [];    // 材质
    @property(cc.Node) redNode: cc.Node = null; // 红点
    @property(cc.Node) getNode: cc.Node = null;// 5/5
    @property(cc.Node) ShowIcon: cc.Node = null;// 5/5

    public tbl: RecruitMissionTbl = null;
    init(tbl: RecruitMissionTbl) {
        this.tbl = tbl;
        let sEmployeeCount = PropertyManager.s_instance.get("AccumulativeLevelSEmployee");
        this.showLabel.string = this.tbl.Text;
        this.countLabel.string = `${sEmployeeCount}/${this.tbl.Require}`;
        this.progress.progress = sEmployeeCount / this.tbl.Require;
        if (this.tbl.Reward[0] > 30000) {
            this.KnapsackListItem.getComponent(KnapsackListItem).init(this.tbl.Reward[0], this.tbl.Reward[1]);
            this.ShowIcon.active = false;
        } else {
            this.KnapsackListItem.active = false;
            this.ShowIcon.active = true;
        }
        this.redNode.active = false;
        this.getNode.getComponent(cc.Sprite).setMaterial(0, this.mats[1]);
        if (PropertyManager.s_instance.get("RecruitingData").GetCount.indexOf(tbl.id) == -1 && sEmployeeCount >= this.tbl.Require) {
            // 可以领取
            this.redNode.active = true;
            this.getNode.getComponent(cc.Sprite).setMaterial(0, this.mats[0]);
            this.getLabel.string = MultilingualAllCode.TimeRecruitingItem.text1;
        } else if (PropertyManager.s_instance.get("RecruitingData").GetCount.indexOf(tbl.id) == -1) {
            // 未领取
            this.getLabel.string = MultilingualAllCode.TimeRecruitingItem.text2;
        } else {
            // 已领取
            this.getLabel.string = MultilingualAllCode.TimeRecruitingItem.text3;
        }
    }

    showEmployeeHandle() {
        if (this.tbl.id == 2003) {
            WindowHelper.s_instance.openWnd("RewardFourEmployeeWindow", null, [this.tbl.Reward, false]);
        }
    }

    getHandle() {
        let data = PropertyManager.s_instance.get("RecruitingData");

        if (data.GetCount.indexOf(this.tbl.id) == -1 && this.redNode.active) {
            if (this.tbl.id == 2003) {
                WindowHelper.s_instance.openWnd("RewardFourEmployeeWindow", () => {
                    this.init(this.tbl);
                }, [this.tbl.Reward, true]);
            } else {
                let awardArr = [];
                awardArr.push({ id: this.tbl.Reward[0], count: this.tbl.Reward[1] });
                WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: awardArr }]);
                data.GetCount.push(this.tbl.id);
                PropertyManager.s_instance.set("RecruitingData", data);
                this.init(this.tbl);
            }
            Dispatcher.dispatchEvent(EventName.refTimeRecruit);
        }
    }
}
