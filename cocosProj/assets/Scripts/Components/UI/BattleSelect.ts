import EmployeeManager from "../../DataManager/EmployeeManager";
import NewRadarManager from "../../DataManager/Radar/NewRadarManager";
import BaseComp from "../../Framework/UI/BaseComp";
import DataHelper from "../../Helper/DataHelper";
import ToastHelper from "../../Helper/ToastHelper";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import BattleSelectIconItem from "./BattleSelectIconItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class BattleSelect extends BaseComp {
	@property(cc.Prefab)
	itemPrefab: cc.Prefab = null;

	@property(cc.Node)
	container: cc.Node = null;

	@property(cc.Node)
	ScrollNode: cc.Node = null;

	private SelectItems: BattleSelectIconItem[] = [];
	private SelectedEmployeeList: number[] = [];

	private employeeIdList: number[] = [];
	private staffLimit: number;
	private selectedChangeCallBack: Function = null;
	private isRadar: boolean = false
	/**
	 * 
	 * @param staffLimit 
	 * @param defaultSelected 
	 * @param cb 
	 * @param form 来自哪个地方(如来自编辑阵容 这里面的item可以长按换位)
	 */
	init(staffLimit: number, defaultSelected?: number[], cb?: Function, isRadar: boolean = false) {
		this.isRadar = isRadar
		this.container.removeAllChildren();
		this.staffLimit = staffLimit;
		this.selectedChangeCallBack = cb;
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		employeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const EmployeeCount = employeeList.length;
		const staff = Math.min(this.staffLimit, EmployeeCount);
		employeeList.forEach((item) => {
			this.employeeIdList.push(item.getUniqueId());
		});
		if (!isRadar) {
			for (let i = 0; i < staff; i++) {
				this.SelectedEmployeeList.push(employeeList[i].getUniqueId());
			}
			if (defaultSelected) {
				let defaults = [];
				const has = (id: number) => {
					for (let item of employeeList) {
						if (item.getUniqueId() === id) {
							return true;
						}
					}
					return false;
				};
				for (let id of defaultSelected) {
					if (has(id) && defaults.length < this.staffLimit) {
						defaults.push(id);
					}
				}
				this.SelectedEmployeeList = defaults;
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
			const uid = comp.getExpData().getUniqueId();
			if (NewRadarManager.s_instance.ckeckRepeat(uid) && this.isRadar) {
				if (node.getChildByName("tipsTxt"))
					node.getChildByName("tipsTxt").active = true
				else {
					node.getChildByName("tipsTxt").active = false
				}
			}
			node.on(
				cc.Node.EventType.TOUCH_END,
				() => {
					const comp = node.getComponent(BattleSelectIconItem);
					const uid = comp.getExpData().getUniqueId();
					const index = this.SelectedEmployeeList.indexOf(uid);
					if (NewRadarManager.s_instance.ckeckRepeat(uid) && isRadar) {
						ToastHelper.showTip("该员工已派遣")
						if (node.getChildByName("tipsTxt"))
							node.getChildByName("tipsTxt").active = true
						return
					}
					console.log("点击员工")
					if (index > -1) {
						this.SelectedEmployeeList.splice(index, 1);
						// comp.setCheckNode(false);
						this.refSelectedOrder();
					} else {
						if (this.SelectedEmployeeList.length >= this.staffLimit) {
							ToastHelper.showTip(
								MultilingualAllCode.Global.common_tip.count_limit
							);
						} else {
							// comp.setCheckNode(true);
							this.SelectedEmployeeList.push(uid);
							this.refSelectedOrder();
						}
					}
				},
				this
			);
		};
		let self = this;
		function* getGenerator() {
			for (let i = 0; i < EmployeeCount; ++i) {
				initIcon(i);
				yield;
			}
			self.refSelectedOrder();
		}
		this._frameLoad(getGenerator(), 1);
	}

	public setSelectedList(data): void {
		this.SelectedEmployeeList = data
	}
	public getSelectedList() {
		return this.SelectedEmployeeList;
	}

	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		this.ScrollOptimizer = new ScrollOptimizer(this.ScrollNode);
	}

	private refSelectedOrder(): void {
		this.SelectItems.forEach((item) => {
			const uid = item.getExpData().getUniqueId();
			const index = this.SelectedEmployeeList.indexOf(uid);
			if (index > -1) {
				item.setSelectedOrder(true, String(index + 1));
				item.getComponent(BattleSelectIconItem).setCheckNode(true);
			} else {
				item.setSelectedOrder(false);
				item.getComponent(BattleSelectIconItem).setCheckNode(false);
			}
			if (NewRadarManager.s_instance.ckeckRepeat(uid) && this.isRadar) {
				if (item.node.getChildByName("tipsTxt"))
					item.node.getChildByName("tipsTxt").active = true
				else
					item.node.getChildByName("tipsTxt").active = false
			}
		});

		if (this.selectedChangeCallBack) {
			this.selectedChangeCallBack();
		}
	}

	public autoFillup() {
		let unSelected: number[] = this.employeeIdList.filter((item) => {
			return !this.SelectedEmployeeList.includes(item);
		});
		for (
			let i = this.SelectedEmployeeList.length;
			i < this.staffLimit && unSelected.length > 0;
			i++
		) {
			this.SelectedEmployeeList.push(unSelected.shift());
		}
		this.refSelectedOrder();
	}
}
