import NewbieTaskDetailListUtem from "../../Scripts/Components/UI/Mission/NewbieTaskDetailListUtem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { LvMissionData } from "../../Scripts/DataManager/MissionManager";
import NewbieTaskManager from "../../Scripts/DataManager/NewbieTaskManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;
enum TaskState {
    finished,
    unfinished,
    recieved,
}
@ccclass
@menu("Window/NewbieTaskDetailWindow")
export default class NewbieTaskDetailWindow extends BaseWindow {

    @property(cc.Prefab) NewbieTaskDetailPrefab: cc.Prefab = null;
    @property(cc.Node) scrollView: cc.Node = null;
    @property(cc.Node) NewbieTaskContentNode: cc.Node = null;


    private missionNodeMap: Map<number, cc.Node>;
    private scrollOptimizer: ScrollOptimizer;
    private lists: NewbieTaskDetailListUtem[] = [];

    onShown(args?: any[]) {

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
    @message(EventName.refNewbieTask)
    initOnLoad() {
        const newbieTaskDatas: LvMissionData[] = NewbieTaskManager.s_instance.getNewbieTaskStates();
        this.missionNodeMap = new Map();

        const newbieTaskDataGroups: { [DemandType: number]: LvMissionData[] } = {}//同类型的任务只显示一个，显示第一个未获得奖励的任务或最后一个已获得奖励的任务
        newbieTaskDatas.forEach(item => {//分类
            let DemandType = GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(item.id).DemandType
            if (!newbieTaskDataGroups[DemandType]) {
                newbieTaskDataGroups[DemandType] = [];
            }
            newbieTaskDataGroups[DemandType].push(item);
        })
        const newbieTask: LvMissionData[] = []
        Object.keys(newbieTaskDataGroups).forEach(
            key => {
                newbieTaskDataGroups[Number(key)].sort((a, b) => {//排序
                    return a.demand - b.demand
                })
                let task = newbieTaskDataGroups[Number(key)][newbieTaskDataGroups[Number(key)].length - 1];
                for (let item of newbieTaskDataGroups[Number(key)]) {//第一个拿奖励的任务
                    if (!item.isGet) {
                        task = item;
                        break;
                    }
                }
                newbieTask.push(task)
            })
        let sort: LvMissionData[] = Object.assign([], newbieTask).sort((a: LvMissionData, b: LvMissionData) => {
            let ret = this.getState(a) - this.getState(b)
            if (ret !== 0) return ret;

            let tbla = GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(a.id);
            let tblb = GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(b.id);
            if (tbla.DemandType !== tblb.DemandType) {
                return tbla.DemandType - tblb.DemandType
            }
            else {
                return tbla.id - tblb.id;
            }
        });
        let self = this;
        this.lists.forEach(item => item.node.active = false)
        function* getGenerator() {
            for (let idx in sort) {
                let data = sort[idx]
                let node: cc.Node;
                if (self.lists[idx]) {
                    node = self.lists[idx].node;
                } else {
                    self.lists[idx] = cc.instantiate(self.NewbieTaskDetailPrefab).getComponent(NewbieTaskDetailListUtem)
                    node = self.lists[idx].node;
                    node.parent = self.NewbieTaskContentNode
                }
                node.active = true
                node.getComponent(NewbieTaskDetailListUtem).init(data.id);
                node.name = data.id.toString();
                self.missionNodeMap.set(data.id, node);
                yield;
            }
        }
        this._frameLoad(getGenerator(), 1);
        if (!this.scrollOptimizer) {
            this.scrollOptimizer = new ScrollOptimizer(this.scrollView);
        }
    }

    listItemSort(a: LvMissionData, b: LvMissionData) {

    }
    onHide() {
        cc.v2()
    }

    onCloseBtnclick() {
        WindowHelper.s_instance.closeWnd(WindowName.NewbieTaskDetailWindow);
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
