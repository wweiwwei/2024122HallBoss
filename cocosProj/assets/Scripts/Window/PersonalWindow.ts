import EventName from "../../Scripts/Config/EventName";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { LvMissionDataHelper, LvMissionData, MissionState } from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WeakGuideHelper from "../../Scripts/Helper/WeakGuideHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import Global from "../../Scripts/Utils/Global";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import UIHelper from "../../Scripts/Utils/UIHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/PersonalWindow")
export default class PersonalWindow extends BaseWindow {
	@property(cc.Label) LvName: cc.Label = null;
	@property(cc.Sprite) LvIcon: cc.Sprite = null;
	@property(cc.Label) descriptionLabel: cc.Label = null;
	@property([cc.Label]) unlockContentLabel: cc.Label[] = [];
	@property(cc.Button) LevelUpgradeButton: cc.Button = null;
	@property(cc.Node) trophyRequireLabelNode: cc.Node = null;
	@property([cc.Color]) LabelColors: cc.Color[] = [];
	@property(cc.Node) GuideNode: cc.Node = null;
	@property([cc.Node]) NormalNode: cc.Node[] = [];
	// @property(cc.Node)  BlockNode: cc.Node = null;
	@property(cc.Label) MakeBuffLabel: cc.Label = null;
	@property(cc.Layout) BgLayout: cc.Layout = null;
	@property(cc.Label) nameLabel: cc.Label = null;
	@property(cc.Label) fightingLabel: cc.Label = null;
	@property(cc.Label) titleLabel: cc.Label = null;
	@property(cc.Label) staffCountLabel: cc.Label = null;
	@property(cc.Sprite) headIcon: cc.Sprite = null;
	@property(cc.Sprite) headFrameIcon: cc.Sprite = null;
	@property(cc.Node) headFrameEmptyBg: cc.Node = null;
	onShown(args?: any[]) {
		this.GuideNode.active = false;
		this.refMission();
		const lv = PlayerManager.s_instance.getLevel();
		const tbl = MissionManager.s_instance.getMissionLvTbl(lv);
		// const buff = 100 - tbl.MaterialAdd / 100;
		// this.MakeBuffLabel.node.active = buff > 0.1;
		const buff = tbl.MaterialAdd / 100 - 100;
		this.MakeBuffLabel.node.active = buff > 1;
		this.MakeBuffLabel.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.LvMakeBuffString, [buff.toString()]);
		this.LvName.string = tbl.LevelName;
		this.descriptionLabel.string = tbl.Txt;

		Loader.loadLvIconImg(tbl.Icon, (img: cc.SpriteFrame) => {
			this.LvIcon.spriteFrame = img;
		});

		// 新设施
		if (tbl.UnlockFacilityId[0]) {
			this.unlockContentLabel[0].node.parent.active = true;
			let facilityStr: string[] = [];
			tbl.UnlockFacilityId.forEach((id) => {
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getFacilityTblById(id);
				facilityStr.push(tbl.Name);
			});
			this.unlockContentLabel[0].string = facilityStr.join(
				MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor
			);
		} else {
			this.unlockContentLabel[0].node.parent.active = false;
		}
		// 新角色
		// if(tbl.UnlockEmployee[0]){
		//     this.unlockContentLabel[1].node.parent.active = true;
		//     let employeeStr:string[] = [];
		//     tbl.UnlockEmployee.forEach(id=>{
		//         const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
		//         employeeStr.push(tbl.Name);
		//     })
		//     this.unlockContentLabel[1].string = employeeStr.join(MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor)
		// }else{
		//     this.unlockContentLabel[1].node.parent.active = false;
		// }
		this.unlockContentLabel[1].node.parent.active = false;

