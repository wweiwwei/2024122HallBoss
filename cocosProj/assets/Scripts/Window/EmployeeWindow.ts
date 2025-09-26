
import EmployeeListItem from "../../Scripts/Components/UI/Employee/EmployeeListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager, { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { EmployeeEntity } from "../../Scripts/Entity/EmployeeEntity";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RaceStateHelper from "../../Scripts/Race/RaceStateHelper";
import Global from "../../Scripts/Utils/Global";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployeeWindow")
export default class EmployeeWindow extends BaseWindow {
	@property(cc.Node) EmployeeContent: cc.Node = null;
	@property(cc.Prefab) EmployeeListItemPrefab: cc.Prefab = null;
	@property(cc.Node) scrollNode: cc.Node = null;
	@property([cc.Node]) qualitySelectNodes: cc.Node[] = [];
	@property(cc.Node) batchDismissalNode: cc.Node = null;

	@property(cc.Node) sortFilterLayer: cc.Node = null;
	@property([cc.Toggle]) filterList: cc.Toggle[] = [];
	@property(cc.ScrollView) scroll: cc.ScrollView = null;
	@property(cc.Node) content: cc.Node = null;

	private EmployeeListItemMap: Map<number, cc.Node> = new Map();
	private listCount: number;
	private nodePool: cc.NodePool = new cc.NodePool();
	private employeeList: EmployeeExp[];

	private employeeEntityList: EmployeeEntity[];

	private isOpen: boolean = false; // 是否可以关闭
	onShown(args?: any[]) {
		if (GameDef.SystemInclude.serverSettlement) {
			this.batchDismissalNode.active = false;
			this.nodePool = new cc.NodePool();
			for (let i = 0; i < 7; i++) {
				const node = cc.instantiate(this.EmployeeListItemPrefab);
				this.nodePool.put(node);
			}
			this.refresh();
			this.scrollNode.on("scrolling", this.refList, this);
			if (Global.s_instance.employeeCursor > 0) {
				this.scheduleOnce(() => {
					this.EmployeeContent.y = Global.s_instance.employeeCursor;
					this.refList();
				}, 0);
			}
			this.qualitySelected = Global.s_instance.employeeQualitySelected;
			this.refQualitySelect();
			this.isOpen = true;
		} else {
			this.isOpen = false;
			this.batchDismissalNode.active = false;
			RaceStateHelper.s_instance.WaitForRaceInited(() => {
				this.nodePool = new cc.NodePool();
				for (let i = 0; i < 7; i++) {
					const node = cc.instantiate(this.EmployeeListItemPrefab);
					this.nodePool.put(node);
				}
				this.refresh();
				this.scrollNode.on("scrolling", this.refList, this);
				if (Global.s_instance.employeeCursor > 0) {
					this.scheduleOnce(() => {
						this.EmployeeContent.y = Global.s_instance.employeeCursor;
						this.refList();
					}, 0);
				}
				this.qualitySelected = Global.s_instance.employeeQualitySelected;
				this.refQualitySelect();
				this.isOpen = true;
			});
		}
	}

