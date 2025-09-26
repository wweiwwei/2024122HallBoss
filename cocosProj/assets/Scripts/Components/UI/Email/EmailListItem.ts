import EventName from "../../../Config/EventName";
import EmailManager from "../../../DataManager/EmailManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import NetworkManager, {
	FriendData,
} from "../../../DataManager/NetworkManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import DateTool from "../../../Utils/DateTool";
import Global from "../../../Utils/Global";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/Email/EmailListItem")
export default class EmailListItem extends BaseComp {
	@property(cc.Prefab) rewardItemPrefab: cc.Prefab = null;
	@property(cc.Node) rewardContainer: cc.Node = null;
	@property(cc.Label) remainTimeLabel: cc.Label = null;
	@property(cc.Label) titleLabel: cc.Label = null;
	@property(cc.Label) btnLabel: cc.Label = null;
	private id: number | string;
	private displayType: "email" | "raceInvite" = "email";
	private invitation: FriendData & { teamId: number };
	init(id: number | string) {
		this.displayType = "email";
		this.id = id;
		const data = EmailManager.s_instance
			.getEmail()
			.filter((e) => e.id === id)[0];
		if (!data) {
			this.node.active = false;
			return;
		}
		this.node.active = true;
		const rewardList = EmailManager.s_instance.getRewardList(data);
		this.rewardContainer.removeAllChildren();
		rewardList.forEach((reward) => {
			if (
				GameDataManager.s_instance.getConfigPool().getChargeTblById(reward.id)
			) {
				// 现金道具不展示图标
				return;
			}
			const node = cc.instantiate(this.rewardItemPrefab);
			node.getComponent(KnapsackListItem).init(reward.id, reward.count);
			this.rewardContainer.addChild(node);
		});
		this.titleLabel.string = data.title;
		const now = GameDataManager.s_instance.getDateNow();
		this.remainTimeLabel.string = `${MultilingualAllCode.EmailListItem.text1} ??value1==${DateTool.formatToDDHH(
			data.validity_time - now
		)}`;
		this.btnLabel.string = MultilingualAllCode.Global.common_tip.recv;
	}
	initRaceInvite(invitation: FriendData & { teamId: number }): void {
		this.displayType = "raceInvite";
		this.titleLabel.string = `${MultilingualAllCode.EmailListItem.text2} ??value1==${invitation.playerName}`;
		this.remainTimeLabel.string = "";
		this.btnLabel.string = MultilingualAllCode.EmailListItem.text8;
		this.invitation = invitation;
		this.rewardContainer.removeAllChildren();
	}
	@CLICKLOCK(0.2)
	onGetRewardClicked() {
		if (this.displayType === "email") {
			Dispatcher.dispatchEvent(EventName.showEmailWaiting);
			EmailManager.s_instance
				.obtainEmailReward(this.id)
				.then(() => {
					Dispatcher.dispatchEvent(EventName.hideEmailWaiting);
				})
				.catch(() => {
					Dispatcher.dispatchEvent(EventName.hideEmailWaiting);
				});
		} else if (this.displayType === "raceInvite") {
			let text = `${MultilingualAllCode.EmailListItem.text3} ??value1==${Global.s_instance.avatar.playerName} &&value2==${this.invitation.playerName} &&value3==${this.invitation.playerId})`;
			WindowHelper.s_instance.openWnd("RaceConfirmWindow", null, [
				{
					title: MultilingualAllCode.EmailListItem.text9,
					header: MultilingualAllCode.EmailListItem.text10,
					text: text,
					cb_cancel: () => {
						NetworkManager.request("race/team/refuseInvitation", {
							teamId: this.invitation.teamId,
							friendId: this.invitation.playerId,
						}).then(() => {
							ToastHelper.showTip(
								MultilingualAllCode.Global.common_tip.refuse_succ
							);
							Dispatcher.dispatchEvent(EventName.refRaceInviteState);
						});
					},
					cb_confirm: () => {
						NetworkManager.request("race/team/acceptInvitation", {
							teamId: this.invitation.teamId,
							friendId: this.invitation.playerId,
						}).then(() => {
							ToastHelper.showTip(
								MultilingualAllCode.Global.common_tip.join_succ
							);
							Dispatcher.dispatchEvent(EventName.refRaceInviteState);
						});
					},
				},
			]);
		}
	}

	onMailClick() {
		if (this.displayType === "email") {
			WindowHelper.s_instance.openWnd("EmailDetail", null, [this.id]);
		}
	}
}
