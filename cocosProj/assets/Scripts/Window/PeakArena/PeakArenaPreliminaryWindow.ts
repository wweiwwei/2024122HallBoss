import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import NetworkManager, { PeakArenaTrialRespInfo, PeakArenaConfigResult } from "../../../Scripts/DataManager/NetworkManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { RoundSide } from "../../../Scripts/Helper/Battle/BattleProcessor";
import BattleHelper from "../../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../../Scripts/Helper/BattleInfoBuilder";
import BattleNetWorkHelper from "../../../Scripts/Helper/BattleNetWorkHelper";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import RacePreviewIcon from "../../../Scripts/Race/Components/RacePreviewIcon";
import DateTool from "../../../Scripts/Utils/DateTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/PeakArena/PeakArenaPreliminaryWindow")
export default class PeakArenaPreliminaryWindow extends BaseWindow {
	@property([cc.Label]) playerName: cc.Label[] = [];
	@property([cc.Label]) nego: cc.Label[] = [];
	@property([cc.Label]) rank: cc.Label[] = [];
	@property([cc.Label]) score: cc.Label[] = [];
	@property([cc.Node]) priority: cc.Node[] = [];
	@property([cc.ScrollView]) scrollView: cc.ScrollView[] = [];
	@property([cc.Node]) content: cc.Node[] = [];

	@property(cc.Label) round: cc.Label = null;
	@property(cc.Label) remaintime: cc.Label = null;
	@property(cc.Prefab) RacePreviewIconPrefab: cc.Prefab = null;
	@property(cc.Node) state_end: cc.Node = null;
	@property(cc.Button) recordBtn: cc.Button = null;
	private RacePreviewIconListItmes: [RacePreviewIcon[], RacePreviewIcon[]] = [
		[],
		[],
	];
	private Cur_stage: number = -1;
	private nextBattle_time: number = -1;
	private trialRespInfo: PeakArenaTrialRespInfo = null;

	private recordList: PeakArenaTrialRespInfo[] = [];
	onShown(args?: [PeakArenaConfigResult]) {
		let data = args[0];
		if (data.state === "trial" && data.inRace) {
			if (data.stage < 30) {
				NetworkManager.request("peakarena/trialInfo", {}).then((data) => {
					this.updateState(data);
				});
			}
			this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER);
		}
		if (cc.sys.isBrowser) {
			this.recordBtn.node.active = true;
		}
	}
	updateTime() {
		if (this.Cur_stage < 30) {
			const now = GameDataManager.s_instance.getPerformTime();
			if (now < this.nextBattle_time) {
				let time = DateTool.getHHMMSS(this.nextBattle_time - now);
				this.remaintime.string = `${time.hourEx}    ${time.minuteEx}    ${time.secondEx}`;
			} else {
				this.remaintime.string = `00    00    00`;
				this.delayUpdate();
			}
			this.state_end.active = false;
		} else {
			this.remaintime.string = `00    00    00`;
			this.state_end.active = true;
		}
	}
	@CLICKLOCK(5)
	delayUpdate() {
		NetworkManager.request("peakarena/trialInfo", {}).then((data) => {
			this.updateState(data);
		});
	}
	updateState(info: PeakArenaTrialRespInfo) {
		this.recordList[info.stage] = info;
		if (this.trialRespInfo && this.trialRespInfo.stage !== info.stage) {
			//展示每次的变化
			let pre = {
				point: this.trialRespInfo.playerInfo.point,
				rank: this.trialRespInfo.playerInfo.rank,
				stage: this.trialRespInfo.stage,
			};
			let now = {
				point: info.playerInfo.point,
				rank: info.playerInfo.rank,
				stage: info.stage,
			};
			this.showHistory([pre, now]);
		} else if (this.trialRespInfo && this.trialRespInfo.stage === info.stage) {
			return; //状态不变的话，可能服务端结算未完成
		}
		this.trialRespInfo = info;
		this.Cur_stage = info.stage;
		this.nextBattle_time = info.nextBattleBeginTime;
		this.round.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaPreliminaryWindow.text5, [`${Math.min(info.stage + 1, 30)}`]);
		this.priority[1].active = info.side === RoundSide.Attack;
		this.priority[0].active = !this.priority[1].active;
		let infos = [info.opponentInfo, info.playerInfo];
		infos.forEach((info, idx) => {
			if (idx === 0 && -1 === Number(info.playerId)) {
				//敌人轮空，不战而胜
				this.playerName[idx].string = MultilingualAllCode.PeakArenaPreliminaryWindow.text1;
				this.nego[idx].string = MultilingualAllCode.PeakArenaPreliminaryWindow.text2;
				this.rank[idx].string = MultilingualAllCode.PeakArenaPreliminaryWindow.text2;
				this.score[idx].string = MultilingualAllCode.PeakArenaPreliminaryWindow.text2;
				return;
			}
			this.playerName[idx].string = info.playerName;
			this.nego[idx].string = info.battlePoint.toString();
			this.rank[idx].string = info.rank.toString();
			this.score[idx].string = info.point.toString();
		});
		let battles = [
			BattleNetWorkHelper.infoObjectToData(info.opponentTeam),
			BattleNetWorkHelper.infoObjectToData(info.playerTeam),
		];
		battles.forEach((info, idx) => {
			this.RacePreviewIconListItmes[idx].forEach((item, idx) => {
				item.node.active = false;
			});
			info.forEach((info, _idx) => {
				if (!this.RacePreviewIconListItmes[idx][_idx]) {
					let item = cc.instantiate(this.RacePreviewIconPrefab);
					item.parent = this.content[idx];
					this.RacePreviewIconListItmes[idx][_idx] =
						item.getComponent(RacePreviewIcon);
				}
				this.RacePreviewIconListItmes[idx][_idx].init(info);
				this.RacePreviewIconListItmes[idx][_idx].node.active = true;
			});
		});
	}
	onHide() { }
	refSelf() { }

	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["Preliminary"]);
	}
	onRankClick() {
		NetworkManager.request("peakarena/trialRanking", {}).then((data) => {
			WindowHelper.s_instance.openWnd("PeakArenaTrialRankWindow", null, [data]);
		});
	}
	showHistory(changeState: { rank: number; point: number; stage: number }[]) {
		if (!WindowHelper.s_instance.isOpen("PeakArenaSettlementWindow")) {
			WindowHelper.s_instance.openWnd("PeakArenaSettlementWindow", null, [
				changeState,
			]);
			// NetworkManager.request('peakarena/trialHistory', {}).then((data) => {
			// })
		}
	}
	onHistoryClick() {
		WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
			1,
			30,
			(num: number) => {
				let data = this.recordList[num - 1];
				if (data) {
					let Def = BattleNetWorkHelper.infoObjectToData(data.opponentTeam);
					let Att = BattleNetWorkHelper.infoObjectToData(data.playerTeam);
					if (data.side === RoundSide.Defend) {
						let temp = Att;
						Att = Def;
						Def = temp;
					}
					const i = BattleInfoBuilder.buildHistoryRecordInfo(
						Att,
						Def,
						data.seed
					);
					i.option.winCallBack = () => {
						ToastHelper.showTip(MultilingualAllCode.PeakArenaPreliminaryWindow.text3);
					};
					BattleHelper.s_instance.initWithInfo(i);
				} else {
					ToastHelper.showTip(MultilingualAllCode.PeakArenaPreliminaryWindow.text4);
				}
			},
			"请选择轮次",
		]);
	}
	onHistoryScoreClick() {
		WindowHelper.s_instance.openWnd("PeakArenaTrialHistoryWindow");
	}
}