	@message(EventName.reInitEmployeeWindow)
	refInit() {
		this.EmployeeListItemMap = new Map();
		this.nodePool = new cc.NodePool();
		for (let i = 0; i < 7; i++) {
			const node = cc.instantiate(this.EmployeeListItemPrefab);
			this.nodePool.put(node);
		}
		this.EmployeeContent.children.forEach((node) => node.destroy());
		this.EmployeeContent.y = 542.5;
		this.refresh();
	}
	sortInType() {
		// let limit = employeeOrigin.filter(item => {
		//     return item.checkIslimit() && !disableList.includes(1)
		// }).sort((a, b) => {
		//     if (b.getId() != a.getId()) {
		//         return b.getId() - a.getId();
		//     }
		//     return b.getBattlePoint() - a.getBattlePoint();
		// })
		// let unique = employeeOrigin.filter(item => {
		//     return !item.checkIslimit() && item.checkIsUnique() && !disableList.includes(2)
		// }).sort((a, b) => {
		//     if (b.getId() != a.getId()) {
		//         return b.getId() - a.getId();
		//     }
		//     return b.getBattlePoint() - a.getBattlePoint();
		// })
		// let normal = employeeOrigin.filter(item => {
		//     return !item.checkIsUnique() && !disableList.includes(item.getId())
		// }).sort((a, b) => {
		//     if (a.getQuality() !== b.getQuality()) {
		//         return b.getQuality() - a.getQuality()
		//     }
		//     if (b.getId() != a.getId()) {
		//         return b.getId() - a.getId();
		//     }
		//     return b.getBattlePoint() - a.getBattlePoint();
		// })
	}
	refresh() {
		if (GameDef.SystemInclude.serverSettlement) {
			const employeeOrigin = GModel.employee.employeeList;
			let disableList = GModel.setting.employeeFilter;
			// todo 过滤和排序
			this.employeeEntityList = employeeOrigin
				.filter((item) => {
					if (item.isLimit) {
						return !disableList.includes(1);
					} else if (item.tbl.Unique) {
						return !disableList.includes(2);
					} else {
						return !disableList.includes(item.id);
					}
				})
				.sort((a, b) => {
					return b.getBattlePoint() - a.getBattlePoint();
				});
			this.listCount = this.employeeEntityList.length;
			this.EmployeeContent.height = 50 + 225 * this.employeeEntityList.length;
			this.refList();
		} else {
			const employeeOrigin = EmployeeManager.s_instance.getEmployeeList();
			let disableList = PlayerManager.s_instance.getEmployeeSortDisable();
			let employee: EmployeeExp[] = employeeOrigin
				.filter((item) => {
					if (item.checkIslimit()) {
						return !disableList.includes(1);
					} else if (item.checkIsUnique()) {
						return !disableList.includes(2);
					} else {
						return !disableList.includes(item.getId());
					}
				})
				.sort((a, b) => {
					return b.getBattlePoint() - a.getBattlePoint();
				});
			this.employeeList = employee;
			this.listCount = employee.length;
			this.EmployeeContent.height = 50 + 225 * employee.length;
			this.refList();
		}
	}

	refList() {
		if (GameDef.SystemInclude.serverSettlement) {
			const y = this.EmployeeContent.y;
			let depth = Math.round((y - 600) / 225);
			if (depth > this.listCount - 6) depth = this.listCount - 6;
			if (depth < 0) depth = 0;

			this.EmployeeListItemMap.forEach((node, key) => {
				if (key < depth || key >= depth + 6) {
					this.nodePool.put(node);
					this.EmployeeListItemMap.delete(key);
				}
			});
			for (let i = depth; i < depth + 6; i++) {
				const ListNode = this.EmployeeListItemMap.get(i);
				if (!ListNode) {
					const expData = this.employeeEntityList[i];
					if (expData) {
						const node = this.nodePool.get();
						this.EmployeeListItemMap.set(i, node);
						node.getComponent(EmployeeListItem).init(expData.uniqueId);
						this.EmployeeContent.addChild(node);
						node.x = 10;
						node.y = -225 * i - 122.5;
					}
				}
			}
		} else {
			const y = this.EmployeeContent.y;
			let depth = Math.round((y - 600) / 225);
			if (depth > this.listCount - 6) depth = this.listCount - 6;
			if (depth < 0) depth = 0;

			this.EmployeeListItemMap.forEach((node, key) => {
				if (key < depth || key >= depth + 6) {
					this.nodePool.put(node);
					this.EmployeeListItemMap.delete(key);
				}
			});
			for (let i = depth; i < depth + 6; i++) {
				const ListNode = this.EmployeeListItemMap.get(i);
				if (!ListNode) {
					const expData = this.employeeList[i];
					if (expData) {
						const node = this.nodePool.get();
						this.EmployeeListItemMap.set(i, node);
						node.getComponent(EmployeeListItem).init(expData.getUniqueId());
						this.EmployeeContent.addChild(node);
						node.x = 10;
						node.y = -225 * i - 122.5;
					}
				}
			}
		}
	}

	private qualitySelected = [true, true, false];

	onQualitySelect(e: cc.Event, data) {
		const q = Number(data);
		this.qualitySelected[q] = !this.qualitySelected[q];
		this.refQualitySelect();
	}

	refQualitySelect() {
		this.qualitySelectNodes.forEach((qualityNode, index) => {
			qualityNode.getChildByName("check").active = this.qualitySelected[index];
		});
	}

	@CLICKLOCK(0.5)
	onBatchDismissalClicked() {
		this.batchDismissalNode.active = !this.batchDismissalNode.active;
	}

