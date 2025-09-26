import Employee from "../../Scripts/Components/Games/Roles/Employee";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import SkillListItem from "../Components/UI/EmployeeDetail/SkillListItem";
import { FirstpackageTbl } from "../tblDataManager/FirstpackageTbl";
import WindowName from "./WindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/FirstPackageWindow")
export default class FirstPackageWindow extends BaseWindow {
	@property(cc.Prefab) skillItemPrefab: cc.Prefab = null;
	@property(cc.Node) employeeNode: cc.Node = null;
	@property(cc.Prefab) EmployeePrefab: cc.Prefab = null;
	@property(cc.Node) gotoBtn: cc.Node = null;
	@property(cc.Node) getRewardBtn: cc.Node = null;
	@property(cc.Node) getTwoRewardBtn: cc.Node = null;
	@property(cc.Node) getThirdRewardBtn: cc.Node = null;
	@property(cc.Float) employeeScale = 3;
	@property(cc.Node) showItemNodes: cc.Node[] = [];
	@property(cc.SpriteFrame) BtnSf: cc.SpriteFrame[] = [];
	@property(SkillListItem) skillItem: SkillListItem = null;
	@property(SkillListItem) skillItem2: SkillListItem = null;
	onShown(args?: any[]) {
		const employeeNode = cc.instantiate(this.EmployeePrefab);
		this.employeeNode.addChild(employeeNode);

		const _firstData: FirstpackageTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllFirstpackageTbl()
		)[0];
		const id1 = _firstData.Material[0];
		const id2 = _firstData.Material[2];
		const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id1);
		employeeNode.scale = this.employeeScale;
		employeeNode.getComponent(Employee).init(id1, true);
		// this.nameLbl.string = tbl.Name;
		// this.qualitySp.spriteFrame = this.qualityImg[tbl.Quality];
		// const skillNode = cc.instantiate(this.skillItemPrefab);
		// this.skillContent.addChild(skillNode);
		// skillNode.getComponent(SkillListItem).init(tbl.SpecialSkill);
		// const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(tbl.SpecialSkill);
		// this.skillName.string = skillTbl.Name;
		// UIHelper.setMultiPartLabel(this.skillDescription, [skillTbl.Description, ""]);
		const tbl2 = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id2);
		this.skillItem.init(tbl.SpecialSkill[0])
		// this.skillItem2.init(tbl2.SpecialSkill[0])
		this.getRewardBtn.on(
			cc.Node.EventType.TOUCH_END,
			() => {
				this.onGetRewardClick(1);
			},
			this
		);

		if (this.getTwoRewardBtn)
			this.getTwoRewardBtn.on(
				cc.Node.EventType.TOUCH_END,
				() => {
					this.onGetRewardClick(2);
				},
				this
			);

		if (this.getThirdRewardBtn)
			this.getThirdRewardBtn.on(
				cc.Node.EventType.TOUCH_END,
				() => {
					this.onGetRewardClick(3);
				},
				this
			);

		this.fristPackage();
	}

	@message(EventName.fristPackage)
	fristPackage() {
		let _firstData: FirstpackageTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllFirstpackageTbl()
		);

		let index = 0
		for (let i = 2; i < _firstData[0].Material.length - 1; i += 2) {
			let info1 = _firstData[0].Material[i]
			let info2 = _firstData[0].Material[i + 1]
			this.showItemNodes[index]
				.getComponent(KnapsackListItem)
				.init(info1, info2);
			index++
		}

		// let num = 0;
		// for (let i = 1; i < _firstData.length; i++) {
		// 	let awardArr = _firstData[i]; // 获取第一条
		// 	if (awardArr.Diamond > 0) {
		// 		this.showItemNodes[num]
		// 			.getComponent(KnapsackListItem)
		// 			.init(1, awardArr.Diamond);
		// 		num++;
		// 	}
		// 	if (awardArr.Coin > 0) {
		// 		this.showItemNodes[num]
		// 			.getComponent(KnapsackListItem)
		// 			.init(0, awardArr.Coin);
		// 		num++;
		// 	}
		// 	if (awardArr.Material.length > 0) {
		// 		this.showItemNodes[num]
		// 			.getComponent(KnapsackListItem)
		// 			.init(awardArr.Material[0], awardArr.Material[1]);
		// 		num++;
		// 	}
		// }

		this.gotoBtn.active = !PlayerManager.s_instance.isRecharge();

		this.getRewardBtn.active =
			PlayerManager.s_instance.canObtainFirstPackage(1);
		// this.getTwoRewardBtn.getComponent(cc.Sprite).spriteFrame =
		// 	PlayerManager.s_instance.canObtainFirstPackage(2)
		// 		? this.BtnSf[0]
		// 		: this.BtnSf[1];
		// this.getThirdRewardBtn.getComponent(cc.Sprite).spriteFrame =
		// 	PlayerManager.s_instance.canObtainFirstPackage(3)
		// 		? this.BtnSf[0]
		// 		: this.BtnSf[1];
	}

	// 去商场
	onGotoClick() {
		WindowHelper.s_instance.closeWnd(WindowName.FirstPackage, () => {
			WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
				{ shopType: "normal" },
			]);
		});
	}

	// 领取奖励
	onGetRewardClick(dayNubmer: number) {
		if (PlayerManager.s_instance.canObtainFirstPackage(dayNubmer)) {
			PlayerManager.s_instance.obtainFirstPackageReward(dayNubmer);
		} else {
			//
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.timetip2);
		}
	}

	onHide() { }
}
