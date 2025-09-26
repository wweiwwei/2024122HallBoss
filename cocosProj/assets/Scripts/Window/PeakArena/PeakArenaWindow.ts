import PlayerInfoItem from "../../../Scripts/Components/UI/PlayerInfoItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import NetworkManager, { PeakArenaPlayerListResult, PeakArenaFinalsInfo, PeakArenaConfigResult, PeakAreanaPlayerInfo } from "../../../Scripts/DataManager/NetworkManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import BattleHelper from "../../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../../Scripts/Helper/BattleInfoBuilder";
import BattleNetWorkHelper from "../../../Scripts/Helper/BattleNetWorkHelper";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import SaveDataHelper from "../../../Scripts/Helper/SaveData/SaveDataHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/PeakArena/PeakArenaWindow")
export default class PeakArenaWindow extends BaseWindow {
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Label) battleTitle: cc.Label = null;
	@property(cc.Label) battleTime: cc.Label = null;
	@property(cc.Label) lockTime: cc.Label = null;
	@property(cc.Label) betTime: cc.Label = null;
	@property(cc.Label) area: cc.Label = null;

	@property(cc.ScrollView) areaScrollView: cc.ScrollView = null;
	@property(cc.Node) areaContent: cc.Node = null;
	@property(cc.Node) areaClone: cc.Node = null;

	@property(cc.Node) betLayer: cc.Node = null;
	@property([cc.Button]) betbtns: cc.Button[] = [];

	@property(cc.Node) recordLayer: cc.Node = null;
	@property([cc.Button]) recordbtns: cc.Button[] = [];

	@property(cc.Node) playerContentNode: cc.Node = null;
	@property(cc.Node) lineup: cc.Node = null;
	@property(cc.Node) maskNode: cc.Node = null;
	@property(cc.Graphics) graphics: cc.Graphics = null;

	private listsResult: PeakArenaPlayerListResult;
	private MapParentToChild: { [parentIdx: number]: number[] } = {};
	private cur_state: PeakArenaFinalsInfo = null;
	onShown(args: [PeakArenaConfigResult]) {
		if (args[0].state !== "finals") {
			return;
		}
		this.cur_state = args[0];
		this.playerContentNode.children.forEach((item, idx) => {
			let tarIdx = this.getTargetIdx(idx);
			if (idx < this.playerContentNode.children.length - 1) {
				//第一名不需要连线
				if (!this.MapParentToChild[tarIdx]) {
					this.MapParentToChild[tarIdx] = [];
				}
				this.MapParentToChild[tarIdx].push(idx);
			}
		});
		this.betLayer.active = false;
		this.refCurShow();
		this.schedule(this.updateTime.bind(this), 1, cc.macro.REPEAT_FOREVER);
	}
	onMaskClick() {
		this.maskNode.active = false;
		// this.areaScrollView.node.active = false
	}
	updateTime() {
		if (this.cur_state.stage === 4) {
			this.battleTitle.string = `${MultilingualAllCode.PeakArenaWindow.text1}`;
		} else {
			let stageToRank = {
				0: MultilingualAllCode.PeakArenaWindow.text2,
				1: MultilingualAllCode.PeakArenaWindow.text3,
				2: MultilingualAllCode.PeakArenaWindow.text4,
				3: MultilingualAllCode.PeakArenaWindow.text5,
				4: MultilingualAllCode.Global.toasttip.racetip,
			};
			this.battleTitle.string = `${stageToRank[this.cur_state.stage]}${LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text6, [`${this.cur_state.subStage + 1}`]))}`;
		}
		const now = GameDataManager.s_instance.getPerformTime();
		if (this.cur_state.stage !== 4) {
			if (this.cur_state.nextBattleBeginTime - now > 0) {
				let time = DateTool.formatMillisecondTohhmmss(
					this.cur_state.nextBattleBeginTime - now
				);
				this.battleTime.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text7, [time]);
			} else {
				this.refCurShow();
			}
		} else {
			this.battleTime.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text7, ["00:00:00"]);
		}
		if (this.cur_state.stage === 4) {
			this.lockTime.string = MultilingualAllCode.PeakArenaWindow.text8;
		} else if (this.cur_state.adjustTeamTime[1] < now) {
			this.lockTime.string = MultilingualAllCode.PeakArenaWindow.text9;
		} else {
			if (this.cur_state.adjustTeamTime[0] < now) {
				let timeLock = DateTool.formatMillisecondTohhmmss(
					this.cur_state.adjustTeamTime[1] - now
				);
				this.lockTime.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text10, [timeLock]);
			} else {
				let timeLock = DateTool.formatMillisecondTohhmmss(
					this.cur_state.adjustTeamTime[0] - now
				);
				this.lockTime.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text11, [timeLock]);
			}
		}
		if (this.cur_state.stage === 4) {
			this.betTime.string = MultilingualAllCode.PeakArenaWindow.text12;
			this.betLayer.active = false;
		} else if (now < this.cur_state.betTime[0]) {
			let time = DateTool.formatMillisecondTohhmmss(
				this.cur_state.betTime[0] - now
			);
			this.betTime.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text13, [time]);
			this.betLayer.active = false;
		} else if (now < this.cur_state.betTime[1]) {
			let time = DateTool.formatMillisecondTohhmmss(
				this.cur_state.betTime[1] - now
			);
			this.betTime.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaWindow.text14, [time]);
			this.betLayer.active = true;
		} else {
			this.betTime.string = MultilingualAllCode.PeakArenaWindow.text12;
			this.betLayer.active = false;
		}
		this.recordLayer.active = !this.betLayer.active;
	}
	@message([EventName.refPeakArenaFinalsState])
	refCurShow() {
		Promise.all([
			NetworkManager.request("peakarena/state", {}),
			NetworkManager.request("peakarena/finalsInfo", {}),
		]).then(([data1, data2]) => {
			if (data1.state === "finals") {
				this.cur_state = data1;

				this.listsResult = data2.result;
				this.refBaseLine();
				this.playerContentNode.children.forEach((nd, idx) => {
					nd.getComponent(PlayerInfoItem).init({
						position: this.idxToRank(idx),
					});
				});
				let playerList = this.listsResult;
				let stage = this.cur_state.stage;
				playerList.forEach((info, idx) => {
					let curstage = 0;
					let comp =
						this.playerContentNode.children[idx].getComponent(PlayerInfoItem);
					let bBet = this.cur_state.betHistory
						.filter((item) => item.stage - 1 === curstage)
						.some((item) => item.id === info.playerId); //是否下注了
					comp.init({
						info: info,
						position: this.idxToRank(idx),
						curstage: curstage,
						stage: stage,
						bBet: bBet,
						callback: this.showPlayerLineupInfo.bind(this),
					});
					if (info.win === stage) {
						this.DrawStrongLine(idx);
					}
					let tarIdx = idx;
					for (let i = 0; i < info.win; i++) {
						//不断找父节点索引
						tarIdx = this.getTargetIdx(tarIdx);
						if (info.win === stage) {
							this.DrawStrongLine(tarIdx);
						}
						curstage++;
						let comp =
							this.playerContentNode.children[tarIdx].getComponent(
								PlayerInfoItem
							);
						let bBet = this.cur_state.betHistory
							.filter((item) => item.stage - 1 === curstage)
							.some((item) => item.id === info.playerId); //是否下注了
						comp.init({
							info: info,
							position: this.idxToRank(idx),
							curstage: curstage,
							stage: stage,
							bBet: bBet,
							callback: this.showPlayerLineupInfo.bind(this),
						});
					}
				});
				this.updateBetInfo();
				this.updateRecordInfo();
			}
		});
	}

	//根据当前节点索引获取父节点的索引
	getTargetIdx(idx: number) {
		return 31 - Math.floor((31 - idx) / 2);
	}
	idxToRank(idx: number) {
		if (idx < 16) {
			return { rank: 16, round: 0, idx: idx };
		} else if (idx < 16 + 8) {
			return { rank: 8, round: 1, idx: idx };
		} else if (idx < 16 + 8 + 4) {
			return { rank: 4, round: 2, idx: idx };
		} else if (idx < 16 + 8 + 4 + 2) {
			return { rank: 2, round: 3, idx: idx };
		} else {
			return { rank: 1, round: 4, idx: idx };
		}
	}
	onHide() { }

	refBaseLine() {
		this.graphics.clear();
		this.graphics.strokeColor = cc.color().fromHEX("#694628");
		this.graphics.lineWidth = 14;
		this.playerContentNode.children.forEach((item, idx) => {
			let tarIdx = this.getTargetIdx(idx);
			if (idx < this.playerContentNode.children.length - 1) {
				//第一名不需要连线
				this.DrawLine(idx, item, this.playerContentNode.children[tarIdx]);
			}
		});
	}
	DrawStrongLine(idx: number) {
		this.graphics.strokeColor = cc.Color.YELLOW;
		this.graphics.lineWidth = 10;
		let tarIdx = this.getTargetIdx(idx);
		if (idx < this.playerContentNode.children.length - 1) {
			//第一名不需要连线
			let item = this.playerContentNode.children[idx];
			this.DrawLine(idx, item, this.playerContentNode.children[tarIdx]);
		}
	}
	getBrotherIdx(idx: number) {
		return idx % 2 === 0 ? idx + 1 : idx - 1;
	}
	DrawLine(idx: number, src: cc.Node, tar: cc.Node) {
		let srcBrother = this.playerContentNode.children[this.getBrotherIdx(idx)];
		let vec = srcBrother.position.sub(src.position);
		let centerPoint = cc.v2();
		if (Math.abs(vec.x) > Math.abs(vec.y)) {
			centerPoint.x = tar.x;
			centerPoint.y = src.y;
		} else {
			centerPoint.x = src.x;
			centerPoint.y = tar.y;
		}
		this.graphics.moveTo(src.x, src.y);
		this.graphics.lineTo(centerPoint.x, centerPoint.y);
		this.graphics.lineTo(tar.x, tar.y);
		this.graphics.stroke();
	}

	onRuleBtnClick() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["peakarena"]);
	}
	onBattleLineupBtnClick() {
		if (!this.cur_state.inRace) {
			//自己未参赛或已经打输了
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unrace);
			return;
		}
		let now = GameDataManager.s_instance.getPerformTime();
		if (now < this.cur_state.adjustTeamTime[0]) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unchangetime);
			return;
		}
		if (now >= this.cur_state.adjustTeamTime[1]) {
			ToastHelper.showTip(MultilingualAllCode.PeakArenaWindow.text9 + "!!!");
			return;
		}
		NetworkManager.request("peakarena/finalsPlayerGuardInfo", {}).then(
			(data) => {
				//自己的防守阵容员工id
				let defendUids = data.uids || [];
				WindowHelper.s_instance.openWnd("EmployeeSelectedWindow", null, [
					{
						defaultUids: defendUids,
						selectedCallback: (uids: number[]) => {
							if (uids.length > 0) {
								return new Promise((resolve, reject) => {
									SaveDataHelper.s_instance.waiteSave().then(() => {
										NetworkManager.request("peakarena/finalsChangeGuard", {
											uids: uids,
										}).then((data) => {
											ToastHelper.showTip(MultilingualAllCode.PeakArenaWindow.text15 + "!!!");
											resolve({ closeWindow: true });
										});
									});
								});
							}
						},
					},
				]);
			},
			() => {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.reqlineupfail);
			}
		);
	}

	showPlayerLineupInfo(info: PeakAreanaPlayerInfo) {
		NetworkManager.request("peakarena/finalsOtherPlayerGuardInfo", {
			otherPlayerId: info.playerId,
		}).then((msg) => {
			let battle = BattleNetWorkHelper.infoObjectToData(
				msg.otherPlayerGuardInfo
			);
			WindowHelper.s_instance.openWnd("EmployeeShownWindow", null, [
				{ data: battle, info: info },
			]);
			console.log(battle);
		});
	}
	onRewardBtnClick() {
		let myId = Number(GameDataManager.s_instance.getUserId());
		let mine = this.listsResult.filter((item) => item.playerId == myId)[0];
		let winCount = !mine ? -1 : mine.win;
		WindowHelper.s_instance.openWnd("PeakArenaRewardWindow", null, [
			winCount,
			this.cur_state.endTime,
			this.cur_state.group || 2,
		]);
	}
	showHistory(playerId: number, stage: number, subStage: number) {
		NetworkManager.request("peakarena/finalsBattleReport", {
			playerId: playerId,
			stage: stage,
			subStage: subStage,
		}).then((data) => {
			let battleAtt = BattleNetWorkHelper.infoObjectToData(data.attack);
			let battleDef = BattleNetWorkHelper.infoObjectToData(data.defend);
			const i = BattleInfoBuilder.buildHistoryRecordInfo(
				battleAtt,
				battleDef,
				data.seed
			);
			i.option.winCallBack = () => {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.displayfin);
			};
			BattleHelper.s_instance.initWithInfo(i);
		});
	}
	//
	updateBetInfo() {
		const now = GameDataManager.s_instance.getPerformTime();
		if (now > this.cur_state.betTime[1]) {
			return;
		}
		//
		let curstage = this.cur_state.stage;
		let CurStageBets = this.cur_state.betHistory.filter(
			(item) => item.stage === this.cur_state.stage + 1
		);
		let curGroup = this.listsResult.filter(
			(item) => item.win === this.cur_state.stage
		);

		this.betbtns.forEach((comp, idx) => {
			let bshow = this.showbtn(curstage, idx);
			let cur_bet_idx = this.groupMap(idx);
			let bhas = !!curGroup[cur_bet_idx * 2] || !!curGroup[cur_bet_idx * 2 + 1]; //这组有没有玩家(可能有空)
			comp.node.active = bshow && CurStageBets.length === 0 && bhas;
		});
	}
	showbtn(stage: number, idx: number) {
		let map = {
			0: [0, 1, 2, 3, 4, 5, 6, 7],
			1: [8, 9, 10, 11],
			2: [12, 13],
			3: [14],
			4: [],
		};
		return (map[stage] as number[]).indexOf(idx) > -1;
	}
	onBetBtnClick(e: cc.Event, data: string) {
		let now = GameDataManager.s_instance.getPerformTime();
		if (this.cur_state.stage === 4 && now >= this.cur_state.endTime) {
			ToastHelper.showTip(MultilingualAllCode.PeakArenaWindow.text8 + "!!!");
			return;
		}
		let btn_idx = Number(data);
		let cur_bet_idx = this.groupMap(btn_idx);
		if (this.listsResult) {
			WindowHelper.s_instance.openWnd("PeakArenaBetWindow", null, [
				"bet",
				cur_bet_idx,
			]);
		}
	}
	//所选的是竞猜组里的第几组,与PeakArenaBetWindow中的cur_bet_idx对应
	groupMap(idx: number): number {
		let cur_bet_idx_map = {
			0: 0,
			1: 1,
			2: 2,
			3: 3,
			4: 4,
			5: 5,
			6: 6,
			7: 7,
			8: 0,
			9: 1,
			10: 2,
			11: 3,
			12: 0,
			13: 1,
			14: 0,
		};
		return cur_bet_idx_map[idx];
	}
	stageMap(idx: number): number {
		let cur_stage_map = {
			0: 0,
			1: 0,
			2: 0,
			3: 0,
			4: 0,
			5: 0,
			6: 0,
			7: 0,
			8: 1,
			9: 1,
			10: 1,
			11: 1,
			12: 2,
			13: 2,
			14: 3,
		};
		return cur_stage_map[idx];
	}
	updateRecordInfo() {
		this.recordbtns.forEach((comp, idx) => {
			comp.node.active = false;
		});

		let now = GameDataManager.s_instance.getPerformTime();
		if (this.cur_state.stage === 0 && now <= this.cur_state.betTime[1]) {
			return;
		}

		let curstage = this.cur_state.stage;
		for (let _curstage = 0; _curstage <= curstage; _curstage++) {
			let curGroup = this.listsResult.filter((item) => item.win >= _curstage);
			this.recordbtns.forEach((comp, idx) => {
				let btn_stage = this.stageMap(idx);
				let bshow = btn_stage === _curstage;
				if (bshow) {
					let cur_bet_idx = this.groupMap(idx);
					let bhas =
						!!curGroup[cur_bet_idx * 2] || !!curGroup[cur_bet_idx * 2 + 1]; //这组有没有玩家(可能有空)
					comp.node.active = bshow && bhas;
				}
			});
		}
	}

	onRecordBtnClick(e: cc.Event, data: string) {
		let btn_idx = Number(data);
		let cur_idx = this.groupMap(btn_idx);
		let cur_satage = this.stageMap(btn_idx);
		if (this.listsResult) {
			WindowHelper.s_instance.openWnd("PeakArenaRecordWindow", null, [
				cur_idx,
				cur_satage,
			]);
		}
	}
	onBetHistoryClick() {
		let now = GameDataManager.s_instance.getPerformTime();
		if (this.cur_state.stage === 4 && now >= this.cur_state.endTime) {
			ToastHelper.showTip(MultilingualAllCode.PeakArenaWindow.text8 + "!!!");
			return;
		}
		if (this.listsResult) {
			WindowHelper.s_instance.openWnd("PeakArenaBetWindow", null, [
				"record",
				-1,
			]);
		}
	}
}