	@CLICKLOCK(1)
	onBatchDismissalConfirmClicked() {
		const quality: number[] = [];
		this.qualitySelected.forEach((s, i) => {
			if (s) quality.push(i);
		});
		if (GameDef.SystemInclude.serverSettlement) {
			GModel.employee.batchDismissEmployee(quality);
		} else {
			EmployeeManager.s_instance.BatchDismissalEmployee(quality);
		}
	}

	@CLICKLOCK(0.5)
	onFormationClicked() {
		WindowHelper.s_instance.openWnd("EmployeeFormationWindow", null);
	}

	onHide() {
		Global.s_instance.employeeCursor = this.EmployeeContent.y;
		Global.s_instance.employeeQualitySelected = this.qualitySelected;
	}

	onCloseBtnClicked(): void {
		if (!this.isOpen) return;
		WindowHelper.s_instance.closeWnd(WindowName.Employee);
	}
	onFilterClick() {
		this.refInit();
	}
	toggleSortFilter() {
		this.sortFilterLayer.active = !this.sortFilterLayer.active;
		if (this.sortFilterLayer.active) {
			if (GameDef.SystemInclude.serverSettlement) {
				let disable = GModel.setting.employeeFilter;
				const employeeList = GModel.employee.employeeList;
				let List: { id: number; name: string; priority: number }[] = [
					{ id: 1, name: "限定", priority: 10 },
					{ id: 2, name: "唯一", priority: 9 },
				];
				employeeList.forEach((item) => {
					if (!item.tbl.Unique) {
						let id = item.id;
						if (!List.map((item) => item.id).includes(id)) {
							List.push({
								id: id,
								name: item.tbl.Name,
								priority: item.tbl.Quality,
							});
						}
					}
				});
				this.filterList.forEach((item) => (item.node.active = false));
				List.sort((a, b) => {
					if (b.priority != a.priority) {
						return b.priority - a.priority;
					}
					return b.id - a.id;
				}).forEach((item, idx) => {
					if (!this.filterList[idx]) {
						let node = cc.instantiate(this.filterList[0].node);
						node.parent = this.content;
						this.filterList[idx] = node.getComponent(cc.Toggle);
					}
					this.filterList[idx].node.active = true;
					this.filterList[idx]["filterId"] = item.id;
					if (disable.includes(item.id)) {
						this.filterList[idx].uncheck();
					} else {
						this.filterList[idx].check();
					}
					this.filterList[idx].node.getComponentInChildren(cc.Label).string =
						item.name;
				});
			} else {
				let disable = PlayerManager.s_instance.getEmployeeSortDisable();
				const employeeList = EmployeeManager.s_instance.getEmployeeList();
				let List: { id: number; name: string; priority: number }[] = [
					{ id: 1, name: "限定", priority: 10 },
					{ id: 2, name: "唯一", priority: 9 },
				];
				employeeList.forEach((item) => {
					if (!item.checkIsUnique()) {
						let id = item.getId();
						if (!List.map((item) => item.id).includes(id)) {
							List.push({
								id: id,
								name: item.getName(),
								priority: item.getQuality(),
							});
						}
					}
				});
				this.filterList.forEach((item) => (item.node.active = false));
				List.sort((a, b) => {
					if (b.priority != a.priority) {
						return b.priority - a.priority;
					}
					return b.id - a.id;
				}).forEach((item, idx) => {
					if (!this.filterList[idx]) {
						let node = cc.instantiate(this.filterList[0].node);
						node.parent = this.content;
						this.filterList[idx] = node.getComponent(cc.Toggle);
					}
					this.filterList[idx].node.active = true;
					this.filterList[idx]["filterId"] = item.id;
					if (disable.includes(item.id)) {
						this.filterList[idx].uncheck();
					} else {
						this.filterList[idx].check();
					}
					this.filterList[idx].node.getComponentInChildren(cc.Label).string =
						item.name;
				});
			}
		}
	}
	onToggleclick(_, data: string) {
		let disableList: number[] = [];
		this.filterList.forEach((item) => {
			if (item.node.active && !item.isChecked) {
				disableList.push(item["filterId"] as number);
			}
		});
		if (GameDef.SystemInclude.serverSettlement) {
			GModel.setting.employeeFilter = disableList;
		} else {
			PlayerManager.s_instance.setEmployeeSortDisable(disableList);
		}
		this.refInit();
	}
}