		// 解锁楼层
		if (tbl.UnlockFloor) {
			this.unlockContentLabel[2].node.parent.active = true;
			this.unlockContentLabel[2].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MissionDescription.UnlockFloorDescription, [`${(tbl.UnlockFloor + 1)}`]);
		} else {
			this.unlockContentLabel[2].node.parent.active = false;
		}

		// 新功能
		const unlockSystemStrs = LvMissionDataHelper.getMissionSystemUnlock(tbl.id);
		if (unlockSystemStrs.length > 0) {
			this.unlockContentLabel[3].node.parent.active = true;
			this.unlockContentLabel[3].string = unlockSystemStrs.join(
				MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor
			);
		} else {
			this.unlockContentLabel[3].node.parent.active = false;
		}

		// 菜谱等级上限
		if (tbl.FomulaLv) {
			this.unlockContentLabel[4].node.parent.active = true;
			this.unlockContentLabel[4].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MissionDescription.FormulaLvLimit, [`${tbl.FomulaLv}`]);
		} else {
			this.unlockContentLabel[4].node.parent.active = false;
		}

		// 设施等级上限
		if (tbl.FacilityLv) {
			this.unlockContentLabel[5].node.parent.active = true;
			this.unlockContentLabel[5].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MissionDescription.FacilityLvLimit, [`${tbl.FacilityLv}`]);
		} else {
			this.unlockContentLabel[5].node.parent.active = false;
		}
		this.updatePersonal();
	}

	onHide() { }

	@message(EventName.Presonal)
	updatePersonal() {
		const tbl = MissionManager.s_instance.getMissionLvTbl(
			PlayerManager.s_instance.getLevel()
		);
		let totalNegociation = 0;
		const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
		EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = FacilityManager.s_instance.getDormitoryCapacity();
		const StaffCount = Math.min(EmployeeList.length, Limit);
		for (let i = 0; i < StaffCount; i++) {
			totalNegociation += EmployeeList[i].getBattlePoint();
		}

		this.titleLabel.string = tbl.LevelName;
		this.nameLabel.string = Global.s_instance.avatar.playerName;
		this.fightingLabel.string = `${totalNegociation} `;
		this.staffCountLabel.string = `${MultilingualAllCode.PersonalWindow.text1} ??value1==${EmployeeManager.s_instance.getEmployeeList().length}`;
		// 熊管家
		const tbl2: EmployeeTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(Global.s_instance.avatar.playerIcon);
		Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
			this.headIcon.spriteFrame = img;
		});
		//头像框
		const _tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(Global.s_instance.avatar.headFrame);
		if (_tbl) {
			Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
				this.headFrameIcon.spriteFrame = img;
			});
		}
	}

	onLvUpBtnClick() {
		const isMaxLv = MissionManager.s_instance.isMaxMissionLv();
		if (isMaxLv) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mission_3);
			return;
		}
		const dataList: LvMissionData[] = ArrayTool.ObjectToArray(
			MissionManager.s_instance.getMissionData()
		);
		const unComplete = dataList.some(
			(data) => LvMissionDataHelper.getState(data) !== MissionState.HAVE_GET
		);
		if (unComplete) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mission_5);
			return;
		}
		let TrophyEnough = false;
		const nextlv = PlayerManager.s_instance.getLevel() + 1;
		const tbl = MissionManager.s_instance.getMissionLvTbl(nextlv);
		if (tbl) {
			const trophy = PlayerManager.s_instance.getTrophy();
			if (trophy < tbl.TrophyRequire) {
				let result = WeakGuideHelper.s_instance.TrophyGetHelp();
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text3, [result.tip.toString()]),
					() => {
						WindowHelper.s_instance.openWnd(result.window, null);
						this.onCloseBtnClicked(null, "Personal");
					},
					null,
					MultilingualAllCode.Global.common_tip.confirm,
					MultilingualAllCode.Global.common_tip.cancel,
				]);
				return;
			} else {
				TrophyEnough = true;
			}
		}
		if (TrophyEnough) {
			WindowHelper.s_instance.closeWnd(WindowName.Personal, () => {
				WindowHelper.s_instance.openWnd("Upgrade");
			});
		}
	}

	@message([EventName.refMission, EventName.refTrophy])
	refMission() {
		if (MissionManager.s_instance.isMaxMissionLv()) {
			// this.BlockNode.active = true;
			this.NormalNode.forEach((node) => {
				node.active = false;
			});
			this.BgLayout.paddingBottom = 70;
		} else {
			// this.BlockNode.active = false;
			this.NormalNode.forEach((node) => {
				node.active = true;
			});
			const trophy = PlayerManager.s_instance.getTrophy();
			const lv = PlayerManager.s_instance.getLevel();
			const trophyRequire = MissionManager.s_instance.getMissionLvTbl(
				lv + 1
			).TrophyRequire;
			UIHelper.setMultiPartLabel(
				this.trophyRequireLabelNode,
				[
					numToString.s_instance.getNumStringOn10000(trophy),
					"/" + numToString.s_instance.getNumStringOn10000(trophyRequire),
				],
				[trophy >= trophyRequire ? this.LabelColors[0] : this.LabelColors[1]]
			);
		}
	}

	@message([EventName.refMission, EventName.refLevel])
	refGuide() {
		this.GuideNode.active = MissionManager.s_instance.canUpgrade();
	}

	// 打开修改名字弹窗
	openRenameHandle() {
		WindowHelper.s_instance.openWnd("RenameWindow");
	}

	// 替换头像
	openReplaceHeadHandle() {
		WindowHelper.s_instance.openWnd("ReplaceHeadWindow");
	}
	// 替换头像
	openReplaceHeadFrameHandle() {
		WindowHelper.s_instance.openWnd("ReplaceHeadFrameWindow");
	}
}
