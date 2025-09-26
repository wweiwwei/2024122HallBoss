import MissionListItem from "../../Scripts/Components/UI/Mission/MissionListItem";
import RequireItemIcon from "../../Scripts/Components/UI/Mission/RequireItemIcon";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { MissionRequireState, LvMissionDataHelper } from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WeakGuideHelper from "../../Scripts/Helper/WeakGuideHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import WindowName from "./WindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MissionDetailWindow")
export default class MissionDetailWindow extends BaseWindow {
	// @property([cc.Node])
	// unLockLabels:cc.Node[] = [];

	@property([cc.Color]) LabelColor: cc.Color[] = [];
	@property(cc.Node) upgradeBtn: cc.Node = null;
	@property(cc.Node) upgradeBtnRedDot: cc.Node = null;
	@property(MissionListItem) missionListItem: MissionListItem = null;
	@property(cc.Node) MainWindow: cc.Node = null;
	@property(cc.Label) MissionNameLabel: cc.Label = null;
	@property(cc.Sprite) MissionIconSp: cc.Sprite = null;
	@property(cc.Node) requireNode: cc.Node = null;
	@property(cc.Node) completeNode: cc.Node = null;
	@property(cc.Prefab) requireIconPrefab: cc.Prefab = null;
	@property(cc.Node) requireContentNode: cc.Node = null;
	@property(cc.Label) techReward: cc.Label = null;
	@property(cc.Label) techDescription: cc.Label = null;
	@property(cc.Sprite) MissionIconBg: cc.Sprite = null;
	@property([cc.SpriteFrame]) MissionIconBgImg: cc.SpriteFrame[] = [];
	@property([cc.SpriteFrame]) BtnBgs: cc.SpriteFrame[] = [];
	@property(cc.Node) preTech: cc.Node = null;
	private chosenMission: number;
	private requireItems: RequireItemIcon[] = [];

	onShown(args?: any[]) {
		if (args) {
			const initId = args[0];
			this.chosenMission = initId;
		}
		for (let i = 0; i < 2; i++) {
			const node = cc.instantiate(this.requireIconPrefab);
			this.requireContentNode.addChild(node);
			const comp = node.getComponent(RequireItemIcon);
			this.requireItems.push(comp);
		}
		this.refMission();
	}

	onHide() { }

	@message(EventName.refMission)
	refMission() {
		this.refIcon();
		this.refUpgradeBtn();
		// this.refReward();
		this.refRequire();
		this.missionListItem.init(this.chosenMission);
	}

	private refIcon() {
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(this.chosenMission);
		Loader.loadMissionImg(tbl.Icon, (img: cc.SpriteFrame) => {
			this.MissionIconSp.spriteFrame = img;
			this.MissionIconSp.node.height = img.getRect().height;
			this.MissionIconSp.node.width = img.getRect().width;
			this.MissionIconSp.node.scale =
				70 / Math.max(img.getRect().height, img.getRect().width);
		});
		this.MissionIconBg.spriteFrame = this.MissionIconBgImg[tbl.Color];
		this.MissionNameLabel.string = tbl.LevelName;
		this.techReward.string = tbl.BuffDescription;
		this.techDescription.string = tbl.ScienceDescription;
	}

	private refRequire() {
		// 升级需要
		const isComplete = MissionManager.s_instance.isMissionComplete(
			this.chosenMission
		);
		if (isComplete) {
			this.requireNode.active = false;
		}
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMissionTblById(this.chosenMission);
		if (tbl.TrophyRequire > 0 || tbl.CoinRequire > 0) {
			if (tbl.TrophyRequire > 0) {
				const trophy = PlayerManager.s_instance.getTrophy();
				if (trophy >= tbl.TrophyRequire || isComplete) {
					this.requireItems[0].init(2, tbl.TrophyRequire, this.LabelColor[0]);
					if (isComplete) {
						this.requireItems[0].setComplete();
					}
				} else {
					this.requireItems[0].init(2, tbl.TrophyRequire, this.LabelColor[1]);
				}
			} else {
				this.requireItems[0].node.active = false;
			}

			if (tbl.CoinRequire > 0) {
				const coin = PlayerManager.s_instance.getMoney();
				if (coin >= tbl.CoinRequire || isComplete) {
					this.requireItems[1].init(0, tbl.CoinRequire, this.LabelColor[0]);
					if (isComplete) {
						this.requireItems[1].setComplete();
					}
				} else {
					this.requireItems[1].init(0, tbl.CoinRequire, this.LabelColor[1]);
				}
			} else {
				this.requireItems[1].node.active = false;
			}
		} else {
			this.requireNode.active = false;
		}
	}

