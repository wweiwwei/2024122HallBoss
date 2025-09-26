import BattleSelectIconItem from "../../Components/UI/BattleSelectIconItem";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceData from "../Data/RaceData";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceBattleSelect extends BaseComp {
	@property(cc.Prefab)
	itemPrefab: cc.Prefab = null;

	@property(cc.Node)
	container: cc.Node = null;

	@property(cc.Node)
	ScrollNode: cc.Node = null;

	private SelectItems: BattleSelectIconItem[] = [];
	private SelectedEmployeeList: number[] = [];

	init(defaultSelected?: number[]) {
		this.container.removeAllChildren();
		const employeeList = RaceData.s_instance
			.getManager("Employee")
			.getEmployeeList();
		employeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const EmployeeCount = employeeList.length;
		const capacity = RaceData.s_instance
			.getManager("Facility")
			.getDormitoryCapacity();
		const staff = Math.min(capacity, EmployeeCount);
		let uniqueList = employeeList.map((item) => item.getUniqueId());
		if (defaultSelected) {
			for (let i = 0; i < defaultSelected.length; i++) {
				if (this.SelectedEmployeeList.length < staff) {
					if (uniqueList.includes(defaultSelected[i])) {
						this.SelectedEmployeeList.push(defaultSelected[i]);
					}
				}
			}
		} else {
			for (let i = 0; i < staff; i++) {
				this.SelectedEmployeeList.push(employeeList[i].getUniqueId());
			}
		}

		const initIcon = (i: number) => {
			const expData = employeeList[i];
			const node = cc.instantiate(this.itemPrefab);
			const comp = node.getComponent(BattleSelectIconItem);
			this.SelectItems.push(comp);
			comp.init(expData);
			if (this.SelectedEmployeeList.indexOf(expData.getUniqueId()) > -1) {
				comp.setCheckNode(true);
			}
			this.container.addChild(node);

			let btn = node.addComponent(cc.Button);
			btn.transition = cc.Button.Transition.SCALE;
			btn.zoomScale = 0.9;
			node.on(
				cc.Node.EventType.TOUCH_END,
				() => {
					const comp = node.getComponent(BattleSelectIconItem);
					const uid = comp.getExpData().getUniqueId();
					const index = this.SelectedEmployeeList.indexOf(uid);
					if (index > -1) {
						this.SelectedEmployeeList.splice(index, 1);
						comp.setCheckNode(false);
					} else {
						if (this.SelectedEmployeeList.length >= capacity) {
							ToastHelper.showTip(
								MultilingualAllCode.Global.toasttip.racecounttip
							);
						} else {
							comp.setCheckNode(true);
							this.SelectedEmployeeList.push(uid);
						}
					}
				},
				this
			);
		};
		function* getGenerator() {
			for (let i = 0; i < EmployeeCount; ++i) {
				initIcon(i);
				yield;
			}
		}
		this._frameLoad(getGenerator(), 1);
	}

	getSelectedList() {
		return this.SelectedEmployeeList;
	}

	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		this.ScrollOptimizer = new ScrollOptimizer(this.ScrollNode);
	}
}
