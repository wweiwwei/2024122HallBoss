import PeakArenaBetHistoryListItem from "../../../Scripts/Components/UI/Arena/PeakArenaBetHistoryListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import NetworkManager, { PeakArenaFinalsInfo, PeakArenaPlayerListResult } from "../../../Scripts/DataManager/NetworkManager";
import { Dispatcher } from "../../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import CommonPlayerHead from "../Common/CommonPlayerHead";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PeakArenaBetWindow extends BaseWindow {
	@property(cc.Prefab) peakArenaBetHistoryPrefab: cc.Prefab = null;
	@property(cc.Label) wndTitle: cc.Label = null;

	@property(cc.Node) betNode: cc.Node = null;
	@property(cc.Button) leftBetBtn: cc.Button = null;
	@property(CommonPlayerHead) leftPlayer: CommonPlayerHead = null;
	@property(cc.Button) rightBetBtn: cc.Button = null;
	@property(CommonPlayerHead) rightPlayer: CommonPlayerHead = null;
	@property(cc.Label) betTime: cc.Label = null;
	@property(cc.Label) betTitle: cc.Label = null;
	@property(cc.Node) bet: cc.Node = null;
	@property(cc.Node) nobet: cc.Node = null;

	@property(cc.Node) recordNode: cc.Node = null;
	@property(cc.ScrollView) recordScrollView: cc.ScrollView = null;
	@property(cc.Node) recordContent: cc.Node = null;
	private historyList: PeakArenaBetHistoryListItem[] = [];

	private cur_state: PeakArenaFinalsInfo = null;
	private player_list: PeakArenaPlayerListResult = null;
	private cur_bet_idx: number = 0;
	private cur_page: "bet" | "record" = "bet";
	onShown(args: ["bet" | "record", number]) {
		this.cur_page = args[0];
		if (this.cur_page === "bet") {
			this.cur_bet_idx = args[1];
			this.wndTitle.string = "gkey_4432";
		} else {
			this.wndTitle.string = "gkey_4431";
		}
		Promise.all([
			NetworkManager.request("peakarena/state", {}),
			NetworkManager.request("peakarena/finalsInfo", {}),
		]).then(([data1, data2]) => {
			if (data1.state === "finals") {
				this.cur_state = data1;
				this.player_list = data2.result;
				this.refstate();
				this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER);
			}
		});
	}
	ref() {
		Promise.all([
			NetworkManager.request("peakarena/state", {}),
			NetworkManager.request("peakarena/finalsInfo", {}),
		]).then(([data1, data2]) => {
			if (data1.state === "finals") {
				this.cur_state = data1;
				this.player_list = data2.result;
				this.refstate();
			}
		});
	}
	onHide() { }
	refstate() {
		this.betNode.active = this.cur_page === "bet";
		this.recordNode.active = this.cur_page === "record";
		if (this.cur_page === "bet") {
			this.refBet();
		} else if (this.cur_page === "record") {
			this.refRecord();
		}
	}
	refBet() {
		this.bet.active = this.cur_state.stage !== 4;
		this.nobet.active = this.cur_state.stage === 4;
		if (this.cur_state.stage === 4) {
			return;
		}

		this.leftBetBtn.interactable = true;
		this.rightBetBtn.interactable = true;
		let stageMap = {
			0: "gkey_5192",
			1: "gkey_5193",
			2: "gkey_5194",
			3: "gkey_5195",
			4: "gkey_5828",
		};
		this.betTitle.string = `${stageMap[this.cur_state.stage]}`;

		let curGroup = this.player_list.filter(
			(item) => item.win === this.cur_state.stage
		);
		if ((this.cur_bet_idx + 1) * 2 > curGroup.length) {
			this.cur_bet_idx = 0;
		} else if (this.cur_bet_idx < 0) {
			this.cur_bet_idx = Math.ceil(curGroup.length / 2) - 1;
		}
		let CurStageBets = this.cur_state.betHistory.filter(
			(item) => item.stage === this.cur_state.stage + 1
		);

		let infos = [
			curGroup[this.cur_bet_idx * 2],
			curGroup[this.cur_bet_idx * 2 + 1],
		];
		let players = [this.leftPlayer, this.rightPlayer];
		let btns = [this.leftBetBtn, this.rightBetBtn];

		let myId = Number(GameDataManager.s_instance.getUserId());
		let cantBet = curGroup.some((info) => info?.playerId == myId); //自己参赛的话不能竞猜，除非自己被淘汰
		infos.forEach((info, idx) => {
			if (!info) {
				btns[idx].interactable = false;
				btns[idx].node.getComponentInChildren(cc.Label).string = "gkey_4434";
			} else if (info) {
				players[idx].initWithFriendData(info);
				if (cantBet) {
					btns[idx].interactable = false;
					btns[idx].node.getComponentInChildren(cc.Label).string = "gkey_4434";
				} else if (CurStageBets.length === 0) {
					//本轮还没有下注
					btns[idx].interactable = true;
					btns[idx].node.getComponentInChildren(cc.Label).string = "gkey_4434";
				} else {
					if (CurStageBets.some((bet) => bet.id === info.playerId)) {
						//已经下注，正是此玩家
						btns[idx].interactable = false;
						btns[idx].node.getComponentInChildren(cc.Label).string = "gkey_5829";
					} else {
						//已经下注，不是此玩家
						btns[idx].interactable = false;
						btns[idx].node.getComponentInChildren(cc.Label).string = "gkey_4434";
					}
				}
			}
		});
		const now = GameDataManager.s_instance.getPerformTime();
		if (!(now > this.cur_state.betTime[0] && now < this.cur_state.betTime[1])) {
			this.leftBetBtn.interactable = false;
			this.rightBetBtn.interactable = false;
		}
	}
	onHanderBtnClicked(event: any, data: string) {
		if (data == "left" || data == "right") {
			let curGroup = this.player_list.filter(
				(item) => item.win === this.cur_state.stage
			);
			let Info = curGroup[this.cur_bet_idx * 2 + (data == "left" ? 0 : 1)];
			if (Info) {
				NetworkManager.request("peakarena/finalsBet", {
					betId: Info.playerId,
				}).then((msg) => {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.betfinish);
					this.ref();
					Dispatcher.dispatchEvent(EventName.refPeakArenaFinalsState);
				});
			}
		}
	}
	onChangeBet(_: cc.Event, data: string) {
		// if (data == 'left' || data == 'right') {
		//     this.cur_bet_idx += (data == 'left' ? -1 : 1)
		//     this.refBet()
		// }
	}
	updateTime() {
		if (this.cur_page !== "bet") {
			return;
		}
		const now = GameDataManager.s_instance.getPerformTime();
		if (now < this.cur_state.betTime[0]) {
			let time = DateTool.formatMillisecondTohhmmss(
				this.cur_state.betTime[0] - now
			);
			this.betTime.string = LanguageTool.paramAppend("gkey_5203", [time.toString()]);
		} else if (now < this.cur_state.betTime[1]) {
			let time = DateTool.formatMillisecondTohhmmss(
				this.cur_state.betTime[1] - now
			);
			this.betTime.string = LanguageTool.paramAppend("gkey_5204", [time.toString()]);
		} else {
			this.betTime.string = "gkey_5202";
			this.leftBetBtn.interactable = false;
			this.rightBetBtn.interactable = false;
		}
	}
	refRecord() {
		//竞猜记录
		this.historyList.forEach((item, idx) => {
			item.node.active = false;
		});
		this.cur_state.betHistory.forEach((item, idx) => {
			let cur_stage_list = this.player_list.filter(
				(pl) => pl.win >= item.stage - 1
			);
			// if (cur_stage_list.length === 0) { return }//排除已下注但结果还没出来的情况
			if (!this.historyList[idx]) {
				let item = cc.instantiate(this.peakArenaBetHistoryPrefab);
				item.parent = this.recordContent;
				this.historyList[idx] = item.getComponent(PeakArenaBetHistoryListItem);
			}

			let cur_idx = cur_stage_list.findIndex((it) => it.playerId == item.id);
			let group_idx = [
				Math.floor(cur_idx / 2) * 2,
				Math.floor(cur_idx / 2) * 2 + 1,
			];
			this.historyList[idx].init(
				[cur_stage_list[group_idx[0]], cur_stage_list[group_idx[1]]],
				item,
				this.cur_state.group
			);
			this.historyList[idx].node.active = true;
		});
	}
	onToggle(e: cc.Event, data: string) {
		// if (data === 'bet' || data === 'record') {
		//     this.cur_page = data
		//     this.refstate()
		// }
	}
	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["Guess"]);
	}
}