	private refUpgradeBtn() {
		if (MissionManager.s_instance.isMissionComplete(this.chosenMission)) {
			this.upgradeBtn.active = false;
			this.completeNode.active = true;
		} else {
			this.upgradeBtn.active = true;
			this.completeNode.active = false;
			if (
				MissionManager.s_instance.getMissionRequireState(this.chosenMission) ===
				MissionRequireState.CAN_COMPLETE
			) {
				this.upgradeBtnRedDot.active = true;
				// this.upgradeBtn.getComponent(cc.Button).interactable = true;
			} else {
				this.upgradeBtnRedDot.active = false;
				// this.upgradeBtn.getComponent(cc.Button).interactable = false;
			}

			if (
				MissionManager.s_instance.getMissionRequireState(this.chosenMission) ===
				MissionRequireState.NEED_COMPLETE_MISSION
			) {
				this.upgradeBtn.getComponent(cc.Sprite).spriteFrame = this.BtnBgs[0];
				this.upgradeBtn.getChildByName("text").getComponent(cc.Label).string =
					MultilingualAllCode.GameDef.MissionBtnStr_Goto;
			} else {
				this.upgradeBtn.getComponent(cc.Sprite).spriteFrame = this.BtnBgs[1];
				this.upgradeBtn.getChildByName("text").getComponent(cc.Label).string =
					MultilingualAllCode.GameDef.MissionBtnStr_Learn;
			}
		}
	}

	onCompleteMissionClick() {
		const CompleteState = MissionManager.s_instance.getMissionRequireState(
			this.chosenMission
		);
		if (CompleteState === MissionRequireState.CAN_COMPLETE) {
			MissionManager.s_instance.obtainMissionReward(this.chosenMission);
			WindowHelper.s_instance.closeWnd(WindowName.MissionDetail, () => {
				SoundTool.playEffect(GameDef.SoundKnowledge);
			});
		} else if (CompleteState === MissionRequireState.NEED_COIN) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
		} else if (CompleteState === MissionRequireState.NEED_TROPHY) {
			let result = WeakGuideHelper.s_instance.TrophyGetHelp();
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text3, [result.tip.toString()]),
				() => {
					WindowHelper.s_instance.openWnd(result.window, null);
					this.onCloseBtnClicked(null, "MissionDetail");
					WindowHelper.s_instance.closeWnd(WindowName.Mission);
				},
				null,
				MultilingualAllCode.Global.common_tip.confirm,
				MultilingualAllCode.Global.common_tip.cancel,
			]);
		} else if (CompleteState === MissionRequireState.NEED_UNLOCK_PRE) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mission_3);
			cc.tween(this.preTech).blink(3, 3).start();
		} else if (CompleteState === MissionRequireState.NEED_COMPLETE_MISSION) {
			// ToastHelper.showTip(GameDef.ToastTips_Mission_4);
			const data =
				MissionManager.s_instance.getMissionData()[this.chosenMission];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMissionTblById(data.id);
			WindowHelper.s_instance.closeWnd(WindowName.MissionDetail, () => {
				LvMissionDataHelper.goToMission(
					tbl.DemandType,
					tbl.TargetId,
					WindowName.Mission
				);
			});
		} else if (CompleteState === MissionRequireState.NEED_UPGRADE) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mission_7);
		}
	}
}
