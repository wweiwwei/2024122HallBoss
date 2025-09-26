import NewYearTaskListItem from "../../Scripts/Components/UI/NewYear/NewYearTaskListItem";
import EventName from "../../Scripts/Config/EventName";
import BanquetManager from "../../Scripts/DataManager/BanquetManager";
import MissionManager, { MissionType, LvMissionDataHelper, MissionState } from "../../Scripts/DataManager/MissionManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;
@ccclass
export default class BanquetTaskWindow extends BaseWindow {
    @property(cc.Prefab) listItemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Label) timeLab: cc.Label = null;
    @property(cc.Toggle) toggleList: cc.Toggle[] = [];

    private curToggle: number = 0;//0代表第一天
    private maxToggle: number = 0;
    private compList: NewYearTaskListItem[] = [];
    onShown(args: [options?: { defaultDay?: number }]) {
        this.maxToggle = Math.min(7, BanquetManager.s_instance.getNowActivityDay()) - 1
        this.curToggle = args[0]?.defaultDay || this.maxToggle;
        this.onToggleEvent(this.toggleList[this.curToggle], this.curToggle);
    }
    onHide() {
    }
    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.BanquetTaskWindow);
    }
    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["activity"]);
    }
    onToggleEvent(toggle: cc.Toggle, data) {
        this.toggleList.forEach((comp, idx) => comp.node.getChildByName('img_common_unlock').active = !(comp.interactable = idx <= this.maxToggle))
        this.curToggle = Number(data);
        this.toggleList[this.curToggle].check()
        this.refTaskList()
        this.refTaskRed()
        MissionManager.s_instance.updateMissionProgress(MissionType.BANQUET_SIGN_IN, 0, 1);
    }
    @message([EventName.refBanquetTaskState])
    refTaskList() {
        let taskList = BanquetManager.s_instance.getMissionListByDay(this.curToggle + 1)
        this.compList.forEach(comp => comp.node.active = false)
        taskList.forEach((task, idx) => {
            if (!this.compList[idx]) {
                let nd = cc.instantiate(this.listItemPrefab)
                nd.parent = this.contentNode
                this.compList[idx] = nd.getComponent(NewYearTaskListItem)
            }
            this.compList[idx].node.active = true;
            this.compList[idx].initWithBanquet(task)
        })
        this.refTaskRed()
    }

    refTaskRed() {
        this.toggleList.forEach((comp, idx) => {
            comp.node.getChildByName('redTip').active = false
            if (idx <= this.maxToggle) {
                let taskList = BanquetManager.s_instance.getMissionListByDay(idx + 1)
                comp.node.getChildByName('redTip').active = taskList.some(task => LvMissionDataHelper.getState(task) === MissionState.FINISH)
            }
        })
    }
}