import BaseComp from "../../Framework/UI/BaseComp";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceData from "../Data/RaceData";
import RaceDefendSelectIconItem from "./RaceDefendSelectIconItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceDefendSelect extends BaseComp {
    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Node)
    ScrollNode: cc.Node = null;

    private selectFunc: (EmployeeUniqueId: number) => void;
    private SelectItems: RaceDefendSelectIconItem[] = [];
    private caveId: number;

    init(caveId: number, selectFunc: (EmployeeUniqueId: number) => void) {
        this.caveId = caveId;
        this.container.removeAllChildren();
        this.selectFunc = selectFunc;
        const employeeList = RaceData.s_instance.getManager("Employee").getEmployeeList();
        employeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
        const EmployeeCount = employeeList.length;
        for (let i = 0; i < EmployeeCount; ++i) {
            const expData = employeeList[i];
            const node = cc.instantiate(this.itemPrefab);
            const comp = node.getComponent(RaceDefendSelectIconItem);
            this.SelectItems.push(comp);
            comp.init(expData);
            this.container.addChild(node);

            let btn = node.addComponent(cc.Button);
            btn.transition = cc.Button.Transition.SCALE;
            btn.zoomScale = 0.9;
            if (this.selectFunc) {
                node.on(cc.Node.EventType.TOUCH_END, () => {
                    this.selectFunc(expData.getUniqueId());
                }, this)
            }
        }
    }

    refState(currentSelect: number[]) {
        const otherInGuard = RaceData.s_instance.getManager("Cave").getAllOtherCaveEmployeeInGuard(this.caveId);
        const currentGuardSet = new Set(currentSelect);
        this.SelectItems.forEach(comp => {
            const expData = comp.getExpData();
            comp.setDefendNode(otherInGuard.has(expData.getUniqueId()));
            comp.setCheckNode(currentGuardSet.has(expData.getUniqueId()));
        })
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.ScrollNode);
    }


}