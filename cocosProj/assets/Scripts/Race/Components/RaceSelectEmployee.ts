import { EmployeeWorkingState } from "../../DataManager/EmployeeManager";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceData from "../Data/RaceData";
import RaceSelectIconItem from "./RaceSelectIconItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/SelectEmployee")
export default class SelectEmployee extends BaseComp {
    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Node)
    ScrollNode: cc.Node = null;

    private selectFunc: (EmployeeUniqueId: number) => void;
    private closeFunc: Function;
    private SelectItems: RaceSelectIconItem[] = [];

    popUp(showFunc?: Function) {
        let node = this.node.children[0];
        node.scaleY = 1;
        let y = -cc.winSize.height / 2
        cc.tween(node)
            .to(0.2, { scaleY: 1.02, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 0.95, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();
    }

    popDown() {
        let node = this.node.children[0];
        cc.tween(node)
            .to(0.1, { scaleY: 1.02 }, { easing: 'sineInOut' })
            .by(0.2, { y: -cc.winSize.height / 2 }, { easing: 'sineInOut' })
            .call(() => {
                this.node.destroy();
            })
            .start();
        if (this.closeFunc) {
            this.closeFunc();
        }

    }

    init(selectFunc: (EmployeeUniqueId: number) => void, powerRequire: number, LvLimit: number, closeFunc?: Function) {
        this.container.removeAllChildren();
        this.selectFunc = selectFunc;
        this.closeFunc = closeFunc;
        const allWorking = RaceData.s_instance.getManager("Facility").getAllEmplyeeSlot();
        const WorkingEmployeeSet: Set<number> = new Set();
        const keys = Object.keys(allWorking);
        keys.forEach(key => {
            WorkingEmployeeSet.add(allWorking[key]);
        })
        const employeeList = RaceData.s_instance.getManager("Employee").getEmployeeList();
        employeeList.sort((a, b) => b.getEmployeeTbl().Quality - a.getEmployeeTbl().Quality);
        const EmployeeCount = employeeList.length;
        for (let i = 0; i < EmployeeCount; ++i) {
            const expData = employeeList[i];
            const node = cc.instantiate(this.itemPrefab);
            const comp = node.getComponent(RaceSelectIconItem);
            this.SelectItems.push(comp);
            comp.init(expData);
            if (WorkingEmployeeSet.has(expData.getUniqueId())) {
                comp.setState();
            }
            this.container.addChild(node);

            let btn = node.addComponent(cc.Button);
            btn.transition = cc.Button.Transition.SCALE;
            btn.zoomScale = 0.9;
            if (this.selectFunc) {
                node.on(cc.Node.EventType.TOUCH_END, () => {
                    if (comp.getExpData().getWorkingState() === EmployeeWorkingState.Relaxing || comp.getExpData().getWorkingState() === EmployeeWorkingState.Working) {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_2);
                    } else if (expData.getWorkingState() === EmployeeWorkingState.Exploring) {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_3);
                    } else if (expData.getPower().currentPower < powerRequire) {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_6);
                    } else if (expData.level + 1 < LvLimit) {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_7);
                    } else {
                        this.selectFunc(expData.getUniqueId());
                    }
                }, this)
            }
        }
        this.popUp();
    }

    refState() {
        const allWorking = RaceData.s_instance.getManager("Facility").getAllEmplyeeSlot();
        const WorkingEmployeeSet: Set<number> = new Set();
        const keys = Object.keys(allWorking);
        keys.forEach(key => {
            WorkingEmployeeSet.add(allWorking[key]);
        })
        this.SelectItems.forEach(comp => {
            const expData = comp.getExpData();
            comp.setState(WorkingEmployeeSet.has(expData.getUniqueId()));
        })
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.ScrollNode);
    }


}