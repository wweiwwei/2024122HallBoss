import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import FormulaManager from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import VideoRewardHelper from "../../Scripts/Helper/VideoRewardHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { VideoRewardTbl } from "../../Scripts/tblDataManager/VideoRewardTbl";
import UIHelper from "../../Scripts/Utils/UIHelper";
import { RewardData } from "./CongratulationWindow";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RewardEmployeeWindow")
export default class RewardEmployeeWindow extends BaseWindow {

    @property(cc.Node)
    EmployeeContainer: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Node)
    RewardContainer: cc.Node = null;

    @property(cc.Prefab)
    RewardItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    GetBtn: cc.Node = null;

    @property(SkillListItem)
    SkillItem: SkillListItem = null;

    @property(cc.Label)
    SkillName: cc.Label = null;

    @property(cc.Label)
    SkillDescription: cc.Label = null;

    @property(cc.Node)
    SkillNode: cc.Node = null;

    @property(cc.Sprite)
    QualitySp: cc.Sprite = null;

    @property(cc.Label)
    NameLabel: cc.Label = null;

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    private rewardId: number;
    private tbl: VideoRewardTbl;

    onShown(args?: any[]) {
        this.rewardId = args[0];
        const tbl = GameDataManager.s_instance.getConfigPool().getVideoRewardTblById(this.rewardId);
        this.tbl = tbl;
        const EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.tbl.Employee);
        this.QualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(this.tbl.Employee);
        this.NameLabel.string = EmployeeTbl.Name;
        this.SkillNode.active = EmployeeTbl.SpecialSkill[0] > 0;
        if (EmployeeTbl.SpecialSkill[0] > 0) {
            this.SkillItem.init(EmployeeTbl.SpecialSkill[0]);
            const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(EmployeeTbl.SpecialSkill[0]);
            this.SkillName.string = skillTbl.Name;
            this.SkillDescription.string = UIHelper.getSkillDesc(skillTbl);
        }
        const EmployeeNode = cc.instantiate(this.EmployeePrefab);
        this.EmployeeContainer.addChild(EmployeeNode);
        EmployeeNode.getComponent(Employee).init(this.tbl.Employee);
        for (let i = 0; i < tbl.Reward.length; i += 2) {
            const itemNode = cc.instantiate(this.ItemPrefab);
            if (tbl.Reward[i] === 0) {
                itemNode.getComponent(KnapsackListItem).init(tbl.Reward[i], tbl.Reward[i + 1] * FormulaManager.s_instance.getMostExpensivePrice(), false);
            } else {
                itemNode.getComponent(KnapsackListItem).init(tbl.Reward[i], tbl.Reward[i + 1], false);
            }
            this.ItemContainer.addChild(itemNode);
        }
        const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
        this.GetBtn.getComponent(cc.Button).interactable = data.point >= tbl.Point;
    }

    onHide() {

    }

    @CLICKLOCK(1)
    getRewardClicked() {
        const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
        if (data.PointGet.indexOf(this.tbl.id) > -1) return;
        let rewardList: RewardData[] = [];
        for (let i = 0; i < this.tbl.Reward.length; i += 2) {
            if (this.tbl.Reward[i] === 0) {
                rewardList.push(new RewardData(this.tbl.Reward[i], this.tbl.Reward[i + 1] * FormulaManager.s_instance.getMostExpensivePrice()));
            } else {
                rewardList.push(new RewardData(this.tbl.Reward[i], this.tbl.Reward[i + 1]));
            }
        }
        const EmployeeId = this.tbl.Employee;
        VideoRewardHelper.s_instance.obtainVideoReward(this.tbl.id);
        WindowHelper.s_instance.closeWnd(WindowName.RewardEmployee, () => {
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                EmployeeManager.s_instance.addEmployeeById(EmployeeId, true);
            }, [{ reward: rewardList }]);
        })
    }

}
