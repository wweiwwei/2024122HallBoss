import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDef from "../../Scripts/Config/GameDef";
import ChallengePassManager from "../../Scripts/DataManager/ChallengePassManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MissionManager from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ActivityHelper from "../../Scripts/Helper/Activitys/ActivityHelper";
import BattleHelper, { BattleType } from "../../Scripts/Helper/BattleHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { ChallengePassInfoTbl } from "../tblDataManager/ChallengePassInfoTbl";
import { RewardData } from "./CongratulationWindow";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/VictoryWindow")
export default class VictoryWindow extends BaseWindow {
	@property(cc.Node) rewardContainer: cc.Node = null;
	@property(cc.Prefab) rewardPrefab: cc.Prefab = null;
	@property(cc.Label) unlockLabel: cc.Label = null;
	@property(cc.Sprite) FacilitySp: cc.Sprite = null;
	@property(cc.Node) FacilityNode: cc.Node = null;
	@property(cc.Animation) WindowAnim: cc.Animation = null;
	@property(cc.Node) DoubleDiamondBtn: cc.Node = null;
	@property(cc.Node) GetRewardBtn: cc.Node = null;
	@property(cc.Node) ExtraBtn: cc.Node = null;
	private isDoubleDiamond = false;
	private rewardInfoCallBack: Function = null;
	onShown(args?: any[]) {
		// const tbl = BattleHelper.s_instance.getBattleMapTbl();
		this.setReward(false);
		this.showSpecialReward();
		const info = BattleHelper.s_instance.getInfo();
		// // 不再显示双倍钻石
		// this.DoubleDiamondBtn.active = false;
		// this.DoubleDiamondBtn.getComponent(cc.Button).interactable = false;
		if (info.diamond <= 0 || info.option.disableDoubleDiamond) {
			this.DoubleDiamondBtn.active = false;
			this.DoubleDiamondBtn.getComponent(cc.Button).interactable = false;
		} else {
			this.DoubleDiamondBtn.active = true;
		}

		this.WindowAnim.on("stop", () => {
			this.WindowAnim.play("VictoryLoop_Ani", 0);
		});

		// this.WindowAnim.on("finished", () => {
		// 	if (info.diamond <= 0 || info.option.disableDoubleDiamond) {
		// 		this.DoubleDiamondBtn.active = false;
		// 	} else {
		// 		this.DoubleDiamondBtn.active = true;
		// 	}
		// });

		SoundTool.playEffect(GameDef.SoundVictory, 2);
		if (args && args[0] && args[0][0] === "clickshowReward") {
			this.rewardInfoCallBack = args[0][1];
		}
		this.ExtraBtn.active =
			info.battleType === BattleType.MapChallenge &&
			info.option.MapChallengeAutoShowNext;

		let lv = ChallengePassManager.s_instance.getData().curLv + 1
		let curTbl = ChallengePassManager.s_instance.getBattleMap(lv);
		if (!curTbl) {
			this.ExtraBtn.active = false;
		}

		if (info.battleType === BattleType.HistoryRecordBattle) {
			this.GetRewardBtn.getComponentInChildren(cc.Label).string = `关闭`;
		}
	}

	showSpecialReward() {
		const info = BattleHelper.s_instance.getInfo();
		if (info.option.specialRewardImg) {
			this.FacilityNode.active = true;
			this.FacilitySp.spriteFrame = info.option.specialRewardImg;
			if (info.option.specialImgScale) {
				this.FacilitySp.node.scale = info.option.specialImgScale;
			}
		} else {
			this.FacilityNode.active = false;
		}
		if (info.option.specialRewardText) {
			this.unlockLabel.string = info.option.specialRewardText;
		} else {
			this.unlockLabel.node.active = false;
		}
	}

	onHide() { }

	onClose() {
		WindowHelper.s_instance.openWnd("EndBattle", () => {
			BattleHelper.s_instance.onBattleWin();
		});
		this.scheduleOnce(() => {
			WindowHelper.s_instance.closeWnd(WindowName.Victory);
		}, 0.5);
	}

