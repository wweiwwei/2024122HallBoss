import Employee from "../../Scripts/Components/Games/Roles/Employee";
import PowerBar from "../../Scripts/Components/UI/Employee/PowerBar";
import PropertyBar from "../../Scripts/Components/UI/Employee/PropertyBar";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import EmployeeSkinIconItem from "../../Scripts/Components/UI/EmployeeSkinIconItem";
import EmpPetPrefab from "../../Scripts/Components/UI/EmpPet/EmpPetPrefab";
import EmpSurmountItem from "../../Scripts/Components/UI/EmpSurmountItem";
import EmpgodPrefab from "../../Scripts/Components/UI/God/EmpgodPrefab";
import Icon from "../../Scripts/Components/UI/Icon";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import SelectIconItem from "../../Scripts/Components/UI/SelectIconItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager, { EmployeeExp, EmployeeAttr, EmployeeUpgradeType, EmployeeBreakType, EmployeeWorkingState, EmployeeCalculateHelper } from "../../Scripts/DataManager/EmployeeManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import OrderManager from "../../Scripts/DataManager/OrderManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { EmployeeEntity } from "../../Scripts/Entity/EmployeeEntity";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import RaceStateHelper from "../../Scripts/Race/RaceStateHelper";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import { MaterialTbl } from "../../Scripts/tblDataManager/MaterialTbl";
import { UpStarTbl } from "../../Scripts/tblDataManager/UpStarTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import numToString from "../../Scripts/Utils/numToString";
import ProbabilityTool from "../../Scripts/Utils/ProbabilityTool";
import TSUtil from "../../Scripts/Utils/TSUtil";
import UIHelper from "../../Scripts/Utils/UIHelper";
import GameDataManager from "../DataManager/GameDataManager";
import TalentEffectManager from "../DataManager/TalentEffectManager";
import { NewTalentEffectTbl } from "../tblDataManager/NewTalentEffectTbl";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;
let topTextColor = ["#392A1B", "#B45A33"];
let starTextColor = ["#F42A2A", "#3FCF4B"];
export enum PropertyIndex {
	POWER = 0,
	STRENGTH = 1,
	WIT = 2,
	SPEED = 3,
}

@ccclass
@menu("Window/EmployeeDetailWindow")
export default class EmployeeDetailWindow extends BaseWindow {
	@property(cc.Prefab) skillItemPrefab: cc.Prefab = null;
	@property(cc.Sprite) qualitySp: cc.Sprite = null;
	@property(cc.Label) nameLbl: cc.Label = null;
	@property([cc.Label]) descriptionLbl: cc.Label[] = [];
	@property(cc.Node) upgradeRedDot: cc.Node = null;
	@property(cc.Label) lvLbl: cc.Label = null;
	@property(cc.Node) skillContent: cc.Node = null;
	@property(cc.Node) employeeNode: cc.Node = null;
	@property(cc.Prefab) EmployeePrefab: cc.Prefab = null;
	@property(cc.Sprite) AttrQualitySp: cc.Sprite = null;
	@property([cc.SpriteFrame]) AttrQualityImgs: cc.SpriteFrame[] = [];
	@property([cc.Color]) LabelColor: cc.Color[] = [];
	@property(cc.Prefab) PowerBarPrefab: cc.Prefab = null;
	@property(cc.Node) PowerBarContainer: cc.Node = null;
	@property(cc.Prefab) PropertyBarPrefab: cc.Prefab = null;
	@property(cc.Node) PropertyBarContainer: cc.Node = null;
	@property(cc.Label) ExpLabel: cc.Label = null;
	@property(cc.Label) ExpRequireLabel: cc.Label = null;
	@property(cc.Node) UpgradeBtnNode: cc.Node = null;
	@property(cc.Node) MaxLvNode: cc.Node = null;
	@property(cc.Node) BreakBtnNode: cc.Node = null;
	@property(cc.Node) BreakBtnRedNode: cc.Node = null;
	@property(cc.Label) BreakFragLabel: cc.Label = null;
	@property(cc.Label) BreakFragRequireLabel: cc.Label = null;
	@property(cc.Label) currentMaxLv: cc.Label = null;
	@property(cc.Label) neogotiaLabel: cc.Label = null;
	@property(cc.Material) greyMaterial: cc.Material = null;
	@property(cc.Material) normalMaterial: cc.Material = null;
	@property(cc.Sprite) DismissalBtnSp: cc.Sprite = null;
	@property(cc.Label) breakCount: cc.Label = null;
	@property(cc.Node) toggleNodes: cc.Node[] = []; // 顶部按钮
	@property(cc.SpriteFrame) toggleBgImgs: cc.SpriteFrame[] = []; // 顶部按钮背景图
	@property(cc.Node) toggleTagetNodes: cc.Node[] = []; // z中间部分展示页面
	@property(cc.Node) starNodes: cc.Node[] = []; // 星星节点
	@property(cc.Node) upStarHeadNode: cc.Node = null; // 升星头像节点
	@property(cc.Node) upStarHeadNode2: cc.Node = null; // 升星头像节点
	@property(cc.Sprite) upStarQualityShow: cc.Sprite = null; // 属性图片展示
	@property(cc.Label) upStarName: cc.Label = null; // 属性图片展示
	@property(cc.Label) upStarLabel: cc.Label[] = []; // 升星谈判
	@property(cc.Node) upStarShowEmployeesNode: cc.Node = null; // 升星下方员工母节点
	@property(cc.Node) upStarShowEmployees: cc.Node = null; // 升星选择员工节点
	@property(cc.Node) upStarShowChipNode: cc.Node = null; // 升星下方展示碎片
	@property(cc.Label) upStarNumberLabel: cc.Label = null; // 数量展示
	@property(cc.Node) upStarToggleNode: cc.Node = null; // 升星的标签
	@property([cc.Node]) upStarSkillNodes: cc.Node[] = [];
	@property([cc.Label]) beforeUpStarAttrLabels: cc.Label[] = [];
	@property([cc.Label]) afterUpStarAttrLabels: cc.Label[] = [];
	@property(cc.Node) upSkillContainer: cc.Node = null;
	@property(cc.Prefab) upStarEmployeePrefab: cc.Prefab = null; // 数量展示
	@property(cc.Label) nameLbl2: cc.Label = null;
	@property(cc.Label) breakCount2: cc.Label = null;
	@property(cc.Sprite) qualitySp2: cc.Sprite = null;
	@property(cc.Node) employeeNode2: cc.Node = null;
	@property(cc.Prefab) EmployeePrefab2: cc.Prefab = null;
	@property(cc.Node) skillContent2: cc.Node = null;
	@property(cc.Prefab) EmployeeSkinIconItemPrefab: cc.Prefab = null;
	@property(cc.Node) contentNode: cc.Node = null;
	@property(cc.Label) skillTipLabel: cc.Label = null;
	@property(cc.Prefab) EmpGodPrefab: cc.Prefab = null;
	@property(cc.Prefab) EmpPetPrefab: cc.Prefab = null;
	@property(cc.Prefab) EmpSurmountItemPrefab: cc.Prefab = null;
	@property(cc.Node) employeeSurmountIcon: cc.Node = null;
	private chooseArr: number[] = [];

	private EmployeeId: number;
	private employee: cc.Node;
	private skillListItem: SkillListItem[] = [];

	private powerBar: PowerBar = null;
	private propertyBar: PropertyBar[] = [];
	private employee2: cc.Node;
	private skillListItem2: SkillListItem[] = [];

	EmpGod: EmpgodPrefab = null;
	EmpPet: EmpPetPrefab = null;
	EmpSurmountItem: EmpSurmountItem = null;

	onShown(args?: any[]) {
		this.initPrefab();
		const employeeNode = cc.instantiate(this.EmployeePrefab);
		this.employeeNode.addChild(employeeNode);

		const employeeNode2 = cc.instantiate(this.EmployeePrefab2);
		this.employeeNode2.addChild(employeeNode2);

		this.employee2 = employeeNode2;
		this.employee = employeeNode;
		this.EmployeeId = args[1];
		this.setProperty();
		this.setSkillList();
		this.refEmployee();
		this.showAllStar();
		this.showSkinTab();
		this.toggleNodes[5].active = GameDef.SystemInclude.employeePet && WindowsStateCheckHelper.s_instance.getWindowsState("Manor").bshow
	}
	initPrefab() {
		{
			let node = cc.instantiate(this.EmpGodPrefab);
			node.name = "EmpGodPrefab";
			node.parent = this.node.getChildByName("Content");
			this.EmpGod = node.getComponent(EmpgodPrefab);
		}
		{
			let node = cc.instantiate(this.EmpSurmountItemPrefab);
			node.name = "EmpSurmountItem";
			node.parent = this.node.getChildByName("Content");
			this.EmpSurmountItem = node.getComponent(EmpSurmountItem);
		}
		{
			let node = cc.instantiate(this.EmpPetPrefab);
			node.name = "EmpPetItem";
			node.parent = this.node.getChildByName("Content");
			this.EmpPet = node.getComponent(EmpPetPrefab);
		}
	}
	onHide() { }

