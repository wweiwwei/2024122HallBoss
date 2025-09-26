import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import MissionManager from "../../DataManager/MissionManager";
import NetworkManager, {
	FriendData,
	playerstate,
} from "../../DataManager/NetworkManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import WindowHelper from "../../Helper/WindowHelper";
import Loader from "../../Utils/Loader";

const { ccclass, property } = cc._decorator;

enum RaceFriendListItemType {
	Invite = 0,
	Normal = 1,
}
@ccclass
export default class RaceFriendListItem extends BaseComp {
	@property(cc.Label) playerNameLabel: cc.Label = null;
	@property(cc.Sprite) playerIconSprite: cc.Sprite = null;
	@property(cc.Sprite) headFrame: cc.Sprite = null;
	@property(cc.Label) playerLevelLabel: cc.Label = null;
	@property(cc.Label) playerBattlePointLabel: cc.Label = null;

	@property(cc.Label) stateLabel: cc.Label = null;
	@property(cc.Button) inviteBtn: cc.Button = null;
	@property(cc.Label) inviteLabel: cc.Label = null;
	@property(cc.Node) captain: cc.Node = null;
	private data: FriendData;
	private type: RaceFriendListItemType;
	private leaderId: number;
	setDateInInvite(data: FriendData, state: playerstate) {
		this.type = RaceFriendListItemType.Invite;
		this.data = data;
		this.inviteBtn.node.active = false;
		this.stateLabel.node.active = false;
		if (state === "canInvite") {
			this.inviteBtn.node.active = true;
			this.inviteBtn.interactable = true;
			this.inviteLabel.string = MultilingualAllCode.RaceTeamWindow.canInvite;
		} else if (state === "hasInvite") {
			this.inviteBtn.node.active = true;
			this.inviteBtn.interactable = false;
			this.inviteLabel.string = MultilingualAllCode.RaceTeamWindow.hasInvite;
		} else if (state === "inOtherTeam") {
			this.stateLabel.node.active = true;
			this.stateLabel.string = MultilingualAllCode.RaceTeamWindow.inOtherTeam;
		} else if (state === "levelNotMatch") {
			this.stateLabel.node.active = true;
			this.stateLabel.string = MultilingualAllCode.RaceTeamWindow.levelNotMatch;
		} else if (state === "inTeam") {
			this.stateLabel.node.active = true;
			this.stateLabel.string = MultilingualAllCode.RaceTeamWindow.inTeam;
		} else if (state === "blackList") {
			this.stateLabel.node.active = true;
			this.stateLabel.string = MultilingualAllCode.RaceTeamWindow.blackList;
		}
		this.refreshPlayerInfo();
	}
	refreshPlayerInfo() {
		this.playerNameLabel.string = this.data.playerName;
		const lvTbl = MissionManager.s_instance.getMissionLvTbl(this.data.level);
		this.playerLevelLabel.string = lvTbl.LevelName;
		this.playerBattlePointLabel.string = this.data.battlePoint.toString();
		const employeeTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.data.playerIcon);
		Loader.loadEmployeeIconImg(employeeTbl.Img, (img) => {
			if (this.playerIconSprite) this.playerIconSprite.spriteFrame = img;
		});
		//头像框
		const _tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(this.data.headFrame);
		if (_tbl) {
			Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
				this.headFrame.spriteFrame = img;
			});
		}
	}
	setData(data: FriendData, leaderId: number) {
		this.type = RaceFriendListItemType.Normal;
		this.data = data;
		this.leaderId = leaderId;
		this.captain.active = this.data.playerId === leaderId;
		this.refreshPlayerInfo();
	}

	@CLICKLOCK(1)
	handleDetail() {
		if (this.type === RaceFriendListItemType.Invite) return;
		let options: { handlers: string[]; leaderId?: number } = {
			handlers: ["challenge"],
		};
		if (this.type === RaceFriendListItemType.Normal) {
			if (
				Number(GameDataManager.s_instance.getUserId()) === this.leaderId &&
				this.data.playerId !== this.leaderId
			) {
				options.handlers.push("expel", "transfer");
				options.leaderId = this.leaderId;
			}
			if (
				this.data.playerId === Number(GameDataManager.s_instance.getUserId())
			) {
				options.handlers.length = 0;
			}
		}
		WindowHelper.s_instance.openWnd("FriendDetailWindow", null, [
			{ data: this.data },
			options,
		]);
	}

	@CLICKLOCK(0.5)
	handleInvite() {
		if (this.type !== RaceFriendListItemType.Invite) return;
		NetworkManager.request("race/team/inviteFriend", {
			friendId: this.data.playerId,
		}).then((res) => {
			Dispatcher.dispatchEvent(EventName.refRaceTeamFriendList);
			Dispatcher.dispatchEvent(EventName.refreshFriendList);
		});
	}
}