	onDoubleDiamondClick() {
		SDKManager.s_instance.showRewardVedio(
			() => {
				this.isDoubleDiamond = true;
				this.DoubleDiamondBtn.getComponent(cc.Button).interactable = false;
				this.rewardContainer.removeAllChildren();
				this.setReward(true);
			},
			null,
			"FloorBattleDoubleDiamond"
		);
	}

	@CLICKLOCK(3)
	onGetRewardClick(event: cc.Event, data: string) {
		if (data == "MapChallengeNext") {
			this.getReward(this.isDoubleDiamond, true);
		} else {
			this.getReward(this.isDoubleDiamond);
		}
		// this.onClose();
	}

	private setReward(isDouble: boolean) {
		const setReward = (id: number, count: number) => {
			const node = cc.instantiate(this.rewardPrefab);
			node.getComponent(KnapsackListItem).init(id, count);
			this.rewardContainer.addChild(node);
		};
		const info = BattleHelper.s_instance.getInfo();
		if (info.coin > 0) {
			setReward(0, info.coin);
		}
		if (info.diamond > 0) {
			setReward(1, info.diamond * (isDouble ? 2 : 1));
		}
		info.rewards.forEach((data) => {
			setReward(data.id, data.count);
		});
	}
	private getReward(isDouble: boolean, isMapChallengeNext?: boolean) {
		let rewardList: RewardData[] = [];
		const info = BattleHelper.s_instance.getInfo();
		if (isDouble) {
			if (info.diamond > 0) {
				PlayerManager.s_instance.addDiamond(info.diamond);
				rewardList.push({ id: 1, count: info.diamond });
			}
		}

		if (BattleHelper.s_instance.getBattleType() == BattleType.YearBeast) {
			// 活动道具
			let activity = ActivityHelper.s_instance.activityDailyGatherCount(0);
			if (activity) {
				activity.forEach((m) => {
					if (m.count > 0) {
						KnapsackManager.s_instance.addGoods(m.id, m.count);
						rewardList.push({ id: m.id, count: m.count });
						ActivityHelper.s_instance.saveActivityDailyGather(
							m.count,
							m.ActivityEnum
						);
					}
				});
			}
		}

		if (BattleHelper.s_instance.getBattleType() == BattleType.OutSideEnemy) {
			// 活动道具
			let activity = ActivityHelper.s_instance.activityDailyGatherCount(1);
			if (activity) {
				activity.forEach((m) => {
					if (m.count > 0) {
						KnapsackManager.s_instance.addGoods(m.id, m.count);
						rewardList.push({ id: m.id, count: m.count });
						ActivityHelper.s_instance.saveActivityDailyGather(
							m.count,
							m.ActivityEnum
						);
					}
				});
			}
		}
		if (this.rewardInfoCallBack) {
			let obtainedRewardList: RewardData[] = this.rewardInfoCallBack();
			let sum: RewardData[] = [...obtainedRewardList, ...rewardList];
			if (info?.option?.disableItemObtain) {
				this.onClose();
			} else {
				if (isMapChallengeNext) {
					this.onClose();
					this.challengeVictoryAutoShowNext();
				} else {
					WindowHelper.s_instance.openWnd("Congratulation", null, [
						{
							reward: sum,
							normalCb: this.onClose.bind(this),
							skipObtain: true,
						},
					]);
				}
			}
		} else {
			this.onClose();
		}
	}
	challengeVictoryAutoShowNext() {
		let curlv = ChallengePassManager.s_instance.getData().curLv;
		let nextTbl = ChallengePassManager.s_instance.getBattleMap(curlv);
		if (nextTbl) {
			let tbl2 = MissionManager.s_instance.getMissionLvTbl(
				nextTbl.MissionLevel
			);
			let lv = PlayerManager.s_instance.getLevel();
			if (lv < nextTbl.MissionLevel) {
				ToastHelper.showTip(`${LanguageTool.setLabelString(tbl2.LevelName)}${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.canchallenge)}`);
			} else {
				this.scheduleOnce(() => {
					WindowHelper.s_instance.openWnd("ChallengeReadyFightWindow", null, [
						nextTbl.id,
					]);
				}, 0.6);
			}
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nextlverr);
		}
	}
}