	showSkinTab() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.toggleNodes[2].active = false;
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			if (expData) {
				if (
					expData.id == GameDef.changebleEmployee.id1 ||
					expData.id == GameDef.changebleEmployee.id2 ||
					expData.id == GameDef.changebleEmployee.id3
				) {
					this.toggleNodes[2].active = true;
				}
			}
		} else {
			this.toggleNodes[2].active = false;
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			if (expData) {
				if (
					expData.getId() == GameDef.changebleEmployee.id1 ||
					expData.getId() == GameDef.changebleEmployee.id2 ||
					expData.getId() == GameDef.changebleEmployee.id3
				) {
					this.toggleNodes[2].active = true;
				}
			}
		}
	}

	@message(EventName.refEmployee)
	refEmployee() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			if (expData) {
				const tbl = expData.tbl;
				this.starNodes[0].active = tbl.Quality >= 3;
				this.upStarToggleNode.active = tbl.Quality >= 3;
				this.setBaseInfo(expData.id);
				this.setName();
				const attr = expData.getAttr();
				this.refPower();
				this.refProperty(attr);
				this.checkUpgradeState();
				this.checkLeaveState();
				this.lvLbl.string = (expData.level + 1).toString();
				this.currentMaxLv.string = "/" + expData.currentLvLimit.toString();
				this.neogotiaLabel.string = expData.getBattlePoint().toString();
				this.refSkill(expData.skills);
				this.showAllStar();
				if (this.taggleNum == 2) {
					if (
						tbl.id != GameDef.changebleEmployee.id1 &&
						tbl.id != GameDef.changebleEmployee.id2 &&
						tbl.id != GameDef.changebleEmployee.id3
					) {
						this.taggleNum = 0;
					}
				}
				this.toggleBtnHandle(null, this.taggleNum);
			}
		} else {
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			if (expData) {
				const tbl = expData.getEmployeeTbl();
				this.starNodes[0].active = tbl.Quality >= 3;
				this.upStarToggleNode.active = tbl.Quality >= 3;
				this.setBaseInfo(expData.getId());
				this.setName();
				const attr = expData.getAttr();
				this.refPower();
				this.refProperty(attr);
				this.checkUpgradeState();
				this.checkLeaveState();
				this.lvLbl.string = (expData.level + 1).toString();
				this.currentMaxLv.string =
					"/" + expData.getCurrentBreakLvLimit().toString();
				this.neogotiaLabel.string = expData.getBattlePoint().toString();
				this.refSkill(expData.getSkills());
				this.showAllStar();
				if (this.taggleNum == 2) {
					if (
						tbl.id != GameDef.changebleEmployee.id1 &&
						tbl.id != GameDef.changebleEmployee.id2 &&
						tbl.id != GameDef.changebleEmployee.id3
					) {
						this.taggleNum = 0;
					}
				}
				this.toggleBtnHandle(null, this.taggleNum);
			}
		}
	}

	private setName() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			const tbl = GTable.getEmployeeTblById(expData.id);
			const prefix = expData.getPrefix();
			this.descriptionLbl[1].string = prefix;
			this.nameLbl.string = tbl.Name;
			const attrQuality = expData.getAttrQuality();
			this.AttrQualitySp.spriteFrame = this.AttrQualityImgs[attrQuality];
			this.breakCount.node.active = expData.breakLevel > 1;
			this.breakCount.string =
				expData.breakLevel > 1 ? "+" + (expData.breakLevel - 1).toString() : "";

			this.nameLbl2.string = tbl.Name;
			this.breakCount2.node.active = expData.breakLevel > 1;
			this.breakCount2.string =
				expData.breakLevel > 1 ? "+" + (expData.breakLevel - 1).toString() : "";
		} else {
			const expData: EmployeeExp =
				EmployeeManager.s_instance.getEmployeeExpDataById(this.EmployeeId);
			const tbl = GTable.getEmployeeTblById(expData.getId());
			const prefix = expData.getPrefix();
			this.descriptionLbl[1].string = prefix;
			this.nameLbl.string = tbl.Name;
			const attrQuality = expData.getAttrQuality();
			this.AttrQualitySp.spriteFrame = this.AttrQualityImgs[attrQuality];
			this.breakCount.node.active = expData.breakLevel > 1;
			this.breakCount.string =
				expData.breakLevel > 1 ? "+" + (expData.breakLevel - 1).toString() : "";

			this.nameLbl2.string = tbl.Name;
			this.breakCount2.node.active = expData.breakLevel > 1;
			this.breakCount2.string =
				expData.breakLevel > 1 ? "+" + (expData.breakLevel - 1).toString() : "";
		}
	}

	private setBaseInfo(id: number) {
		const tbl = GTable.getEmployeeTblById(id);
		this.employee.getComponent(Employee).init(id);
		this.employee2.getComponent(Employee).init(id);
		this.qualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
		this.descriptionLbl[0].string = tbl.Descriptions[0];

		this.qualitySp2.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
	}

	private setProperty() {
		if (GameDef.SystemInclude.serverSettlement) {
			const power = cc.instantiate(this.PowerBarPrefab);
			this.PowerBarContainer.addChild(power);
			this.powerBar = power.getComponent(PowerBar);
			this.PropertyBarContainer.on(cc.Node.EventType.TOUCH_END, () => {
				const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
				WindowHelper.s_instance.openWnd("EmployeeAttributeDetail", null, [
					expData,
				]);
			});
			for (let i = 0; i < 3; i++) {
				const property = cc.instantiate(this.PropertyBarPrefab);
				this.PropertyBarContainer.addChild(property);
				this.propertyBar.push(property.getComponent(PropertyBar));
			}
		} else {
			const power = cc.instantiate(this.PowerBarPrefab);
			this.PowerBarContainer.addChild(power);
			this.powerBar = power.getComponent(PowerBar);
			this.PropertyBarContainer.on(cc.Node.EventType.TOUCH_END, () => {
				const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
					this.EmployeeId
				);
				WindowHelper.s_instance.openWnd("EmployeeAttributeDetail", null, [
					expData,
				]);
			});
			for (let i = 0; i < 3; i++) {
				const property = cc.instantiate(this.PropertyBarPrefab);
				this.PropertyBarContainer.addChild(property);
				this.propertyBar.push(property.getComponent(PropertyBar));
			}
		}
	}

	private refPower() {
		if (GameDef.SystemInclude.serverSettlement) {
			const exp = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			if (this.powerBar) {
				this.powerBar.init(exp.currentPower, exp.maxPower);
			}
		} else {
			const exp = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			if (this.powerBar) {
				const powerData = exp.getPower();
				this.powerBar.init(powerData.currentPower, powerData.maxPower);
			}
		}
	}

	private refProperty(attr: EmployeeAttr) {
		this.propertyBar.forEach((propertyBar, i) => propertyBar.init(i + 1, attr));
	}

	private setSkillList() {
		let expData: EmployeeExp | EmployeeEntity = null;
		if (GameDef.SystemInclude.serverSettlement) {
			expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
		} else {
			expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.EmployeeId);
		}
		this.skillContent.removeAllChildren();
		const getSkillLevel = expData.getSkillUnlockLevel();
		this.skillListItem = [];

		this.skillContent2.removeAllChildren();
		this.skillListItem2 = [];

		for (let i = 0; i < expData.getMaxSkillCount(); i++) {
			const node = cc.instantiate(this.skillItemPrefab);
			const comp = node.getComponent(SkillListItem);
			this.skillListItem.push(comp);
			comp.init(i, LanguageTool.paramAppend(MultilingualAllCode.GameDef.Skill.lockTip, [getSkillLevel[i].toString()]));
			this.skillContent.addChild(node);
		}

		const node = cc.instantiate(this.skillItemPrefab);
		const comp = node.getComponent(SkillListItem);
		this.skillListItem2.push(comp);
		comp.init(0, LanguageTool.paramAppend(MultilingualAllCode.GameDef.Skill.lockTip, [getSkillLevel[0].toString()]));
		this.skillContent2.addChild(node);
	}

	private refSkill(skills: number[]) {
		skills.forEach((skillId, index) => {
			this.skillListItem[index].init(skillId);
		});

		this.skillListItem2[0].init(skills[0]);
	}

	@message(EventName.refStorage)
	private checkUpgradeState() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			if (!expData) return;
			const upgredeType = expData.getUpgradeType();
			this.UpgradeBtnNode.active = upgredeType !== EmployeeUpgradeType.MaxLv;
			this.MaxLvNode.active = upgredeType === EmployeeUpgradeType.MaxLv;
			if (upgredeType !== EmployeeUpgradeType.MaxLv) {
				const expRequire = expData.getExpRequire();
				const expStock = GModel.knapsack.getStorageById(GameDef.expStoneId);
				this.ExpLabel.string = numToString.s_instance.getNumString(
					GModel.knapsack.getStorageById(GameDef.expStoneId)
				);
				this.ExpRequireLabel.string =
					"/" +
					(expRequire > 0
						? numToString.s_instance.getNumString(expRequire)
						: "-");
				this.upgradeRedDot.active =
					expStock >= expRequire && upgredeType === EmployeeUpgradeType.Upgrade;
				this.ExpLabel.node.color =
					expStock >= expRequire ? this.LabelColor[0] : this.LabelColor[1];
			}
			const breakType = expData.getBreakType();
			this.BreakBtnNode.active = breakType !== EmployeeBreakType.MaxBreak;
			this.BreakBtnRedNode.active = breakType === EmployeeBreakType.CanBreak;
			this.BreakFragLabel.node.color =
				breakType !== EmployeeBreakType.FragNotEnough
					? this.LabelColor[0]
					: this.LabelColor[1];
			const require = expData.getBreakRequire();
			this.BreakFragRequireLabel.string = "/" + (require > 0 ? require : "-");
			this.BreakFragLabel.string = numToString.s_instance.getNumString(
				GModel.knapsack.getStorageById(GameDef.bookId)
			);
		} else {
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			if (!expData) {
				this.BreakBtnNode.active = false
				return;
			}
			const upgredeType = expData.getUpgradeType();
			this.UpgradeBtnNode.active = upgredeType !== EmployeeUpgradeType.MaxLv;
			this.MaxLvNode.active = upgredeType === EmployeeUpgradeType.MaxLv;
			if (upgredeType !== EmployeeUpgradeType.MaxLv) {
				const expRequire = expData.getExpRequire();
				const expStock = KnapsackManager.s_instance.getGoodsById(
					GameDef.expStoneId
				);
				this.ExpLabel.string = numToString.s_instance.getNumString(
					KnapsackManager.s_instance.getGoodsById(GameDef.expStoneId)
				);
				this.ExpRequireLabel.string =
					"/" +
					(expRequire > 0
						? numToString.s_instance.getNumString(expRequire)
						: "-");
				this.upgradeRedDot.active =
					expStock >= expRequire && upgredeType === EmployeeUpgradeType.Upgrade;
				this.ExpLabel.node.color =
					expStock >= expRequire ? this.LabelColor[0] : this.LabelColor[1];
			}
			const breakType = expData.getBreakType();
			this.BreakBtnNode.active = breakType !== EmployeeBreakType.MaxBreak;
			this.BreakBtnRedNode.active = breakType === EmployeeBreakType.CanBreak;
			this.BreakFragLabel.node.color =
				breakType !== EmployeeBreakType.FragNotEnough
					? this.LabelColor[0]
					: this.LabelColor[1];
			const require = expData.getBreakRequire();
			this.BreakFragRequireLabel.string = "/" + (require > 0 ? require : "-");
			this.BreakFragLabel.string = numToString.s_instance.getNumString(
				KnapsackManager.s_instance.getGoodsById(GameDef.bookId)
			);
		}
	}

	checkLeaveState() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			if (!expData) return;
			this.DismissalBtnSp.setMaterial(
				0,
				expData.isFireble() ? this.normalMaterial : this.greyMaterial
			);
		} else {
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			if (!expData) return;
			this.DismissalBtnSp.setMaterial(
				0,
				expData.isFireble() ? this.normalMaterial : this.greyMaterial
			);
		}
	}

	// 点击突破
	onBreakUpBtnClicked() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			const breakType = expData.getBreakType();
			if (breakType === EmployeeBreakType.CanBreak) {
				GModel.employee.breakEmployee(this.EmployeeId);
			} else if (breakType === EmployeeBreakType.FragNotEnough) {
				// todo 礼包推送，待确认实现
				// let count = PropertyManager.s_instance.get("Business_Bible_count");
				// let random = ProbabilityTool.getRandomInt(1, 10);
				// if (count >= 5 && random < GameDef.Business_Bible_count_pro && OrderManager.s_instance.isCanOpenGift(2013)) {
				//     PropertyManager.s_instance.set("Business_Bible_count", 0);
				//     WindowHelper.s_instance.openWnd("GiftChargeWindow", null, [2]);
				// } else {
				//     PropertyManager.s_instance.change("Business_Bible_count", 1);
				//     ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_8);
				// }
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_8);
			}
			// else if (breakType === EmployeeBreakType.LevelNotEnough) {
			//     ToastHelper.showTip(GameDef.ToastTips_Employee_9);
			// }
			else if (breakType === EmployeeBreakType.MaxBreak) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_10);
			}
		} else {
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			const breakType = expData.getBreakType();
			if (breakType === EmployeeBreakType.CanBreak) {
				let tbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl())
				var tempTblArr = tbls.filter((tbl) => {//未点亮技能
					if (tbl.bufftype == 2002) {
						return tbl
					}
				})

				for (let i = 0; i < tempTblArr.length; i++) {
					const tbl = tempTblArr[i];
					const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id)
					if (expData.breakLevel >= tbl.LimitRelease && !isUpdate) {
						if (i == 0) {
							ToastHelper.showTip("gkey_6127");
							return
						}
						else {
							const isUpdate2 = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tempTblArr[i - 1].id)
							if (i > 0 && (expData.breakLevel) >= tempTblArr[i - 1].LimitRelease && !isUpdate2) {
								ToastHelper.showTip("gkey_6127");
								return
							}
						}
					}
				}


				WindowHelper.s_instance.openWnd("EmployeeBreakUp", null, [
					this.EmployeeId,
				]);
			} else if (breakType === EmployeeBreakType.FragNotEnough) {
				let count = PropertyManager.s_instance.get("Business_Bible_count");
				let random = ProbabilityTool.getRandomInt(1, 10);
				if (
					count >= 5 &&
					random < GameDef.Business_Bible_count_pro &&
					OrderManager.s_instance.isCanOpenGift(2013)
				) {
					PropertyManager.s_instance.set("Business_Bible_count", 0);
					WindowHelper.s_instance.openWnd("GiftChargeWindow", null, [2]);
				} else {
					PropertyManager.s_instance.change("Business_Bible_count", 1);
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_8);
				}
			}
			// else if (breakType === EmployeeBreakType.LevelNotEnough) {
			//     ToastHelper.showTip(GameDef.ToastTips_Employee_9);
			// }
			else if (breakType === EmployeeBreakType.MaxBreak) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_10);
			}
		}
	}

	// 升级
	onUpgradeBtnClicked() {

		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			const upgradeType = expData.getUpgradeType();
			if (upgradeType === EmployeeUpgradeType.CurrentLvMaxLevel) {
				ToastHelper.showTip(
					MultilingualAllCode.GameDef.ToastTips_Employee_CurrentLvMax
				);
				return;
			}
			if (upgradeType === EmployeeUpgradeType.MaxLv) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_12);
				return;
			}
			const canUpgrade = expData.isCanUpgrade();
			if (canUpgrade) {
				GModel.employee.upgradeEmployee(this.EmployeeId);
			} else {
				// todo 礼包推送，待确认实现
				// let count = PropertyManager.s_instance.get("Exp_stone_count");
				// let random = ProbabilityTool.getRandomInt(1, 10);
				// if (count >= 5 && random < GameDef.exp_stone_tips_pro && OrderManager.s_instance.isCanOpenGift(2013)) {
				//     PropertyManager.s_instance.set("Exp_stone_count", 0);
				//     WindowHelper.s_instance.openWnd("GiftChargeWindow", null, [2]);
				// } else {
				//     PropertyManager.s_instance.change("Exp_stone_count", 1);
				//     ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_7);
				// }
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_7);
			}
		} else {
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			const upgradeType = expData.getUpgradeType();
			// if (upgradeType === EmployeeUpgradeType.CurrentLvMaxLevel) {
			// 	ToastHelper.showTip(
			// 		MultilingualAllCode.GameDef.ToastTips_Employee_CurrentLvMax
			// 	);
			// 	return;
			// }
			if (upgradeType === EmployeeUpgradeType.MaxLv) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_12);
				return;
			}
			const canUpgrade = expData.isCanUpgrade();
			if (canUpgrade) {
				let tbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl())

				var tempTblArr = tbls.filter((tbl) => {//未点亮技能
					if (tbl.bufftype == 2001) {
						return tbl
					}
				})

				if ((expData.level + 1) >= 10) {
					for (let i = 0; i < tempTblArr.length; i++) {
						const tbl = tempTblArr[i];
						const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id)
						if ((expData.level + 1) <= tbl.LimitRelease && !isUpdate) {
							if (i == 0) {
								ToastHelper.showTip("gkey_6127");
								return
							}
							else {
								const isUpdate2 = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tempTblArr[i - 1].id)
								if (i > 0 && (expData.level + 1) >= tempTblArr[i - 1].LimitRelease && !isUpdate2) {
									ToastHelper.showTip("gkey_6127");
									return
								}
							}
						}
					}
				}

				// WindowHelper.s_instance.openWnd("EmployeeLevelUp", null, [this.EmployeeId]);
				EmployeeManager.s_instance.upgradeEmployee(this.EmployeeId);
				Dispatcher.dispatchEvent(EventName.showEmployeeUpgradeAnim);
			} else {

				let count = PropertyManager.s_instance.get("Exp_stone_count");
				let random = ProbabilityTool.getRandomInt(1, 10);
				if (
					count >= 5 &&
					random < GameDef.exp_stone_tips_pro &&
					OrderManager.s_instance.isCanOpenGift(2013)
				) {
					PropertyManager.s_instance.set("Exp_stone_count", 0);
					WindowHelper.s_instance.openWnd("GiftChargeWindow", null, [2]);
				} else {
					PropertyManager.s_instance.change("Exp_stone_count", 1);
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_7);
				}
			}
		}
	}

	@CLICKLOCK(1)
	onLeaveBtnClicked() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			if (!expData) return;
			if (expData.isFireble()) {
				WindowHelper.s_instance.openWnd("DismissalEmployee", null, [
					this.EmployeeId,
				]);
			} else if (
				expData.getWorkingState() === EmployeeWorkingState.Relaxing ||
				expData.getWorkingState() === EmployeeWorkingState.Working
			) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_2);
			} else if (expData.getWorkingState() === EmployeeWorkingState.Exploring) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_3);
			} else if (
				expData.getWorkingState() === EmployeeWorkingState.SalesStationWorking
			) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_2);
			} else if (expData.tbl.Unique > 0) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_4);
			}
		} else {
			if (
				RaceStateHelper.s_instance.getInRaceEmployeeSet().has(this.EmployeeId)
			) {
				ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employerinrace);
				return;
			}
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			if (!expData) return;
			if (expData.isFireble()) {
				WindowHelper.s_instance.openWnd("DismissalEmployee", null, [
					this.EmployeeId,
				]);
			} else if (
				expData.getWorkingState() === EmployeeWorkingState.Relaxing ||
				expData.getWorkingState() === EmployeeWorkingState.Working
			) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_2);
			} else if (expData.getWorkingState() === EmployeeWorkingState.Exploring) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_3);
			} else if (
				expData.getWorkingState() === EmployeeWorkingState.SalesStationWorking
			) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_2);
			} else if (expData.isUniqueEmployee()) {
				ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_4);
			}
		}
	}

	onHelpBtnClicked() {
		WindowHelper.s_instance.openWnd("PropertyTip");
	}

	resetProperty() {
		WindowHelper.s_instance.openWnd("ResetProperty", null, [this.EmployeeId]);
	}

	resetSkill() {
		WindowHelper.s_instance.openWnd("ResetSkill", null, [this.EmployeeId]);
	}

	prevEmployee() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.EmployeeId = GModel.employee.getPrevEmployee(this.EmployeeId);
			this.setSkillList();
			this.refEmployee();
		} else {
			const expData = EmployeeManager.s_instance.getPrevEmployee(
				this.EmployeeId
			);
			this.EmployeeId = expData.getUniqueId();
			this.setSkillList();
			this.refEmployee();
		}
	}

	nextEmployee() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.EmployeeId = GModel.employee.getNextEmployee(this.EmployeeId);
			this.setSkillList();
			this.refEmployee();
		} else {
			const expData = EmployeeManager.s_instance.getNextEmployee(
				this.EmployeeId
			);
			this.EmployeeId = expData.getUniqueId();
			this.setSkillList();
			this.refEmployee();
		}
	}

	public taggleNum: number = 0;
	// btn 导航切换
	toggleBtnHandle(e, c) {
		if (GameDef.SystemInclude.serverSettlement) {
			this.taggleNum = Number(c);
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);

			if (
				(expData.tbl.Quality < 3 && this.taggleNum == 1) ||
				(expData.star >= expData.maxStar && this.taggleNum == 1)
			) {
				if (expData.star >= expData.maxStar && this.taggleNum == 1 && e) {
					if (expData.star == 7) {
						ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employerfull);
					} else if (expData.star == 6) {
						ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employerbreak);
					}
				}
				this.taggleNum = 0;
			}
			this.toggleNodes[4].active = expData.isOpenSurmount();
			if (this.taggleNum == 4 && !expData.isOpenSurmount()) {
				ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employercanntbreak);
				this.taggleNum = 0;
			}
			this.employeeSurmountIcon.active = expData.isEmployeeSurmount();

			for (let i = 0; i < this.toggleNodes.length; i++) {
				this.toggleNodes[i].getChildByName("showLabel").color =
					new cc.Color().fromHEX(topTextColor[0]);
				this.toggleNodes[i].getComponent(cc.Sprite).spriteFrame =
					this.toggleBgImgs[1];
				if (this.toggleTagetNodes[i]) this.toggleTagetNodes[i].active = false;
				if (this.toggleNodes[i].getChildByName("redDot"))
					this.toggleNodes[i].getChildByName("redDot").active = false;
			}
			// todo 可装备红点
			// this.toggleNodes[3].getChildByName("redDot").active = GodManager.s_instance.isAddGodToEmp(expData.getGodList());

			if (expData.star < 5) {
				let tbl = GTable.getEmployeeTblById(expData.id);
				let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
					GTable.getAllUpStarTbl()
				).filter((tbl) => tbl.Star === expData.star + 1)[0];
				let allEmployees = GModel.employee.employeeList.filter(
					(e) =>
						e.tbl.Quality == 3 &&
						e.tbl.ApearWeight != 0 &&
						e.id == expData.id &&
						e.star == 0
				);

				let sum = 0;
				let costId = 30017;
				if (tbl.Frag[0]) {
					sum = GModel.knapsack.getStorageById(tbl.Frag[0]);
					costId = tbl.Frag[0];
				} else {
					if (tbl.Quality == 4) {
						sum = GModel.knapsack.getStorageById(30018);
						costId = 30018;
					} else if (tbl.Quality == 3 && tbl.Unique > 0) {
						sum = GModel.knapsack.getStorageById(30017);
						costId = 30017;
					}
				}

				// 双ss 展示碎片
				if (tbl.Quality == 4 && sum >= starCostTbl.Upss) {
					this.toggleNodes[1].getChildByName("redDot").active = true;
				} else if (
					tbl.Quality == 3 &&
					tbl.Unique > 0 &&
					sum >= starCostTbl.Ups
				) {
					this.toggleNodes[1].getChildByName("redDot").active = true;
				} else if (
					tbl.Quality == 3 &&
					allEmployees.length - 1 >= starCostTbl.Number
				) {
					this.toggleNodes[1].getChildByName("redDot").active = true;
				} else {
					this.toggleNodes[1].getChildByName("redDot").active = false;
				}
			}
			this.EmpGod.node.active = false;
			this.EmpSurmountItem.node.active = false;
			this.EmpPet.node.active = false;
			this.showSkinTab();
			this.toggleNodes[this.taggleNum].getChildByName("showLabel").color =
				new cc.Color().fromHEX(topTextColor[1]);
			this.toggleNodes[this.taggleNum].getComponent(cc.Sprite).spriteFrame =
				this.toggleBgImgs[0];
			if (this.toggleTagetNodes[this.taggleNum])
				this.toggleTagetNodes[this.taggleNum].active = true;
			if (this.taggleNum == 1) {
				// 升星
				this.chooseArr = [];
				this.updateStarUi();
				if (this.toggleNodes[1].getChildByName("redDot"))
					this.toggleNodes[3].getChildByName("redDot").active = false;
			}
			if (this.taggleNum == 2) {
				this.updateEmployeeSkin();
			}
			if (this.taggleNum == 3) {
				// 神像功能
				this.onClickStatue();
				if (this.toggleNodes[3].getChildByName("redDot"))
					this.toggleNodes[3].getChildByName("redDot").active = false;
			}
			if (this.taggleNum == 4) {
				// 突破上限
				this.onClickSurmount();
				if (this.toggleNodes[4].getChildByName("redDot"))
					this.toggleNodes[4].getChildByName("redDot").active = false;
			}
			if (this.taggleNum == 5) {
				// 突破上限
				this.onClickPet();
				if (this.toggleNodes[5].getChildByName("redDot"))
					this.toggleNodes[5].getChildByName("redDot").active = false;
			}
		} else {
			this.taggleNum = Number(c);
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);

			if (
				(expData.getQuality() < 3 && this.taggleNum == 1) ||
				(expData.getStar() >= expData.getMaxStar() && this.taggleNum == 1)
			) {
				if (
					expData.getStar() >= expData.getMaxStar() &&
					this.taggleNum == 1 &&
					e
				) {
					if (expData.getStar() == 7) {
						ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employerfull);
					} else if (expData.getStar() == 6 || expData.getStar() == 5) {
						ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employerbreak);
					}
				}
				this.taggleNum = 0;
			}
			this.toggleNodes[4].active = expData.getEmployeeOpenSurmountCount() > 0;
			if (this.taggleNum == 4 && !(expData.getEmployeeOpenSurmountCount() > 0)) {
				ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employercanntbreak);
				this.taggleNum = 0;
			}
			this.employeeSurmountIcon.active = expData.getEmployeeSurmountCount() > 0;

			for (let i = 0; i < this.toggleNodes.length; i++) {
				this.toggleNodes[i].getChildByName("showLabel").color =
					new cc.Color().fromHEX(topTextColor[0]);
				this.toggleNodes[i].getComponent(cc.Sprite).spriteFrame =
					this.toggleBgImgs[1];
				if (this.toggleTagetNodes[i]) this.toggleTagetNodes[i].active = false;
				if (this.toggleNodes[i].getChildByName("redDot"))
					this.toggleNodes[i].getChildByName("redDot").active = false;
			}
			console.log(2)
			this.toggleNodes[3].getChildByName("redDot").active =
				GodManager.s_instance.isAddGodToEmp(expData.getGodList());

			for (let k = 0; k < expData.getGodList().length; k++) {
				if (expData.getGodList()[k][0] == 0) {
					break;
				}
			}

			if (expData.getStar() < 5) {
				let tbl = GTable.getEmployeeTblById(expData.getId());
				let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
					GTable.getAllUpStarTbl()
				).filter((tbl) => tbl.Star === expData.getStar() + 1)[0];
				let allEmployees: EmployeeExp[] = EmployeeManager.s_instance
					.getEmployeeList()
					.filter(
						(e) =>
							e.getQuality() == 3 &&
							e.getApearWeight() != 0 &&
							e.getId() == expData.getId() &&
							e.getStar() == 0
					);

				let sum = 0;
				let costId = 30017;
				if (tbl.Frag[0]) {
					sum = KnapsackManager.s_instance.getGoodsById(tbl.Frag[0]);
					costId = tbl.Frag[0];
				} else {
					if (tbl.Quality == 4) {
						sum = KnapsackManager.s_instance.getGoodsById(30018);
						costId = 30018;
					} else if (tbl.Quality == 3 && tbl.Unique > 0) {
						sum = KnapsackManager.s_instance.getGoodsById(30017);
						costId = 30017;
					}
				}

				// 双ss 展示碎片
				if (tbl.Quality == 4 && sum >= starCostTbl.Upss) {
					this.toggleNodes[1].getChildByName("redDot").active = true;
				} else if (
					tbl.Quality == 3 &&
					tbl.Unique > 0 &&
					sum >= starCostTbl.Ups
				) {
					this.toggleNodes[1].getChildByName("redDot").active = true;
				} else if (
					tbl.Quality == 3 &&
					allEmployees.length - 1 >= starCostTbl.Number
				) {
					this.toggleNodes[1].getChildByName("redDot").active = true;
				} else {
					this.toggleNodes[1].getChildByName("redDot").active = false;
				}
			}
			this.EmpGod.node.active = false;
			this.EmpSurmountItem.node.active = false;
			this.EmpPet.node.active = false;
			this.showSkinTab();
			this.toggleNodes[this.taggleNum].getChildByName("showLabel").color =
				new cc.Color().fromHEX(topTextColor[1]);
			this.toggleNodes[this.taggleNum].getComponent(cc.Sprite).spriteFrame =
				this.toggleBgImgs[0];
			if (this.toggleTagetNodes[this.taggleNum])
				this.toggleTagetNodes[this.taggleNum].active = true;
			if (this.taggleNum == 1) {
				// 升星
				this.chooseArr = [];
				this.updateStarUi();
				if (this.toggleNodes[1].getChildByName("redDot"))
					this.toggleNodes[3].getChildByName("redDot").active = false;
			}
			if (this.taggleNum == 2) {
				this.updateEmployeeSkin();
			}
			if (this.taggleNum == 3) {
				// 神像功能
				this.onClickStatue();
				if (this.toggleNodes[3].getChildByName("redDot"))
					this.toggleNodes[3].getChildByName("redDot").active = false;
			}
			if (this.taggleNum == 4) {
				// 突破上限
				this.onClickSurmount();
				if (this.toggleNodes[4].getChildByName("redDot"))
					this.toggleNodes[4].getChildByName("redDot").active = false;
			}
			if (this.taggleNum == 5) {
				// 突破上限
				this.onClickPet();
				if (this.toggleNodes[5].getChildByName("redDot"))
					this.toggleNodes[5].getChildByName("redDot").active = false;
			}
		}
	}

	@message([EventName.updateEmployeeFrag])
	updateEmployeeFrag() {
		if (this.taggleNum == 1) {
			this.chooseArr = [];
			// 升星
			this.updateStarUi();
		}
	}

	// 展示全部星星
	showAllStar() {
		// 没有星星的关了
		if (GameDef.SystemInclude.serverSettlement) {
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			for (let i = 0; i < this.starNodes.length; i++) {
				this.starNodes[i].children.forEach((m, idx) => {
					m.getChildByName("img_employee_star").active = false;
					// m.getChildByName("img_employee_star_surmount").active = false;
					if (idx === 5) {
						m.getChildByName("img_employee_staroff").active =
							expData.isEmployeeSurmount();
					}
				});
			}

			for (let i = 0; i < this.starNodes.length; i++) {
				for (let j = 0; j < this.starNodes[i].children.length; j++) {
					if (j < expData.star) {
						this.starNodes[i].children[j].getChildByName(
							"img_employee_star"
						).active = true;
						// this.starNodes[i].children[j].getChildByName("img_employee_star_surmount").active = expData.getStar() > 5;
					}
				}
			}
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			for (let i = 0; i < this.starNodes.length; i++) {
				this.starNodes[i].children.forEach((m, idx) => {
					m.getChildByName("img_employee_star").active = false;
					// m.getChildByName("img_employee_star_surmount").active = false;
					if (idx >= 5) {//五星以上星星显示相关逻辑
						m.getChildByName("img_employee_staroff").active = expData.getEmployeeSurmountCount() > idx - 5;
					}
				});
			}

			for (let i = 0; i < this.starNodes.length; i++) {
				for (let j = 0; j < this.starNodes[i].children.length; j++) {
					if (j < expData.getStar()) {
						this.starNodes[i].children[j].getChildByName(
							"img_employee_star"
						).active = true;
						// this.starNodes[i].children[j].getChildByName("img_employee_star_surmount").active = expData.getStar() > 5;
					}
				}
			}
		}
	}

	@message([EventName.refEmploySkin])
	updateEmployeeSkin() {
		if (GameDef.SystemInclude.serverSettlement) {
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			this.skillTipLabel.string = "";
			let curSkillId = 0;
			curSkillId = expData.skills[0];

			if (curSkillId > 10) {
				const tbl = GTable.getSkillsTblById(curSkillId);
				this.skillTipLabel.string = UIHelper.getSkillDesc(tbl);
			}

			if (expData.id == GameDef.changebleEmployee.id1) {
				this.contentNode.removeAllChildren();

				const tbl = GTable.getEmployeeTblById(expData.id);
				const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
				item.getComponent(EmployeeSkinIconItem).init(tbl.id, 0, expData, true);
				this.contentNode.addChild(item);
				let sum = GModel.knapsack.getStorageById(30033);
				if (sum > 0) {
					const tbl = GTable.getEmployeeTblById(GameDef.changebleEmployee.id2);
					const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
					item
						.getComponent(EmployeeSkinIconItem)
						.init(tbl.id, 0, expData, false, true);
					this.contentNode.addChild(item);
				}
			} else {
				let curId = GameDef.changebleEmployee.id3;
				if (expData.id == GameDef.changebleEmployee.id3) {
					curId = GameDef.changebleEmployee.id2;
				}

				if (this.contentNode.children.length > 0) {
					if (curId == GameDef.changebleEmployee.id2) {
						const tbl = GTable.getEmployeeTblById(expData.id);
						this.contentNode.children[0]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);

						const tbl2 = GTable.getEmployeeTblById(curId);
						this.contentNode.children[1]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
					} else {
						const tbl = GTable.getEmployeeTblById(expData.id);
						this.contentNode.children[1]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);

						const tbl2 = GTable.getEmployeeTblById(curId);
						this.contentNode.children[0]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
					}
				} else {
					if (curId == GameDef.changebleEmployee.id2) {
						const tbl = GTable.getEmployeeTblById(expData.id);
						const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);
						this.contentNode.addChild(item);

						const tbl2 = GTable.getEmployeeTblById(curId);
						const item2 = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item2
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
						this.contentNode.addChild(item2);
					} else {
						const tbl2 = GTable.getEmployeeTblById(curId);
						const item2 = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item2
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
						this.contentNode.addChild(item2);

						const tbl = GTable.getEmployeeTblById(expData.id);
						const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);
						this.contentNode.addChild(item);
					}
				}
			}
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			this.skillTipLabel.string = "";
			let curSkillId = 0;
			curSkillId = expData.getSkills()[0];

			if (curSkillId > 10) {
				const tbl = GTable.getSkillsTblById(curSkillId);
				this.skillTipLabel.string = UIHelper.getSkillDesc(tbl);
			}

			if (expData.getId() == GameDef.changebleEmployee.id1) {
				this.contentNode.removeAllChildren();

				const tbl = GTable.getEmployeeTblById(expData.getId());
				const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
				item.getComponent(EmployeeSkinIconItem).init(tbl.id, 0, expData, true);
				this.contentNode.addChild(item);
				let sum = KnapsackManager.s_instance.getGoodsById(30033);
				if (sum > 0) {
					const tbl = GTable.getEmployeeTblById(GameDef.changebleEmployee.id2);
					const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
					item
						.getComponent(EmployeeSkinIconItem)
						.init(tbl.id, 0, expData, false, true);
					this.contentNode.addChild(item);
				}
			} else {
				let curId = GameDef.changebleEmployee.id3;
				if (expData.getId() == GameDef.changebleEmployee.id3) {
					curId = GameDef.changebleEmployee.id2;
				}

				if (this.contentNode.children.length > 0) {
					if (curId == GameDef.changebleEmployee.id2) {
						const tbl = GTable.getEmployeeTblById(expData.getId());
						this.contentNode.children[0]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);

						const tbl2 = GTable.getEmployeeTblById(curId);
						this.contentNode.children[1]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
					} else {
						const tbl = GTable.getEmployeeTblById(expData.getId());
						this.contentNode.children[1]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);

						const tbl2 = GTable.getEmployeeTblById(curId);
						this.contentNode.children[0]
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
					}
				} else {
					if (curId == GameDef.changebleEmployee.id2) {
						const tbl = GTable.getEmployeeTblById(expData.getId());
						const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);
						this.contentNode.addChild(item);

						const tbl2 = GTable.getEmployeeTblById(curId);
						const item2 = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item2
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
						this.contentNode.addChild(item2);
					} else {
						const tbl2 = GTable.getEmployeeTblById(curId);
						const item2 = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item2
							.getComponent(EmployeeSkinIconItem)
							.init(tbl2.id, 0, expData, false);
						this.contentNode.addChild(item2);

						const tbl = GTable.getEmployeeTblById(expData.getId());
						const item = cc.instantiate(this.EmployeeSkinIconItemPrefab);
						item
							.getComponent(EmployeeSkinIconItem)
							.init(tbl.id, 0, expData, true);
						this.contentNode.addChild(item);
					}
				}
			}
		}
	}

	updateStarUi() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			let tbl = GTable.getEmployeeTblById(expData.id);
			this.upStarName.string = tbl.Name;
			let attrQuality = expData.getAttrQuality();
			this.upStarQualityShow.spriteFrame = this.AttrQualityImgs[attrQuality];
			this.upStarHeadNode.getComponent(Icon).init(tbl.id);

			let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
				GTable.getAllUpStarTbl()
			).filter((tbl) => tbl.Star === expData.star + 1)[0];
			if (expData.star < expData.maxStar) {
				let costId = 30017;
				if (tbl.Frag[0]) {
					costId = tbl.Frag[0];
				} else {
					if (tbl.Quality == 4) {
						costId = 30018;
					} else if (tbl.Quality == 3 && tbl.Unique > 0) {
						costId = 30017;
					}
				}

				// 双ss 展示碎片 30018
				if (tbl.Quality == 4) {
					this.upStarHeadNode2.active = false;
					this.upStarShowChipNode.active = true;

					let sum = GModel.knapsack.getStorageById(costId);

					this.upStarNumberLabel.string = `${sum >= starCostTbl.Upss ? starCostTbl.Upss : sum
						}/${starCostTbl.Upss}`;
					this.upStarNumberLabel.node.color =
						sum >= starCostTbl.Upss
							? new cc.Color().fromHEX(starTextColor[1])
							: new cc.Color().fromHEX(starTextColor[0]);
					this.upStarShowEmployees.active = false;

					this.upStarShowChipNode
						.getComponent(KnapsackListItem)
						.init(costId, sum, false);
				} else if (tbl.Quality == 3 && tbl.Unique > 0) {
					// S 限定卡
					this.upStarHeadNode2.active = false;
					this.upStarShowChipNode.active = true;

					let sum = GModel.knapsack.getStorageById(costId);

					this.upStarNumberLabel.string = `${sum >= starCostTbl.Ups ? starCostTbl.Ups : sum
						}/${starCostTbl.Ups}`;
					this.upStarNumberLabel.node.color =
						sum >= starCostTbl.Ups
							? new cc.Color().fromHEX(starTextColor[1])
							: new cc.Color().fromHEX(starTextColor[0]);

					this.upStarShowEmployees.active = false;
					this.upStarShowChipNode
						.getComponent(KnapsackListItem)
						.init(costId, sum, false);
				} else if (tbl.Quality == 3) {
					// S
					this.upStarShowChipNode.active = false;
					this.upStarHeadNode2.active = true;
					this.upStarHeadNode2.getComponent(Icon).init(tbl.id);
					let state = this.checkUpstarState();
					let upCount = state.upCount;
					if (state.targetNeed > state.selectedCount) {
						upCount++;
					}
					this.upStarNumberLabel.string =
						`${state.selectedCount}/${state.targetNeed}` +
						(upCount > 1 ? LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text6, [upCount.toString()]) : "");
					this.upStarNumberLabel.node.color =
						state.selectedCount === state.targetNeed
							? new cc.Color().fromHEX(starTextColor[1])
							: new cc.Color().fromHEX(starTextColor[0]);
					this.upStarShowEmployees.active = true;
					this.showStarEmployee();
				}
				const deepCopy = expData.getUpstarCopy();
				this.upStarLabel[0].string = expData.getBattlePoint().toString();
				this.upStarLabel[1].string = deepCopy.getBattlePoint().toString();
			} else {
				this.upStarHeadNode2.active = false;
				this.upStarShowChipNode.active = false;
				this.upStarNumberLabel.string = ``;
				this.upStarShowEmployees.active = false;
			}

			this.upStarHeadNode2.getComponent(Icon).init(tbl.id);

			// 生命
			this.beforeUpStarAttrLabels[3].string = expData
				.getNegotiation()
				.toString();
			const StarBattleTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					expData.star
				);
			const NextStarBattleTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					expData.star + 1
				);
			const cutskilltbl = GTable.getSkillsTblById(
				tbl.SpecialSkill[expData.star]
			);
			const lastskilltbl = GTable.getSkillsTblById(
				tbl.SpecialSkill[
				expData.star + 1 > expData.maxStar
					? expData.maxStar
					: expData.star + 1
				]
			);
			this.afterUpStarAttrLabels[3].string = (
				expData.getNegotiation() +
				(lastskilltbl.Negotiation - cutskilltbl.Negotiation) * 3 +
				NextStarBattleTbl.Negotiation -
				(expData.star ? StarBattleTbl.Negotiation : 0)
			).toString();

			const skilltexts = cutskilltbl.Description[0].split("xxx_1");
			const current = cutskilltbl.Description[1];
			const next = lastskilltbl.Description[1];
			skilltexts[0] += "（" + current;
			skilltexts[1] += "）";
			this.upStarSkillNodes[0].getComponent(cc.Label).string = skilltexts[0];
			this.upStarSkillNodes[2].getComponent(cc.Label).string = next;
			this.upStarSkillNodes[3].getComponent(cc.Label).string = skilltexts[1];
			this.scheduleOnce(() => {
				if (this.upSkillContainer.width > 820) {
					this.upSkillContainer.scale = 820 / this.upSkillContainer.width;
				} else {
					this.upSkillContainer.scale = 1;
				}
			}, 0.1);

			//战斗属性
			const BattleObj = expData.getBattleObject();
			const nextStarBattleTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					Math.min(expData.star + 1, expData.maxStar)
				);
			this.beforeUpStarAttrLabels[0].string =
				BattleObj.getProperty("crt") / 100 + "%";
			this.beforeUpStarAttrLabels[1].string =
				BattleObj.getProperty("dod") / 100 + "%";
			this.beforeUpStarAttrLabels[2].string =
				BattleObj.getProperty("def") / 100 + "%";
			const critUp =
				nextStarBattleTbl.Crit - (expData.star ? StarBattleTbl.Crit : 0);
			const agilityUp =
				nextStarBattleTbl.Agility - (expData.star ? StarBattleTbl.Agility : 0);
			const defendUp =
				nextStarBattleTbl.Defend - (expData.star ? StarBattleTbl.Defend : 0);
			this.afterUpStarAttrLabels[0].string =
				(BattleObj.getProperty("crt") + critUp) / 100 + "%";
			this.afterUpStarAttrLabels[1].string =
				(BattleObj.getProperty("dod") + agilityUp) / 100 + "%";
			this.afterUpStarAttrLabels[2].string =
				(BattleObj.getProperty("def") + defendUp) / 100 + "%";
		} else {
			const expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			let tbl = GTable.getEmployeeTblById(expData.getId());
			this.upStarName.string = tbl.Name;
			let attrQuality = expData.getAttrQuality();
			this.upStarQualityShow.spriteFrame = this.AttrQualityImgs[attrQuality];
			this.upStarHeadNode.getComponent(Icon).init(tbl.id);

			let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
				GTable.getAllUpStarTbl()
			).filter((tbl) => tbl.Star === expData.getStar() + 1)[0];
			// console.log("starCostTbl =", starCostTbl)
			if (expData.getStar() < expData.getMaxStar()) {
				let costId = 30017;
				if (tbl.Frag[0]) {
					costId = tbl.Frag[0];
				} else {
					if (tbl.Quality == 4) {
						costId = 30018;
					} else if (tbl.Quality == 3 && tbl.Unique > 0) {
						costId = 30017;
					}
				}

				// 双ss 展示碎片 30018
				if (tbl.Quality == 4) {
					this.upStarHeadNode2.active = false;
					this.upStarShowChipNode.active = true;

					let sum = KnapsackManager.s_instance.getGoodsById(costId);

					this.upStarNumberLabel.string = `${sum >= starCostTbl.Upss ? starCostTbl.Upss : sum
						}/${starCostTbl.Upss}`;
					this.upStarNumberLabel.node.color =
						sum >= starCostTbl.Upss
							? new cc.Color().fromHEX(starTextColor[1])
							: new cc.Color().fromHEX(starTextColor[0]);
					this.upStarShowEmployees.active = false;

					this.upStarShowChipNode
						.getComponent(KnapsackListItem)
						.init(costId, sum, false);
				} else if (tbl.Quality == 3 && tbl.Unique > 0) {
					// S 限定卡
					this.upStarHeadNode2.active = false;
					this.upStarShowChipNode.active = true;

					let sum = KnapsackManager.s_instance.getGoodsById(costId);

					this.upStarNumberLabel.string = `${sum >= starCostTbl.Ups ? starCostTbl.Ups : sum
						}/${starCostTbl.Ups}`;
					this.upStarNumberLabel.node.color =
						sum >= starCostTbl.Ups
							? new cc.Color().fromHEX(starTextColor[1])
							: new cc.Color().fromHEX(starTextColor[0]);

					this.upStarShowEmployees.active = false;
					this.upStarShowChipNode
						.getComponent(KnapsackListItem)
						.init(costId, sum, false);
				} else if (tbl.Quality == 3) {
					// S
					this.upStarShowChipNode.active = false;
					this.upStarHeadNode2.active = true;
					this.upStarHeadNode2.getComponent(Icon).init(tbl.id);
					let state = this.checkUpstarState();
					let upCount = state.upCount;
					if (state.targetNeed > state.selectedCount) {
						upCount++;
					}
					this.upStarNumberLabel.string =
						`${state.selectedCount}/${state.targetNeed}` +
						(upCount > 1 ? LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text6, [upCount.toString()]) : "");
					this.upStarNumberLabel.node.color =
						state.selectedCount === state.targetNeed
							? new cc.Color().fromHEX(starTextColor[1])
							: new cc.Color().fromHEX(starTextColor[0]);
					this.upStarShowEmployees.active = true;
					this.showStarEmployee();
				}
				const deepCopy = TSUtil.deepCopy(expData);
				deepCopy.chagerStar();
				this.upStarLabel[0].string = expData.getBattlePoint().toString();
				this.upStarLabel[1].string = deepCopy.getBattlePoint().toString();
			}
			// else {
			// 	this.upStarHeadNode2.active = false;
			// 	this.upStarShowChipNode.active = false;
			// 	this.upStarNumberLabel.string = ``;
			// 	this.upStarShowEmployees.active = false;
			// }
			this.upStarHeadNode2.getComponent(Icon).init(tbl.id);
			// 生命
			this.beforeUpStarAttrLabels[3].string = expData.getNegotiation().toString();
			const StarBattleTbl = EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(tbl.Quality, expData.getStar());
			const NextStarBattleTbl = EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(tbl.Quality, expData.getStar() + 1);
			const cutskilltbl = GTable.getSkillsTblById(tbl.SpecialSkill[expData.getStar()]);
			const lastskilltbl = GTable.getSkillsTblById(tbl.SpecialSkill[Math.min(expData.getStar() + 1, expData.getMaxStar(), tbl.SpecialSkill.length - 1)]);
			this.afterUpStarAttrLabels[3].string = (expData.getNegotiation() + (lastskilltbl.Negotiation - cutskilltbl.Negotiation) * 3 + NextStarBattleTbl.Negotiation - (expData.getStar() ? StarBattleTbl.Negotiation : 0)).toString();
			let mul_gkey = LanguageTool.setLabelString(cutskilltbl.Description[0])
			const skilltexts = mul_gkey.split("xxx_1");
			const current = cutskilltbl.Description[1];
			const next = lastskilltbl.Description[1];
			skilltexts[0] += "（" + current;
			skilltexts[1] += "）";
			this.upStarSkillNodes[0].getComponent(cc.Label).string = skilltexts[0];
			this.upStarSkillNodes[2].getComponent(cc.Label).string = next;
			this.upStarSkillNodes[3].getComponent(cc.Label).string = skilltexts[1];
			this.scheduleOnce(() => {
				if (this.upSkillContainer.width > 820) {
					this.upSkillContainer.scale = 820 / this.upSkillContainer.width;
				} else {
					this.upSkillContainer.scale = 1;
				}
			}, 0.1);

			//战斗属性
			const BattleObj = expData.getBattleObject();
			const nextStarBattleTbl = EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(tbl.Quality, Math.min(expData.getStar() + 1, expData.getMaxStar()));
			this.beforeUpStarAttrLabels[0].string = BattleObj.getProperty("crt") / 100 + "%";
			this.beforeUpStarAttrLabels[1].string = BattleObj.getProperty("dod") / 100 + "%";
			this.beforeUpStarAttrLabels[2].string = BattleObj.getProperty("def") / 100 + "%";
			const critUp = nextStarBattleTbl.Crit - (expData.getStar() ? StarBattleTbl.Crit : 0);
			const agilityUp = nextStarBattleTbl.Agility - (expData.getStar() ? StarBattleTbl.Agility : 0);
			const defendUp = nextStarBattleTbl.Defend - (expData.getStar() ? StarBattleTbl.Defend : 0);
			this.afterUpStarAttrLabels[0].string = (BattleObj.getProperty("crt") + critUp) / 100 + "%";
			this.afterUpStarAttrLabels[1].string = (BattleObj.getProperty("dod") + agilityUp) / 100 + "%";
			this.afterUpStarAttrLabels[2].string = (BattleObj.getProperty("def") + defendUp) / 100 + "%";
		}
	}

	// 升星技能
	upStarHandle() {
		if (GameDef.SystemInclude.serverSettlement) {
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			let tbl = GTable.getEmployeeTblById(expData.id);
			let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
				GTable.getAllUpStarTbl()
			).filter((tbl) => tbl.Star === expData.star + 1)[0];

			let sum = 0;
			let costId = 30017;
			if (tbl.Frag[0]) {
				sum = GModel.knapsack.getStorageById(tbl.Frag[0]);
				costId = tbl.Frag[0];
			} else {
				if (tbl.Quality == 4) {
					sum = GModel.knapsack.getStorageById(30018);
					costId = 30018;
				} else if (tbl.Quality == 3 && tbl.Unique > 0) {
					sum = GModel.knapsack.getStorageById(30017);
					costId = 30017;
				}
			}

			// 双ss 展示碎片
			if (tbl.Quality == 4 && sum >= starCostTbl.Upss) {
				GModel.employee
					.upStarEmployee(this.EmployeeId, "employeeFrag", [])
					.then((res) => {
						this.showAllStar();
						WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
							this.EmployeeId,
							res.upCount,
						]);
						this.toggleBtnHandle(null, 1);
					});
			} else if (tbl.Quality == 3 && tbl.Unique > 0 && sum >= starCostTbl.Ups) {
				// S 限定卡
				GModel.employee
					.upStarEmployee(this.EmployeeId, "employeeFrag", [])
					.then((res) => {
						this.showAllStar();
						WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
							this.EmployeeId,
							res.upCount,
						]);
						this.toggleBtnHandle(null, 1);
					});
			} else {
				let state = this.checkUpstarState();
				if (
					tbl.Quality == 3 &&
					this.chooseArr.length > 0 &&
					state.upCount > 0
				) {
					// if (
					// 	state.targetNeed !== state.selectedCount ||
					// 	state.employeeUpStarCount > 0
					// ) {
					// 	//有升星员工或多余员工
					// 	let tips: string[] = [];
					// 	if (state.employeeUpStarCount > 0) {
					// 		tips.push(`${MultilingualAllCode.EmployeeDetailWindow.text4} ??value1==${state.employeeUpStarCount}`);
					// 	}
					// 	if (state.targetNeed !== state.selectedCount) {
					// 		tips.push(MultilingualAllCode.EmployeeDetailWindow.text5);
					// 	}
					// 	WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					// 		`${MultilingualAllCode.EmployeeDetailWindow.text6} ??value1==${tips.join(",")}`,
					// 		() => {
					// 			this.upStarNormalEmployee();
					// 		},
					// 		null,
					// 		MultilingualAllCode.Global.common_tip.confirm,
					// 		MultilingualAllCode.Global.common_tip.cancel,
					// 	]);
					// } else 
					{

						this.upStarNormalEmployee();
					}
				} else {
					// 不够
					if ((tbl.Quality == 3 && tbl.Unique > 0) || tbl.Quality == 4) {
						if (!tbl.Frag[0]) {
							ToastHelper.showTip(MultilingualAllCode.Global.employer_state.lackcommonfrag);
							return;
						}
						this.checkEmployeeFrag(tbl, sum, starCostTbl);
					} else {
						ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employercanntup);
					}
					this.toggleBtnHandle(null, 1);
				}
			}
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			let tbl = GTable.getEmployeeTblById(expData.getId());
			let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
				GTable.getAllUpStarTbl()
			).filter((tbl) => tbl.Star === expData.getStar() + 1)[0];

			let sum = 0;
			let costId = 30017;
			if (tbl.Frag[0]) {
				sum = KnapsackManager.s_instance.getGoodsById(tbl.Frag[0]);
				costId = tbl.Frag[0];
			} else {
				if (tbl.Quality == 4) {
					sum = KnapsackManager.s_instance.getGoodsById(30018);
					costId = 30018;
				} else if (tbl.Quality == 3 && tbl.Unique > 0) {
					sum = KnapsackManager.s_instance.getGoodsById(30017);
					costId = 30017;
				}
			}

			let op = () => {
				let tbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl())
				var tempTblArr = tbls.filter((tbl) => {//未点亮技能
					if (tbl.bufftype == 2003) {
						return tbl
					}
				})

				for (let i = 0; i < tempTblArr.length; i++) {
					const tbl = tempTblArr[i];
					const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id)
					const star = expData.getStar()
					if ((star + 1) >= tbl.LimitRelease && !isUpdate) {
						if (i == 0) {
							ToastHelper.showTip("gkey_6127");
							return false
						}
						else {
							const isUpdate2 = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tempTblArr[i - 1].id)
							if (i > 0 && (star + 1) >= tempTblArr[i - 1].LimitRelease && !isUpdate2) {
								ToastHelper.showTip("gkey_6127");
								return false
							}
						}
					}
				}

				return true
			}

			// 双ss 展示碎片
			if (tbl.Quality == 4 && sum >= starCostTbl.Upss) {
				if (!op())
					return
				EmployeeManager.s_instance.chagerStar(this.EmployeeId);
				KnapsackManager.s_instance.subGoods(costId, starCostTbl.Upss);
				this.showAllStar();
				WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
					expData,
				]);
				this.toggleBtnHandle(null, 1);
			} else if (tbl.Quality == 3 && tbl.Unique > 0 && sum >= starCostTbl.Ups) {
				if (!op())
					return
				// S 限定卡
				EmployeeManager.s_instance.chagerStar(this.EmployeeId);
				KnapsackManager.s_instance.subGoods(costId, starCostTbl.Ups);
				this.showAllStar();
				WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
					expData,
				]);
				this.toggleBtnHandle(null, 1);
			} else {
				let state = this.checkUpstarState();
				if (
					tbl.Quality == 3 &&
					this.chooseArr.length > 0 &&
					state.upCount > 0
				) {
					if (!op())
						return
					// if (
					// 	state.targetNeed !== state.selectedCount ||
					// 	state.employeeUpStarCount > 0
					// ) {
					// 	//有升星员工或多余员工
					// 	let tips: string[] = [];
					// 	if (state.employeeUpStarCount > 0) {
					// 		tips.push(`${MultilingualAllCode.EmployeeDetailWindow.text4} ??value1==${state.employeeUpStarCount}`);
					// 	}
					// 	if (state.targetNeed !== state.selectedCount) {
					// 		tips.push(MultilingualAllCode.EmployeeDetailWindow.text5);
					// 	}
					// 	WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					// 		`${MultilingualAllCode.EmployeeDetailWindow.text6} ??value1==${tips.join(",")}`,
					// 		() => {
					// 			this.upStarNormalEmployee();
					// 			this.toggleBtnHandle(null, 1);
					// 		},
					// 		null,
					// 		MultilingualAllCode.Global.common_tip.confirm,
					// 		MultilingualAllCode.Global.common_tip.cancel,
					// 	]);
					// } else 
					{
						this.upStarNormalEmployee();
						this.toggleBtnHandle(null, 1);
					}
				} else {
					// 不够
					if ((tbl.Quality == 3 && tbl.Unique > 0) || tbl.Quality == 4) {
						if (!tbl.Frag[0]) {
							ToastHelper.showTip(MultilingualAllCode.Global.employer_state.lackcommonfrag);
							return;
						}
						this.checkEmployeeFrag(tbl, sum, starCostTbl);
					} else {
						ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employercanntup);
					}
					this.toggleBtnHandle(null, 1);
				}
			}
		}
	}
	checkUpstarState() {
		if (GameDef.SystemInclude.serverSettlement) {
			let { employeeCount, upStarCount } = this.getUpstarInfo(this.chooseArr);
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			let sortStarCostTbls: UpStarTbl[] = ArrayTool.ObjectToArray(
				GTable.getAllUpStarTbl()
			)
				.filter(
					(tbl) =>
						tbl.Star >= expData.star + 1 &&
						tbl.Star <= (expData.isEmployeeSurmount() ? 7 : 6)
				)
				.sort((tblA, tblB) => tblA.Number - tblB.Number);
			let need: { star: number; need: number }[] = [];
			let sum = 0;
			sortStarCostTbls.forEach((tbl) => {
				sum += tbl.Number;
				need.push({ star: tbl.Star, need: sum });
			});
			let idx = need.findIndex((ele) => ele.need >= employeeCount);
			let targetIdx = 0;
			if (idx == -1) {
				targetIdx =
					employeeCount > need[need.length - 1].need ? need.length - 1 : -1;
			} else {
				targetIdx = idx;
			}
			return {
				selectedCount: employeeCount, //选中员工等值几个未升星员工
				targetStar: need[targetIdx].star, //最多可以升到几星
				targetNeed: need[targetIdx].need, //需要多少个未升星员工
				upCount:
					employeeCount >= need[targetIdx].need ? targetIdx + 1 : targetIdx, //升了几次
				starFullNeed: need[need.length - 1].need, //升到满星共需要
				employeeUpStarCount: upStarCount,
			};
		} else {
			let { employeeCount, upStarCount } = this.getUpstarInfo(this.chooseArr);
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			let sortStarCostTbls: UpStarTbl[] = ArrayTool.ObjectToArray(GTable.getAllUpStarTbl())
				.filter(
					(tbl) => tbl.Star >= expData.getStar() + 1 //&& tbl.Star <= (expData.getEmployeeSurmountCount() + 5)
				)
				.sort((tblA, tblB) => tblA.Number - tblB.Number);
			let need: { star: number; need: number }[] = [];
			let sum = 0;
			sortStarCostTbls.forEach((tbl) => {
				sum += tbl.Number;
				need.push({ star: tbl.Star, need: sum });
			});
			let idx = need.findIndex((ele) => ele.need >= employeeCount);
			let targetIdx = 0;
			if (idx == -1) {
				targetIdx =
					employeeCount > need[need.length - 1].need ? need.length - 1 : -1;
			} else {
				targetIdx = idx;
			}
			return {
				selectedCount: employeeCount, //选中员工等值几个未升星员工
				targetStar: need[targetIdx].star, //最多可以升到几星
				targetNeed: need[targetIdx].need, //需要多少个未升星员工
				upCount:
					employeeCount >= need[targetIdx].need ? targetIdx + 1 : targetIdx, //升了几次
				starFullNeed: need[need.length - 1].need, //升到满星共需要
				employeeUpStarCount: upStarCount,
			};
		}
	}
	getUpstarInfo(idList: number[]) {
		if (GameDef.SystemInclude.serverSettlement) {
			let upStarCount = 0; //升过星的员工
			let employeeCount = 0; //等值的未升星员工
			let extraChip = 0; //额外等值的碎片
			let extraEmployeeCount = 0; //碎片等值的员工
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			let tbl = GTable.getEmployeeTblById(expData.id);
			let tbls: UpStarTbl[] = ArrayTool.ObjectToArray(GTable.getAllUpStarTbl());
			idList.forEach((i) => {
				let expData = GModel.employee.getEmployeeByUniqueId(i);
				if (expData.star > 0) {
					upStarCount++;
					tbls.forEach((item) => {
						if (item.Star <= expData.star) {
							if (expData.tbl.Quality === 4) {
								extraChip += item.Upss;
							} else {
								extraChip += item.Ups;
							}
						}
					});
				}
			});
			if (tbl.Frag[1] && tbl.Frag[1] > 0) {
				extraEmployeeCount = Math.floor(extraChip / tbl.Frag[1]);
			}
			employeeCount = idList.length + extraEmployeeCount;
			return { upStarCount, extraChip, extraEmployeeCount, employeeCount };
		} else {
			let upStarCount = 0; //升过星的员工
			let employeeCount = 0; //等值的未升星员工
			let extraChip = 0; //额外等值的碎片
			let extraEmployeeCount = 0; //碎片等值的员工
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			let tbl = GTable.getEmployeeTblById(expData.getId());
			let tbls: UpStarTbl[] = ArrayTool.ObjectToArray(GTable.getAllUpStarTbl());
			idList.forEach((i) => {
				let expData = EmployeeManager.s_instance.getEmployeeExpDataById(i);
				if (expData.getStar() > 0) {
					upStarCount++;
					tbls.forEach((item) => {
						if (item.Star <= expData.getStar()) {
							if (expData.getQuality() === 4) {
								extraChip += item.Upss;
							} else {
								extraChip += item.Ups;
							}
						}
					});
				}
			});
			if (tbl.Frag[1] && tbl.Frag[1] > 0) {
				extraEmployeeCount = Math.floor(extraChip / tbl.Frag[1]);
			}
			employeeCount = idList.length + extraEmployeeCount;
			return { upStarCount, extraChip, extraEmployeeCount, employeeCount };
		}
	}
	getEmployeeChipId(id: number) {
		const tbls: MaterialTbl[] = ArrayTool.ObjectToArray(
			GTable.getAllMaterialTbl()
		);
		let ret = tbls.filter((tbl) => tbl.Type === 101 && tbl.EmployeeId === id)[0]
			.id;
		return ret;
	}
	upStarNormalEmployee() {
		if (GameDef.SystemInclude.serverSettlement) {
			let expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			let upStarState = this.checkUpstarState();
			if (
				!(
					upStarState.selectedCount > 0 &&
					upStarState.upCount > 0 &&
					upStarState.upCount + expData.star <=
					(expData.isEmployeeSurmount() ? 7 : 6)
				)
			) {
				ToastHelper.showTip(MultilingualAllCode.EmployeeDetailWindow.text3);
				return;
			}
			GModel.employee
				.upStarEmployee(this.EmployeeId, "employee", this.chooseArr)
				.then((res) => {
					this.showAllStar();
					if (res.reward.filter((i) => i.count > 0).length == 0) {
						WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
							this.EmployeeId,
							res.upCount,
						]);
					} else {
						WindowHelper.s_instance.openWnd(
							"Congratulation",
							() => {
								WindowHelper.s_instance.openWnd(
									"UpGradeStarSuccessWindow",
									null,
									[this.EmployeeId, res.upCount]
								);
							},
							[{ reward: res.reward.filter((i) => i.count > 0) }]
						);
					}
					this.toggleBtnHandle(null, 1);
				});
		} else {
			let _chooseArr = this.chooseArr;
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			let upStarState = this.checkUpstarState();
			if (!(upStarState.selectedCount > 0 && upStarState.upCount > 0 && upStarState.upCount + expData.getStar() <= (expData.getEmployeeSurmountCount() + 5))
			) {
				ToastHelper.showTip(MultilingualAllCode.EmployeeDetailWindow.text3);
				return;
			}
			// let { upStarCount, extraChip, extraEmployeeCount } = this.getUpstarInfo(_chooseArr)
			EmployeeManager.s_instance.chagerStarEx(
				this.EmployeeId,
				upStarState.upCount
			);
			this.showAllStar();
			// S
			let rewardList: { id: number; count: number }[] = [];

			_chooseArr.forEach((i) => {
				let _expData = EmployeeManager.s_instance.getEmployeeExpDataById(i);
				let reward = _expData.getLeaveReward();
				if (reward.expstone > 0) {
					rewardList.push({ id: GameDef.expStoneId, count: reward.expstone });
				}
				if (reward.book - 120 > 0) {
					rewardList.push({ id: GameDef.bookId, count: reward.book - 120 });
				}
			});
			// if (extraEmployeeCount > 0) {
			//     EmployeeManager.s_instance.addEmployeeInCount(expData.getId(), extraEmployeeCount)//更新员工会刷新this.chooseArr
			// }
			_chooseArr.forEach((i) => {
				EmployeeManager.s_instance.DismissalEmployee(i);
			});

			this.chooseArr = [];
			if (rewardList.length == 0) {
				WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
					expData,
					upStarState.upCount,
				]);
			} else {
				WindowHelper.s_instance.openWnd(
					"Congratulation",
					() => {
						WindowHelper.s_instance.openWnd("UpGradeStarSuccessWindow", null, [
							expData,
							upStarState.upCount,
						]);
					},
					[{ reward: rewardList }]
				);
			}
		}
	}
	checkEmployeeFrag(tbl: EmployeeTbl, sum: number, starCostTbl: UpStarTbl) {
		if (GameDef.SystemInclude.serverSettlement) {
			let chipId = 30017;
			let need = 0;
			if (tbl.Quality == 3 && tbl.Unique > 0) {
				chipId = 30017;
				need = starCostTbl.Ups - sum;
			} else if (tbl.Quality == 4) {
				chipId = 30018;
				need = starCostTbl.Upss - sum;
			}

			let TipStr = "";
			let chipMaterialTbl = GTable.getMaterialTblById(chipId);
			const materialTbl = GTable.getMaterialTblById(tbl.Frag[0]);
			TipStr = `${MultilingualAllCode.EmployeeDetailWindow.text1} ??value1==${need}&&value2==${chipMaterialTbl.Name}&&value3==${need}&&value4==${materialTbl.Name}`;
			// WindowHelper.s_instance.openWnd("CommonConfirm", null, [
			// 	TipStr,
			// 	() => {
			// 		if (GModel.knapsack.getStorageById(chipId) >= need) {
			// 			GModel.knapsack.exchangeEmployeeFrag(chipId, tbl.Frag[0], need);
			// 		} else {
			// 			ToastHelper.showTip(`${MultilingualAllCode.EmployeeDetailWindow.text2} ??value1==${chipMaterialTbl.Name}`);
			// 		}
			// 	},
			// 	null,
			// 	MultilingualAllCode.Global.common_tip.confirm,
			// 	MultilingualAllCode.Global.common_tip.cancel,
			// ]);
			if (GModel.knapsack.getStorageById(chipId) >= need) {
				GModel.knapsack.exchangeEmployeeFrag(chipId, tbl.Frag[0], need);
			} else {
				ToastHelper.showTip(`${MultilingualAllCode.EmployeeDetailWindow.text2} ??value1==${chipMaterialTbl.Name}`);
			}
		} else {
			let chipId = 30017;
			let need = 0;
			if (tbl.Quality == 3 && tbl.Unique > 0) {
				chipId = 30017;
				need = starCostTbl.Ups - sum;
			} else if (tbl.Quality == 4) {
				chipId = 30018;
				need = starCostTbl.Upss - sum;
			}

			let TipStr = "";
			let chipMaterialTbl = GTable.getMaterialTblById(chipId);
			const materialTbl = GTable.getMaterialTblById(tbl.Frag[0]);
			TipStr = `${MultilingualAllCode.EmployeeDetailWindow.text1} ??value1==${need}&&value2==${chipMaterialTbl.Name}&&value3==${need}&&value4==${materialTbl.Name}`;
			if (KnapsackManager.s_instance.getGoodsById(chipId) >= need) {
				KnapsackManager.s_instance.subGoods(chipId, need);
				KnapsackManager.s_instance.addGoods(tbl.Frag[0], need);
				Dispatcher.dispatchEvent(EventName.updateEmployeeFrag);
			} else {
				ToastHelper.showTip(`${MultilingualAllCode.EmployeeDetailWindow.text2} ??value1==${materialTbl.Name}`);
			}
			// WindowHelper.s_instance.openWnd("CommonConfirm", null, [
			// 	TipStr,
			// 	() => {
			// 		if (KnapsackManager.s_instance.getGoodsById(chipId) >= need) {
			// 			KnapsackManager.s_instance.subGoods(chipId, need);
			// 			KnapsackManager.s_instance.addGoods(tbl.Frag[0], need);
			// 			Dispatcher.dispatchEvent(EventName.updateEmployeeFrag);
			// 		} else {
			// 			ToastHelper.showTip(`${MultilingualAllCode.EmployeeDetailWindow.text2} ??value1==${chipMaterialTbl.Name}`);
			// 		}
			// 	},
			// 	null,
			// 	MultilingualAllCode.Global.common_tip.confirm,
			// 	MultilingualAllCode.Global.common_tip.cancel,
			// ]);
		}
	}

	// 展示员工
	showStarEmployee() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			// 创建员工 获取员工列表=>选择大于s级的员工=>排除当前员工=>判断是否在上班之内的并展示=>实例化出来
			this.upStarShowEmployeesNode.removeAllChildren();
			// 全部S级以上员工
			let allEmployees = GModel.employee.employeeList.filter(
				(e) =>
					e.tbl.Quality == 3 &&
					e.tbl.ApearWeight != 0 &&
					!e.isAnySurmountAttrLvup() &&
					e.id == expData.id
			);
			//实例化
			allEmployees.forEach((e, i) => {
				if (e.uniqueId == expData.uniqueId) return;
				let employess = cc.instantiate(this.upStarEmployeePrefab);
				employess.parent = this.upStarShowEmployeesNode;
				const comp = employess.getComponent(SelectIconItem);
				comp.init(e);
				comp.setState(true, e.getWorkingStateStr(e.getWorkingState()));
				employess.on(
					cc.Node.EventType.TOUCH_END,
					() => {
						// todo 竞速状态处理
						if (
							comp.getExpData().getWorkingState() ===
							EmployeeWorkingState.Working ||
							comp.getExpData().getWorkingState() ===
							EmployeeWorkingState.Relaxing
						) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_2
							);
						} else if (
							comp.getExpData().getWorkingState() ===
							EmployeeWorkingState.Exploring
						) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_3
							);
						} else if (e.tbl.Quality == 3) {
							let prestate = this.checkUpstarState();
							if (
								!employess.getChildByName("choose").active &&
								prestate.selectedCount < prestate.starFullNeed
							) {
								employess.getChildByName("choose").active = true;
								// 存入
								this.chooseArr.push(e.uniqueId);
							} else {
								if (employess.getChildByName("choose").active) {
									employess.getChildByName("choose").active = false;
									// 选择了关闭
									this.chooseArr.splice(this.chooseArr.indexOf(e.uniqueId), 1);
								}
							}
							let state = this.checkUpstarState();
							let upCount = state.upCount;
							if (state.targetNeed > state.selectedCount) {
								upCount++;
							}
							this.upStarNumberLabel.string =
								`${state.selectedCount}/${state.targetNeed}` +
								(upCount > 1 ? LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text6, [upCount.toString()]) : "");
							this.upStarNumberLabel.node.color =
								state.selectedCount === state.targetNeed
									? new cc.Color().fromHEX(starTextColor[1])
									: new cc.Color().fromHEX(starTextColor[0]);
						}
					},
					this
				);
			});
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			// 创建员工 获取员工列表=>选择大于s级的员工=>排除当前员工=>判断是否在上班之内的并展示=>实例化出来
			this.upStarShowEmployeesNode.removeAllChildren();
			// 全部S级以上员工
			let allEmployees: EmployeeExp[] = EmployeeManager.s_instance.getEmployeeList().filter(
				(e) => e.getQuality() == 3 && e.getApearWeight() != 0 && !e.isAnySurmountAttrLvup() && e.getId() == expData.getId());
			//实例化
			allEmployees.forEach((e, i) => {
				if (e.getUniqueId() == expData.getUniqueId()) return;
				let employess = cc.instantiate(this.upStarEmployeePrefab);
				employess.parent = this.upStarShowEmployeesNode;
				const comp = employess.getComponent(SelectIconItem);
				comp.init(e);
				comp.setState(true, e.getWorkingStateStr(e.getWorkingState()));
				const InRaceSet = RaceStateHelper.s_instance.getInRaceEmployeeSet();
				employess.on(
					cc.Node.EventType.TOUCH_END,
					() => {
						let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(
							GTable.getAllUpStarTbl()
						).filter((tbl) => tbl.Star === expData.getStar() + 1)[0];
						if (InRaceSet.has(e.getUniqueId())) {
							ToastHelper.showTip(MultilingualAllCode.Global.employer_state.employerinrace);
						} else if (
							comp.getExpData().getWorkingState() ===
							EmployeeWorkingState.Working ||
							comp.getExpData().getWorkingState() ===
							EmployeeWorkingState.Relaxing
						) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_2
							);
						} else if (
							comp.getExpData().getWorkingState() ===
							EmployeeWorkingState.Exploring
						) {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ToastTips_Employee_3
							);
						} else if (e.getQuality() == 3) {
							let prestate = this.checkUpstarState();
							if (
								!employess.getChildByName("choose").active &&
								prestate.selectedCount < prestate.starFullNeed
							) {
								employess.getChildByName("choose").active = true;
								// 存入
								this.chooseArr.push(e.getUniqueId());
							} else {
								if (employess.getChildByName("choose").active) {
									employess.getChildByName("choose").active = false;
									// 选择了关闭
									this.chooseArr.splice(
										this.chooseArr.indexOf(e.getUniqueId()),
										1
									);
								}
							}
							let state = this.checkUpstarState();
							let upCount = state.upCount;
							if (state.targetNeed > state.selectedCount) {
								upCount++;
							}
							this.upStarNumberLabel.string =
								`${state.selectedCount}/${state.targetNeed}` +
								(upCount > 1 ? LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text6, [upCount.toString()]) : "");
							this.upStarNumberLabel.node.color =
								state.selectedCount === state.targetNeed
									? new cc.Color().fromHEX(starTextColor[1])
									: new cc.Color().fromHEX(starTextColor[0]);
						}
					},
					this
				);
			});
		}
	}
	//与未升星员工数等值的碎片
	getSameValueChip(count: number) {
		if (GameDef.SystemInclude.serverSettlement) {
			const tbl = GModel.employee.getEmployeeByUniqueId(this.EmployeeId).tbl;
			return count * tbl.Frag[1];
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			let tbl = GTable.getEmployeeTblById(expData.getId());
			return count * tbl.Frag[1];
		}
	}
	//员工等值的碎片
	getEmployeeListSameValueChip(idList: number[]) {
		let { upStarCount, extraChip } = this.getUpstarInfo(idList);
		let sum = extraChip + this.getSameValueChip(idList.length);
		return sum;
	}
	//点击神像toggle
	onClickStatue() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			this.EmpGod.node.active = true;
			// todo 装备幸运物逻辑
			// this.EmpGod.init(expData);
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			this.EmpGod.node.active = true;
			this.EmpGod.init(expData);
		}
	}
	//点击宠物toggle
	onClickPet() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			this.EmpPet.node.active = true;
			// todo 突破上限逻辑
			// this.EmpSurmountItem.init(expData);
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.EmployeeId);
			this.EmpPet.node.active = true;
			this.EmpPet.init(expData);
		}
	}
	//点击突破上限toggle
	onClickSurmount() {
		if (GameDef.SystemInclude.serverSettlement) {
			const expData = GModel.employee.getEmployeeByUniqueId(this.EmployeeId);
			this.EmpSurmountItem.node.active = true;
			// todo 突破上限逻辑
			// this.EmpSurmountItem.init(expData);
		} else {
			let expData = EmployeeManager.s_instance.getEmployeeExpDataById(
				this.EmployeeId
			);
			this.EmpSurmountItem.node.active = true;
			this.EmpSurmountItem.init(expData);
		}
	}
	onCloseBtnClicked(): void {
		WindowHelper.s_instance.closeWnd(WindowName.EmployeeDetail);
	}
}
