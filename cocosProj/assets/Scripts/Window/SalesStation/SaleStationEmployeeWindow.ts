import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import SelectEmployee from "../../../Scripts/Components/Games/SelectEmployee";
import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import SelectIconItem from "../../../Scripts/Components/UI/SelectIconItem";
import EventName from "../../../Scripts/Config/EventName";
import EmployeeManager, { EmployeeExp, EmployeeWorkingState } from "../../../Scripts/DataManager/EmployeeManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import SalesStationManager from "../../../Scripts/DataManager/SalesStationManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import SalesStationConfigHelper from "../../../Scripts/Helper/SalesStation/SalesStationConfigHelper";
import SaleStationBuffHelper from "../../../Scripts/Helper/SalesStation/SaleStationBuffHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import SalesStationTechItem from "./SalesStationTechItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/SalesStation/SaleStationEmployeeWindow")
export default class SaleStationEmployeeWindow extends BaseWindow {
	@property(cc.Node) employeeContainer: cc.Node = null;
	@property(cc.Prefab) employeePrefab: cc.Prefab = null;
	@property(cc.Node) selectWindowContainer: cc.Node = null;
	@property(cc.Prefab) selectWindowPrefab: cc.Prefab = null;
	@property(cc.Label) EmployeeName: cc.Label = null;
	@property(cc.Sprite) QualitySp: cc.Sprite = null;
	@property(cc.RichText) buffText: cc.RichText = null;
	@property(cc.Node) TechContainer: cc.Node = null;
	@property(cc.Prefab) TechItemPrefab: cc.Prefab = null;
	@property(cc.Node) maxLvNode: cc.Node = null;
	@property(cc.Node) upgradeRequireNode: cc.Node = null;
	@property(cc.Node) techUpgradeRequireContainer: cc.Node = null;
	@property(cc.Prefab) itemPrefab: cc.Prefab = null;
	@property(cc.Node) BottomTechContainer: cc.Node = null;
	@property(cc.Label) TechName: cc.Label = null;
	@property(cc.Label) TechDesc: cc.Label = null;
	@property(cc.Label) TechNextLvDesc: cc.Label = null;
	@property(cc.Node) upgradeBtn: cc.Node = null;
	@property(cc.Node) upgradeRedDot: cc.Node = null;

	private curJobType = 1;
	private selectTechIndex = 0;
	private employee: Employee;

	onShown(args?: any[]) {
		const employeeNode = cc.instantiate(this.employeePrefab);
		this.employeeContainer.addChild(employeeNode);
		this.employee = employeeNode.getComponent(Employee);
		this.employee.disableClick();
		this.refreshJob();
	}

	onHide() { }

	@message([EventName.refSalesStationJob, EventName.refSalesStationTech])
	refreshJob() {
		// 刷新科技
		const techTbls = SalesStationConfigHelper.s_instance.getTechTblByType(
			this.curJobType
		);
		this.TechContainer.removeAllChildren();
		techTbls.forEach((t, i) => {
			const node = cc.instantiate(this.TechItemPrefab);
			node.getComponent(SalesStationTechItem).init(t.id);
			this.TechContainer.addChild(node);
			node.on(cc.Node.EventType.TOUCH_END, () => {
				this.onTechSelect(i);
			});
		});
		this.onTechSelect(this.selectTechIndex);
		// 刷新角色
		this.refreshRole();
	}

