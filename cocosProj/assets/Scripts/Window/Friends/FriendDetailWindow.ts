import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import MissionManager from "../../../Scripts/DataManager/MissionManager";
import NetworkManager, { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import BattleHelper from "../../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../../Scripts/Helper/BattleInfoBuilder";
import BattleNetWorkHelper from "../../../Scripts/Helper/BattleNetWorkHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import { ReadyFightInitObject } from "../CommonReadyFightWindow";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FriendDetailWindow extends BaseWindow {
	@property(cc.Label) playerNameLabel: cc.Label = null;
	@property(cc.Sprite) playerIconSprite: cc.Sprite = null;
	@property(cc.Sprite) headFrame: cc.Sprite = null;
	@property(cc.Label) playerLevelLabel: cc.Label = null;
	@property(cc.Label) playerBattlePointLabel: cc.Label = null;
	@property([cc.Button]) handleBtns: cc.Button[] = [];
	private data: FriendData;
	private readonly handleNames: string[] = [
		"challenge",
		"delete",
		"expel",
		"transfer",
	];
	private handleBtnsMap: { [name: string]: cc.Button } = {};

	private handlers: string[] = [];
	onShown(
		args: [
			require: { data: FriendData },
			options?: { handlers?: string[]; leaderId?: number }
		]
	) {
		this.handleNames.forEach((name, idx) => {
			this.handleBtnsMap[name] = this.handleBtns[idx];
		});
		this.data = args[0].data;
		this.playerNameLabel.string = this.data.playerName;
		const lvTbl = MissionManager.s_instance.getMissionLvTbl(this.data.level);
		this.playerLevelLabel.string = lvTbl.LevelName;
		this.playerBattlePointLabel.string = this.data.battlePoint.toString();
		const employeeTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(this.data.playerIcon);
		Loader.loadEmployeeIconImg(employeeTbl.Img, (img) => {
			if (this.playerIconSprite) {
				this.playerIconSprite.spriteFrame = img;
			}
		});
		this.handleBtns.forEach((btn) => (btn.node.active = false));
		if (args && args[1]?.handlers) {
			this.handlers = args[1]?.handlers;
			this.handlers.forEach((name) => {
				if (this.handleBtnsMap[name]) {
					this.handleBtnsMap[name].node.active = true;
				}
			});
		}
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

	onHide() { }

	@CLICKLOCK(5)
	handleChallenge() {
		NetworkManager.request("friends/getFriendTeam", {
			friendId: this.data.playerId,
		}).then((res) => {
			const EnemyTeam = BattleNetWorkHelper.infoObjectToData(res.team);
			WindowHelper.s_instance.openWnd("CommonReadyFight", null, [
				new ReadyFightInitObject(
					this.data.playerIcon,
					this.data.playerName,
					EnemyTeam,
					[],
					(playerTeam: number[]) => {
						BattleHelper.s_instance.initWithInfo(
							BattleInfoBuilder.buildFriendBattleInitInfo(playerTeam, EnemyTeam)
						);
					},
					null,
					{
						showEnemyInsteadReward: true,
					}
				), null]);
		});
	}

	@CLICKLOCK(1)
	hanleDeleteFriend() {
		WindowHelper.s_instance.openWnd("CommonConfirm", null, [
			"是否要解除好友关系",
			() => {
				NetworkManager.request("friends/deleteFriend", {
					friendId: this.data.playerId,
				}).then((data) => {
					Dispatcher.dispatchEvent(EventName.refreshFriendList);
					WindowHelper.s_instance.closeWnd(WindowName.FriendDetailWindow);
				});
			},
		]);
	}

	@CLICKLOCK(1)
	handleExpel() {
		WindowHelper.s_instance.openWnd("CommonConfirmEX", null, [
			{ tip: "是否要踢掉玩家?" },
			{
				succ_cb: (param: any) => {
					NetworkManager.request("race/team/kickPlayer", {
						targetId: this.data.playerId,
						addBlackList: param?.isCheck,
					}).then((data) => {
						Dispatcher.dispatchEvent(EventName.refreshFriendList);
						WindowHelper.s_instance.closeWnd(WindowName.FriendDetailWindow);
					});
				},
				succ_extra_toggle: { tip: "永久删除" },
			},
		]);
	}

	@CLICKLOCK(1)
	handleTransfer() {
		WindowHelper.s_instance.openWnd("CommonConfirm", null, [
			"是否要转移队长?",
			() => {
				NetworkManager.request("race/team/setLeader", {
					targetId: this.data.playerId,
				}).then((data) => {
					Dispatcher.dispatchEvent(EventName.refreshFriendList);
					WindowHelper.s_instance.closeWnd(WindowName.FriendDetailWindow);
				});
			},
		]);
	}
}
