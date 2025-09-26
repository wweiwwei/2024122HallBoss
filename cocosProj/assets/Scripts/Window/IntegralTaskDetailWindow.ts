import NewYearTaskListItem from "../../Scripts/Components/UI/NewYear/NewYearTaskListItem";
import EventName from "../../Scripts/Config/EventName";
import IntegralChestManager from "../../Scripts/DataManager/IntegralChestManager";
import { LvMissionData } from "../../Scripts/DataManager/MissionManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

enum TaskState {
    finished,
    unfinished,
    recieved,
}
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/IntegralTaskDetailWindow")
export default class IntegralTaskDetailWindow extends BaseWindow {

    @property(cc.Prefab) listItemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) contentNode: cc.Node = null;

    private compList: NewYearTaskListItem[] = [];
    onShown(args?: any[]) {
        this.refTaskList()
    }

    onHide() {
    }
    getState(data: LvMissionData): TaskState {
        if (data.isGet) {
            return TaskState.recieved
        }
        if (data.demand <= data.progress) {
            return TaskState.finished
        }
        return TaskState.unfinished;
    }
    @message([EventName.refIntegralTask])
    refTaskList() {
        let taskList = IntegralChestManager.s_instance.getMissionList()
        this.compList.forEach(comp => comp.node.active = false)
        taskList.sort((a, b) => {
            let ret = this.getState(a) - this.getState(b)
            if (ret !== 0) return ret;
            return a.id - b.id
        }).forEach((task, idx) => {
            if (!this.compList[idx]) {
                let nd = cc.instantiate(this.listItemPrefab)
                nd.parent = this.contentNode
                this.compList[idx] = nd.getComponent(NewYearTaskListItem)
            }
            this.compList[idx].node.active = true;
            this.compList[idx].initWithIntegral(task)
        })
    }
    popUp(showFunc?: Function) {
        let node = this.node.children[0];
        node.scaleY = 1;
        let y = -cc.winSize.height / 2 + 350
        cc.tween(node)
            .to(0.15, { scaleY: 1.02, y }, { easing: 'sineInOut' })
            .to(0.07, { scaleY: 0.95, y }, { easing: 'sineInOut' })
            .to(0.07, { scaleY: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();
    }

    popDown(closeFunc: Function) {
        let node = this.node.children[0];
        cc.tween(node)
            .to(0.07, { scaleY: 1.02 }, { easing: 'sineInOut' })
            .by(0.15, { y: -(cc.winSize.height / 2 + 350) }, { easing: 'sineInOut' })
            .call(closeFunc)
            .call(() => { this.onHide() })
            .start();
    }
}
