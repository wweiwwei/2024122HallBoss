import EmployeeManager, { EmployeeWorkingState, EmployeeExp } from "../../DataManager/EmployeeManager";
import ExploreManager from "../../DataManager/ExploreManager";
import FacilityManager from "../../DataManager/FacilityManager";
import SalesStationManager from "../../DataManager/SalesStationManager";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import SelectIconItem from "../UI/SelectIconItem";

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

	private selectFunc: (EmployeeUniqueId: number, targetNode?: cc.Node) => void;
	private closeFunc: Function;
	private exploreItemUniqueId: number;
	private SelectItems: SelectIconItem[] = [];
	private bshowWeakGuide: boolean = false;

	private ExploreSelectFunc: (
		EmployeeUniqueIdlist: number[],
		targetNode?: cc.Node
	) => void;
	private SelectedEmployeeList: number[] = [];
	private staffLimit: number = 1;
	popUp(showFunc?: Function) {
		let node = this.node.children[0];
		node.scaleY = 1;
		let y = -cc.winSize.height / 2;
		cc.tween(node)
			.to(0.2, { scaleY: 1.02, y }, { easing: "sineInOut" })
			.to(0.1, { scaleY: 0.95, y }, { easing: "sineInOut" })
			.to(0.1, { scaleY: 1 }, { easing: "sineInOut" })
			.call(showFunc)
			.start();
	}

	popDown() {
		let node = this.node.children[0];
		cc.tween(node)
			.to(0.1, { scaleY: 1.02 }, { easing: "sineInOut" })
			.by(0.2, { y: -cc.winSize.height / 2 }, { easing: "sineInOut" })
			.call(() => {
				this.node.destroy();
			})
			.start();
		if (this.closeFunc) {
			this.closeFunc();
		}
	}
	closeWithoutAni() {
		if (this.closeFunc) {
			this.closeFunc();
		}
		this.node.destroy();
	}
	init(
		selectFunc: (EmployeeUniqueId: number) => void,
		powerRequire: number,
		LvLimit: number,
		closeFunc?: Function,
		exploreItemUniqueId = -1,
		WeakGuide = false
	) {
		this.container.removeAllChildren();
		this.bshowWeakGuide = WeakGuide;
		this.selectFunc = selectFunc;
		this.closeFunc = closeFunc;
		this.exploreItemUniqueId = exploreItemUniqueId;
		const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		const WorkingEmployeeMap: Map<number, number> = new Map();
		const keys = Object.keys(allWorking);
		keys.forEach((key) => {
			WorkingEmployeeMap.set(allWorking[key], Number(key));
		});
		const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		employeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const EmployeeCount = employeeList.length;
		const initIcon = (i: number) => {
			const expData = employeeList[i];
			const node = cc.instantiate(this.itemPrefab);
			const comp = node.getComponent(SelectIconItem);
			if (
				this.bshowWeakGuide &&
				expData.checkState(EmployeeWorkingState.Free)
			) {
				//第一个free的员工显示个弱引导
				comp.setWeakGuide(true);
				this.bshowWeakGuide = false;
			}
			this.SelectItems.push(comp);
			comp.init(expData);
			comp.setState(
				true,
				expData.getWorkingStateStr(expData.getWorkingState())
			);
			this.container.addChild(node);

			let btn = node.addComponent(cc.Button);
			btn.transition = cc.Button.Transition.SCALE;
			btn.zoomScale = 0.9;
			if (this.selectFunc) {
				node.on(
					cc.Node.EventType.TOUCH_END,
					() => {
						comp.setWeakGuide(false);
						let state = expData.getWorkingState();
						if (
							state === EmployeeWorkingState.Working ||
							state === EmployeeWorkingState.Relaxing ||
							state === EmployeeWorkingState.SalesStationWorking
						) {
							this.selectFunc(expData.getUniqueId());
						} else if (state === EmployeeWorkingState.Exploring) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_3
							);
						} else if (expData.getPower().currentPower < powerRequire) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_6
							);
						} else if (expData.level + 1 < LvLimit) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_7
							);
						} else {
							this.selectFunc(expData.getUniqueId());
						}
					},
					this
				);
			}
		};
		function* getGenerator() {
			for (let i = 0; i < EmployeeCount; ++i) {
				initIcon(i);
				yield;
			}
		}
		this.popUp();
		this._frameLoad(getGenerator(), 1);
	}

	ExploreInit(
		selectFunc: (EmployeeUniqueIdList: number[]) => void,
		powerRequire: number,
		LvLimit: number,
		maxStaffNum: number,
		closeFunc?: Function,
		selectedEmployeeList = []
	) {
		this.container.removeAllChildren();
		this.ExploreSelectFunc = selectFunc;
		this.closeFunc = closeFunc;
		this.SelectedEmployeeList = selectedEmployeeList;
		this.staffLimit = maxStaffNum;
		const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		const WorkingEmployeeMap: Map<number, number> = new Map();
		const keys = Object.keys(allWorking);
		keys.forEach((key) => {
			WorkingEmployeeMap.set(allWorking[key], Number(key));
		});
		const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		// if (expData.getWorkingState()) {
		// 	return
		// }

		employeeList.sort((a, b) => {
			if (a.currentPower !== b.currentPower) {
				//剩余心情值优先
				return b.currentPower - a.currentPower;
			}
			else if (b.level !== a.level) {
				//相同则比较等级
				return b.level - a.level;
			}
			else {
				return b.getId() - a.getId(); //相同则把同类员工放在一起
			}
		});

		let tempEmployeeExp: Array<EmployeeExp> = new Array()
		let exploringEmployeeExp: Array<EmployeeExp> = new Array()
		let employeeListFilter = employeeList.filter((element, index) => {
			if (EmployeeWorkingState.Exploring == element.getWorkingState()) {
				exploringEmployeeExp.push(element)
			}
			else if (element.level + 1 < LvLimit) {
				tempEmployeeExp.push(element)
			}
			else {
				return element
			}
		})
		tempEmployeeExp.forEach(element => {
			employeeListFilter.push(element)
		});
		exploringEmployeeExp.forEach(element => {
			employeeListFilter.push(element)
		})

		const EmployeeCount = employeeListFilter.length;
		const initIcon = (i: number) => {
			const expData = employeeListFilter[i];
			console.log("expData =", expData)
			const node = cc.instantiate(this.itemPrefab);
			const comp = node.getComponent(SelectIconItem);
			this.SelectItems.push(comp);
			comp.init(expData);
			comp.setState(
				true,
				expData.getWorkingStateStr(expData.getWorkingState())
			);
			this.container.addChild(node);

			let btn = node.addComponent(cc.Button);
			btn.transition = cc.Button.Transition.SCALE;
			btn.zoomScale = 0.9;
			if (this.ExploreSelectFunc) {
				node.on(
					cc.Node.EventType.TOUCH_END,
					() => {
						if (ExploringEmployee.includes(expData.getUniqueId())) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_3
							);
						} else if (expData.getPower().currentPower < powerRequire) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_6
							);
						} else if (expData.level + 1 < LvLimit) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_7
							);
						} else {
							this.ExploreStaffSelected(expData.getUniqueId());
						}
					},
					this
				);
				if (expData.getWorkingState() === EmployeeWorkingState.Exploring) {
					comp.setState(
						true,
						MultilingualAllCode.Global.employer_state.explore
					);
				} else if (expData.getPower().currentPower < powerRequire) {
					comp.setState(
						true,
						MultilingualAllCode.Global.common_tip.lack_energy
					);
				} else if (expData.level + 1 < LvLimit) {
					comp.setState(true, MultilingualAllCode.Global.common_tip.lack_lv);
				}
			}
		};
		function* getGenerator() {
			for (let i = 0; i < EmployeeCount; ++i) {
				initIcon(i);
				yield;
			}
		}
		this.popUp();
		this._frameLoad(getGenerator(), 1).then(() => {
			this.SelectItems.some((comp) => {
				if (comp.getExpData().getWorkingState() === EmployeeWorkingState.Free) {
					comp.setRecommend();
					return true;
				}
				return false;
			});
		});
	}

	public getExploreSelectedList() {
		return this.SelectedEmployeeList;
	}
	public ExploreStaffSelected(staffUniqueId: number) {
		if (
			!this.SelectedEmployeeList.includes(staffUniqueId) &&
			this.SelectedEmployeeList.length >= this.staffLimit
		) {
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.count_limit);
			return;
		}
		let index = this.SelectedEmployeeList.indexOf(staffUniqueId);
		if (index > -1) {
			this.SelectedEmployeeList.splice(index, 1);
		} else {
			this.SelectedEmployeeList.push(staffUniqueId);
		}

		this.refExploreSelectedOrder();
		this.ExploreSelectFunc(this.getExploreSelectedList());
	}

	private refExploreSelectedOrder(): void {
		this.SelectItems.forEach((item) => {
			const uid = item.getExpData().uniqueId;
			const index = this.SelectedEmployeeList.indexOf(uid);
			if (index > -1) {
				item.setSelectedOrder(true, String(index + 1));
			} else {
				item.setSelectedOrder(false);
			}
		});
	}

	refState() {
		const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		const WorkingEmployeeMap: Map<number, number> = new Map();
		const keys = Object.keys(allWorking);
		keys.forEach((key) => {
			WorkingEmployeeMap.set(allWorking[key], Number(key));
		});
		const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		const SalesStationEmployee =
			SalesStationManager.s_instance.getAllSalesStationEmployee();
		this.SelectItems.forEach((comp) => {
			const expData = comp.getExpData();
			comp.setState(
				true,
				expData.getWorkingStateStr(expData.getWorkingState())
			);
		});
	}

	ExploreRefState() {
		const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		const WorkingEmployeeMap: Map<number, number> = new Map();
		const keys = Object.keys(allWorking);
		keys.forEach((key) => {
			WorkingEmployeeMap.set(allWorking[key], Number(key));
		});
		const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		const SalesStationEmployee =
			SalesStationManager.s_instance.getAllSalesStationEmployee();
		this.SelectItems.forEach((comp, i) => {
			const employeeList = EmployeeManager.s_instance.getEmployeeList();
			const expData = employeeList[i];
			comp.setState(
				true,
				expData.getWorkingStateStr(expData.getWorkingState())
			);
		});
	}

	private itemList: SelectIconItem[] = [];

	/** 通用初始化 */
	commonInit(
		selectFunc: (employee: EmployeeExp, itemList: SelectIconItem[]) => void,
		initFunc: (employee: EmployeeExp, item: SelectIconItem) => void,
		option: {
			sortFunc?: (a: EmployeeExp, b: EmployeeExp) => number;
		} = {}
	) {
		const employeeList = EmployeeManager.s_instance.getEmployeeList();
		if (option.sortFunc) {
			employeeList.sort(option.sortFunc);
		} else {
			employeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		}
		const initIcon = (e: EmployeeExp) => {
			const node = cc.instantiate(this.itemPrefab);
			const comp = node.getComponent(SelectIconItem);
			this.itemList.push(comp);
			comp.init(e);
			initFunc(e, comp);
			this.container.addChild(node);
			node.on(cc.Node.EventType.TOUCH_END, () => {
				selectFunc(e, this.itemList);
			});
		};
		function* getGenerator() {
			for (let i = 0; i < employeeList.length; ++i) {
				initIcon(employeeList[i]);
				yield;
			}
		}
		this._frameLoad(getGenerator(), 1);
		this.popUp();
	}

	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		this.ScrollOptimizer = new ScrollOptimizer(this.ScrollNode);
	}
}
