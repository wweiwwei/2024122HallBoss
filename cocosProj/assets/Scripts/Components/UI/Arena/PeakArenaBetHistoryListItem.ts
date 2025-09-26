import CommonBetPlayerHead from "../../../Window/Common/CommonBetPlayerHead";
import NetworkManager, { PeakAreanaPlayerInfo, PeakArenaGroup } from "../../../DataManager/NetworkManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import BattleHelper from "../../../Helper/BattleHelper";
import BattleInfoBuilder from "../../../Helper/BattleInfoBuilder";
import BattleNetWorkHelper from "../../../Helper/BattleNetWorkHelper";

const { ccclass, property } = cc._decorator;
let stageMap = {
	0: "",
	1: "",
	2: "",
	3: "",
	4: "",
};
@ccclass
export default class PeakArenaBetHistoryListItem extends BaseComp {
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Label) state: cc.Label = null;
	@property([cc.Node]) bgWin: cc.Node[] = [];
	@property([cc.Node]) bgLose: cc.Node[] = [];
	@property(cc.Label) winScore: cc.Label = null;
	@property([CommonBetPlayerHead]) players: CommonBetPlayerHead[] = [];

	@property(cc.Button) recordBtn: cc.Button = null;

	init(
		infos: [PeakAreanaPlayerInfo, PeakAreanaPlayerInfo],
		bet: { id: number; stage: number },
		group: PeakArenaGroup
	) {

		stageMap[0] = MultilingualAllCode.PeakArenaBetHistoryListItem.text1;
		stageMap[1] = MultilingualAllCode.PeakArenaBetHistoryListItem.text2;
		stageMap[2] = MultilingualAllCode.PeakArenaBetHistoryListItem.text3;
		stageMap[3] = MultilingualAllCode.PeakArenaBetHistoryListItem.text4;
		stageMap[4] = MultilingualAllCode.PeakArenaBetHistoryListItem.text5;

		this.recordBtn.node.active = false;

		this.title.string = `${stageMap[bet.stage]}`;
		let winId = 0;
		if (infos[0] && !infos[1]) {
			winId = infos[0].playerId;
		} else if (infos[1] && !infos[0]) {
			winId = infos[1].playerId;
		} else if (infos[0].win !== infos[1].win) {
			//比赛结果可能还没出来，win是一样的
			winId =
				infos[0].win > infos[1].win ? infos[0].playerId : infos[1].playerId;
		}
		if (winId !== 0) {
			this.state.string =
				winId === bet.id
					? MultilingualAllCode.Global.common_tip.bet_succ
					: MultilingualAllCode.Global.common_tip.bet_fail;
		} else {
			this.state.string = MultilingualAllCode.PeakArenaBetHistoryListItem.text6;
		}
		this.bgWin.forEach((nd) => (nd.active = winId === bet.id));
		this.bgLose.forEach((nd) => (nd.active = winId !== bet.id));
		this.players[0].init(
			infos[0],
			"left",
			infos[0]?.playerId === winId ? 1 : winId === 0 ? -1 : 0
		);
		this.players[1].init(
			infos[1],
			"right",
			infos[1]?.playerId === winId ? 1 : winId === 0 ? -1 : 0
		);
		let count = GConfig.peakArena.betReward[0].count;
		this.winScore.string =
			winId === bet.id
				? `+${group === PeakArenaGroup.Peak ? count : count / 2}`
				: "+0";
	}
	private stage: number;
	private subStage: number;
	private playerId: number;
	initInRecord(
		infos: [PeakAreanaPlayerInfo, PeakAreanaPlayerInfo],
		bet: { win: string; stage: number; subStage: number }
	) {
		this.stage = bet.stage;
		this.subStage = bet.subStage;
		this.playerId = infos[0].playerId;
		this.recordBtn.node.active = true;
		this.title.string = `${stageMap[bet.stage + 1]}`;
		this.state.string = LanguageTool.paramAppend(MultilingualAllCode.PeakArenaBetHistoryListItem.text7, [`${this.subStage + 1}`]);

		this.bgWin.forEach((nd) => (nd.active = true));
		this.bgLose.forEach((nd) => (nd.active = false));
		this.bgWin[1].active = false;
		this.players[0].init(infos[0], "left", bet.win === "left" ? 1 : -1);
		this.players[1].init(infos[1], "right", bet.win === "right" ? 1 : -1);
		this.winScore.node.active = false;
	}
	handerBtn() {
		let playerId = this.playerId;
		let stage = this.stage + 1;
		let subStage = this.subStage + 1;

		console.log(`id:${playerId}  stage:${stage}`);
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
			i.option.winCallBack = () => { };
			BattleHelper.s_instance.initWithInfo(i);
		});
	}
}
