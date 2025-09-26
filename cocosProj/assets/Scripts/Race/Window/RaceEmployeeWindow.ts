import { message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import Global from "../../Utils/Global";
import RaceEmployeeListItem from "../Components/RaceEmployeeListItem";
import RaceData from "../Data/RaceData";
import { RaceEmployeeExp } from "../Data/RaceEmployeeManager";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceEmployeeWindow extends BaseWindow {

    @property(cc.Node)
    EmployeeContent: cc.Node = null;

    @property(cc.Prefab)
    EmployeeListItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    private EmployeeListItemMap: Map<number, cc.Node> = new Map();
    private listCount: number;
    private nodePool: cc.NodePool = new cc.NodePool();
    private employeeList: RaceEmployeeExp[];

    onShown(args?: any[]) {
        this.nodePool = new cc.NodePool();
        for (let i = 0; i < 7; i++) {
            const node = cc.instantiate(this.EmployeeListItemPrefab);
            this.nodePool.put(node);
        }
        this.refresh();
        this.scrollNode.on("scrolling", this.refList, this);
        if (Global.s_instance.RaceEmployeeCursor > 0) {
            this.scheduleOnce(() => {
                this.EmployeeContent.y = Global.s_instance.RaceEmployeeCursor;
                this.refList();
            }, 0)
        }
    }

    @message(RaceEventName.reInitEmployeeWindow)
    refInit() {
        this.EmployeeListItemMap = new Map();
        this.nodePool = new cc.NodePool();
        for (let i = 0; i < 7; i++) {
            const node = cc.instantiate(this.EmployeeListItemPrefab);
            this.nodePool.put(node);
        }
        this.EmployeeContent.children.forEach(node => node.destroy());
        this.EmployeeContent.y = 542.5;
        this.refresh();
    }

    refresh() {
        const employeeOrigin = RaceData.s_instance.getManager("Employee").getEmployeeList();
        const employee = employeeOrigin.sort((a, b) => {
            // const atbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(a.getId());
            // const btbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(b.getId());
            return b.getBattlePoint() - a.getBattlePoint();
        })
        this.employeeList = employee;

        const EmployeeCount = employeeOrigin.length;
        this.listCount = EmployeeCount;
        this.EmployeeContent.height = 50 + 225 * EmployeeCount;
        this.refList();
    }

    refList() {
        const y = this.EmployeeContent.y;
        let depth = Math.round((y - 600) / 225);
        if (depth > this.listCount - 6) depth = this.listCount - 6;
        if (depth < 0) depth = 0;

        this.EmployeeListItemMap.forEach((node, key) => {
            if (key < depth || key >= depth + 6) {
                this.nodePool.put(node);
                this.EmployeeListItemMap.delete(key);
            }
        })
        for (let i = depth; i < depth + 6; i++) {
            const ListNode = this.EmployeeListItemMap.get(i);
            if (!ListNode) {
                const expData = this.employeeList[i];
                if (expData) {
                    const node = this.nodePool.get();
                    this.EmployeeListItemMap.set(i, node);
                    node.getComponent(RaceEmployeeListItem).init(expData.getUniqueId());
                    this.EmployeeContent.addChild(node);
                    node.x = 10;
                    node.y = -225 * i - 122.5;
                }
            }
        }
    }

    onHide() {
        Global.s_instance.RaceEmployeeCursor = this.EmployeeContent.y;
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceEmployee);
    }

}