	handleChangeEmployee() {
		const getAllWorkingEmployee = () => {
			const data = SalesStationManager.s_instance.getAllSalesStationEmployee();
			return data;
		};
		const selectFunc = (e: EmployeeExp, itemList: SelectIconItem[]) => {
			if (
				SalesStationManager.s_instance.getJobData()[this.curJobType] ===
				e.getUniqueId()
			) {
				// 员工下班
				SalesStationManager.s_instance.setJob(this.curJobType, -1);
			} else {
				if (e.getWorkingState() !== EmployeeWorkingState.Free) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.employerbusy);
					return;
				}
				if (
					SalesStationManager.s_instance.setJob(
						this.curJobType,
						e.getUniqueId()
					)
				) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.ordersucc);
				}
			}
			itemList.forEach((item) => {
				item.setState(
					true,
					item.expData.getWorkingStateStr(item.expData.getWorkingState())
				);
			});

			// 刷新界面
			this.refreshRole();
		};
		const initFunc = (e: EmployeeExp, item: SelectIconItem) => {
			item.setState(
				true,
				item.expData.getWorkingStateStr(item.expData.getWorkingState())
			);
		};
		const select = cc.instantiate(this.selectWindowPrefab);
		this.selectWindowContainer.addChild(select);
		const comp = select.getComponent(SelectEmployee);
		comp.commonInit(selectFunc, initFunc, {
			sortFunc: (a, b) => {
				const aAttr = a.getAttr().finalProperty;
				const aTotal = aAttr.strength + aAttr.speed + aAttr.wit;
				const bAttr = b.getAttr().finalProperty;
				const bTotal = bAttr.strength + bAttr.speed + bAttr.wit;
				return bTotal - aTotal;
			},
		});
	}

	refreshRole() {
		// todo 属性加成文本
		const workEmployeeUniqueId = SalesStationManager.s_instance.getJobData()[this.curJobType];
		if (workEmployeeUniqueId > -1) {
			const exp =
				EmployeeManager.s_instance.getEmployeeExpDataById(workEmployeeUniqueId);
			this.employee.init(exp.getId());
			this.employee.node.active = true;
			const tbl = exp.getEmployeeTbl();
			this.EmployeeName.node.parent.active = true;
			this.EmployeeName.string = tbl.Name;
			this.QualitySp.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(tbl.Quality);
			this.buffText.string = SaleStationBuffHelper.getEmployeeBuffText(this.curJobType, exp);
			console.log("test- this.buffText.string =", this.buffText.string)
		} else {
			this.employee.node.active = false;
			this.EmployeeName.node.parent.active = false;
			this.buffText.string = "";
		}
	}

	@CLICKLOCK(0.1)
	onTechSelect(index: number) {
		this.selectTechIndex = index;
		console.log("this.curJobType =", this.curJobType)
		const techTbl = SalesStationConfigHelper.s_instance.getTechTblByType(
			this.curJobType
		)[this.selectTechIndex];
		console.log("this.selectTechIndex =", this.selectTechIndex)
		console.log("techTbl =", techTbl)
		this.TechName.string = techTbl.name;
		this.BottomTechContainer.removeAllChildren();
		const node = cc.instantiate(this.TechItemPrefab);
		node.getComponent(SalesStationTechItem).init(techTbl.id);
		this.BottomTechContainer.addChild(node);

		const curLv = SalesStationManager.s_instance.getTechLv(techTbl.id);
		console.log("techTbl.id =", techTbl.id)
		console.log("curLv =", curLv)
		const curTbl = SalesStationConfigHelper.s_instance.getTechBuffTblByIdAndLv(
			techTbl.id,
			curLv
		);
		const nextTbl = SalesStationConfigHelper.s_instance.getTechBuffTblByIdAndLv(
			techTbl.id,
			curLv + 1
		);
		if (nextTbl) {
			this.techUpgradeRequireContainer.removeAllChildren();
			const require = ItemDataHelper.formatItemsFromList(nextTbl.require);
			require.forEach((i) => {
				const node = cc.instantiate(this.itemPrefab);
				node.getComponent(KnapsackListItem).init(i.id, i.count);
				this.techUpgradeRequireContainer.addChild(node);
			});
			this.TechNextLvDesc.string = LanguageTool.paramAppend(MultilingualAllCode.SaleStationEmployeeWindow.text1, [nextTbl.desc]);
		}
		if (curTbl) {
			console.log("curTbl.desc =", curTbl.desc)
			this.TechDesc.string = LanguageTool.paramAppend(MultilingualAllCode.SaleStationEmployeeWindow.text2, [curTbl.desc]);
			console.log("test- this.TechDesc.string=", this.TechDesc.string)
		}
		this.TechDesc.node.active = curTbl != undefined;
		this.TechNextLvDesc.node.active = nextTbl != undefined;
		this.upgradeBtn.active = nextTbl != undefined;
		this.maxLvNode.active = nextTbl == undefined;
		this.upgradeRequireNode.active = nextTbl != undefined;
		const canUpgrade = SalesStationManager.s_instance.isTechCanUpgrade(
			techTbl.id
		);
		this.upgradeRedDot.active = canUpgrade;
		this.upgradeBtn.getComponent(cc.Button).interactable = canUpgrade;
	}

	@CLICKLOCK(0.1)
	onToggle(e, data) {
		this.curJobType = Number(data);
		this.selectTechIndex = 0;
		this.refreshJob();
	}

	@CLICKLOCK(0.3)
	handleTechUpgrade() {
		const techTbl = SalesStationConfigHelper.s_instance.getTechTblByType(
			this.curJobType
		)[this.selectTechIndex];
		let succ = SalesStationManager.s_instance.upgradeTech(techTbl.id);
		if (succ) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.techupsucc);
		}
		SalesStationManager.s_instance.updateSalesStationUnlockInfo(techTbl.id);
	}
}
