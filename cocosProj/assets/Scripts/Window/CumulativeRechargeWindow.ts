import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import CumulativeRechargeManager from "../../Scripts/DataManager/CumulativeRechargeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { ItemData } from "../../Scripts/DataManager/NewBossOrderManager";
import SDKManager, { PLATFORM } from "../../Scripts/DataManager/SDKManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import UIHelper from "../../Scripts/Utils/UIHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/CumulativeRechargeWindow")
export default class CumulativeRechargeWindow extends BaseWindow {
	@property(cc.Label) curTitle: cc.Label = null;
	@property(cc.Button) getRewardBtn: cc.Button = null;
	@property(cc.ScrollView) itemListScroll: cc.ScrollView = null;
	@property(cc.Node) itemListContent: cc.Node = null;

	@property(cc.ScrollView) lvListScroll: cc.ScrollView = null;
	@property(cc.Node) lvListContent: cc.Node = null;

	@property(cc.RichText) rewardTip: cc.RichText = null;

	@property(cc.ProgressBar) progressBar: cc.ProgressBar = null;
	@property(cc.Label) progressLabel: cc.Label = null;
	@property(cc.RichText) progressTip: cc.RichText = null;

	@property(cc.Label) curLvLabel: cc.Label = null;
	@property(cc.Label) nextLvLabel: cc.Label = null;

	@property(cc.Node) KnapsackListItem: cc.Node = null;

	@property(cc.Node) clone1: cc.Node = null;
	@property(cc.Node) clone2: cc.Node = null;

	@property(cc.Node) employeeInfo: cc.Node = null;
	@property(cc.Node) employeeSkillInfo: cc.Node = null;
	@property(cc.Prefab) SkillPrefab: cc.Prefab = null;
	@property(cc.Node) SkillContainer: cc.Node = null;

	@property(cc.Prefab) EmployeePrefab: cc.Prefab = null;
	@property(cc.Node) EmployeeContainer: cc.Node = null;


	private CurLv: number = 1;

	private btns: cc.Node[] = [];
	onShown(args?: any[]) {
		this.initBtns();
		this.setDefaultCurShowLv();
		this.refReward();
		this.refCurLvItem();

		let tbls = CumulativeRechargeManager.s_instance.getCumulativeRechargeTbls();
		let mtrId = tbls[7].ChargeRewardIdList[0];
		const _employeeId = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(mtrId).EmployeeId;
		const emptbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(_employeeId);

		const employeeNode = cc.instantiate(this.EmployeePrefab);
		employeeNode.getComponent(Employee).init(_employeeId);
		this.EmployeeContainer.addChild(employeeNode);

		this.employeeInfo.children[0].getComponent(cc.Label).string = emptbl.Name;

		const skill = emptbl.SpecialSkill[0];
		const skillNode = cc.instantiate(this.SkillPrefab);
		skillNode.getComponent(SkillListItem).init(skill);
		this.SkillContainer.addChild(skillNode);
		const skillTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSkillsTblById(skill);
		this.employeeSkillInfo.children[0].children[1].getComponent(
			cc.Label
		).string = skillTbl.Name;
		this.employeeSkillInfo.children[1].getComponent(cc.Label).string =
			UIHelper.getSkillDesc(skillTbl);
	}
	setCurShowLv(lv: number) {
		this.CurLv = lv;
	}
	setDefaultCurShowLv() {
		//若有未领取的，则显示第一个未领取的，否则显示下一级,若全部领取完，则显示最后一级
		let receieved = CumulativeRechargeManager.s_instance.getPlayerReceieved();
		let suffice = CumulativeRechargeManager.s_instance.getSufficeAward();
		let unRecv: number[] = [];
		suffice.forEach((item) => {
			if (!receieved.includes(item.Lv)) {
				unRecv.push(item.Lv);
			}
		});
		if (unRecv.length > 0) {
			this.CurLv = unRecv[0];
			unRecv.forEach((lv) => {
				if (lv < this.CurLv) {
					this.CurLv = lv; //显示最低级的未领取的物品
				}
			});
		} else {
			let sufficeLv = CumulativeRechargeManager.s_instance.getSufficeLv();
			let maxLv = CumulativeRechargeManager.s_instance.getMaxLv();
			if (sufficeLv < maxLv) {
				this.CurLv = sufficeLv + 1;
			} else {
				this.CurLv = sufficeLv;
			}
		}
	}
	refCurLvItem() {
		let tbl = CumulativeRechargeManager.s_instance.getCumulativeRechargeTblByLv(
			this.CurLv
		);
		this.itemListContent.removeAllChildren();

		let items: ItemData[] = [];
		tbl.ChargeRewardIdList.forEach((id, idx) => {
			if (tbl.ChargeRewardCountList[idx]) {
				items.push({ id: id, count: tbl.ChargeRewardCountList[idx] });
			}
		});

		items.filter((item) => !isNaN(item.id)).forEach((item) => {
			const node = cc.instantiate(this.KnapsackListItem);
			node.parent = this.itemListContent;
			node.active = true;
			console.log("133")
			node.getComponent(KnapsackListItem).init(item.id, item.count);
			node.getComponent(KnapsackListItem).setOnlyShow(true);
		});

		let active = CumulativeRechargeManager.s_instance.canRecvAward(this.CurLv);
		this.getRewardBtn.interactable = active;
		if (!active) {
			let recv = CumulativeRechargeManager.s_instance.getPlayerReceieved();
			if (recv.includes(this.CurLv)) {
				this.getRewardBtn.node.children[0].getComponent(cc.Label).string =
					MultilingualAllCode.Global.common_tip.recved;
			} else {
				this.getRewardBtn.node.children[0].getComponent(cc.Label).string = MultilingualAllCode.CumulativeRechargeWindow.text1;
			}
			this.getRewardBtn.node.children[1].active = false;
		} else {
			this.getRewardBtn.node.children[1].active = true;
		}
		if (tbl.Tips) {
			this.rewardTip.string = tbl.Tips;
		} else {
			this.rewardTip.string = ``;
		}

		this.btns.forEach((item, idx) => {
			if (this.CurLv === idx + 1) {
				item.children[1].color = cc.Color.YELLOW;
			} else {
				item.children[1].color = cc.Color.WHITE;
			}
		});
		this.lvListScroll.scrollToPercentHorizontal(
			this.CurLv / this.btns.length,
			1
		);
	}

	refReward() {
		let sufficeLv = CumulativeRechargeManager.s_instance.getSufficeLv();
		let maxLv = CumulativeRechargeManager.s_instance.getMaxLv();
		this.curLvLabel.string = sufficeLv.toString();

		if (sufficeLv < maxLv) {
			this.progressTip.node.active = true;
			let tbl =
				CumulativeRechargeManager.s_instance.getCumulativeRechargeTblByLv(
					sufficeLv + 1
				);
			let charge = CumulativeRechargeManager.s_instance.getPlayerCharge();
			if (tbl) {
				let str = LanguageTool.paramAppend(MultilingualAllCode.CumulativeRechargeWindow.text2, [
					LanguageTool.getCurrencyUnit() + ((SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) ? tbl.dollarCumulative : tbl.chargeCumulative) - charge).toString(),
					tbl.LvName
				])
				this.progressTip.string = str
			}
			this.nextLvLabel.string = (sufficeLv + 1).toString();

			this.progressLabel.string = `${charge}/${(SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) ? tbl.dollarCumulative : tbl.chargeCumulative)}`;
			this.progressBar.progress = charge / (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) ? tbl.dollarCumulative : tbl.chargeCumulative);
		} else {
			this.progressTip.node.active = false;
			this.nextLvLabel.string = sufficeLv.toString();
			this.progressLabel.node.active = false;
			this.progressBar.progress = 1;
		}

		let curtbl =
			CumulativeRechargeManager.s_instance.getCumulativeRechargeTblByLv(
				this.CurLv
			);
		if (curtbl) {
			this.curTitle.string = curtbl.LvName;
		}
	}
	onHide() { }
	onRecieveBtnclick() {
		let ret = CumulativeRechargeManager.s_instance.recvAward(this.CurLv);
		if (ret) {
			this.setDefaultCurShowLv();
			this.refReward();
			this.refCurLvItem();
		}
	}
	onChargeBtnclick() {
		this.onClose();
		WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
			{ shopType: "normal" },
		]);
	}
	onPreclick() {
		if (this.CurLv > 1) {
			this.CurLv--;
			this.refReward();
			this.refCurLvItem();
		}
	}
	onNextclick() {
		let max = CumulativeRechargeManager.s_instance.getMaxLv();
		if (this.CurLv < max) {
			this.CurLv++;
			this.refReward();
			this.refCurLvItem();
		}
	}
	onClose() {
		WindowHelper.s_instance.closeWnd(WindowName["CumulativeRechargeWindow"]);
	}
	initBtns() {
		let btnsCount =
			CumulativeRechargeManager.s_instance.getCumulativeRechargeTbls().length;
		let btns: number[] = [];
		btns.push(-1);
		for (let i = 0; i < btnsCount; i++) {
			btns.push(i);
			btns.push(-1);
		}
		btns.forEach((val, idx) => {
			if (val != -1) {
				let node = cc.instantiate(this.clone1);
				node.parent = this.lvListContent;
				node.active = true;
				node.x = 0;
				node.y = 0;
				node.children[1].getComponent(cc.Label).string = (val + 1).toString();
				this.btns[val] = node;
				node.on("click", () => {
					this.changeToLv(val + 1);
				});
			} else {
				let node = cc.instantiate(this.clone2);
				node.x = 0;
				node.y = 0;
				node.active = true;
				node.parent = this.lvListContent;
			}
		});
		console.log(this.lvListContent.children);
	}
	changeToLv(lv: number) {
		this.CurLv = lv;
		this.refReward();
		this.refCurLvItem();
	}
	popUp(showFunc?: Function) {
		if (showFunc) {
			showFunc();
		}
	}
	popDown(closeFunc: Function) {
		if (closeFunc) {
			closeFunc();
		}
	}
}
