import ArenaRewardListItem from "../../../Scripts/Components/UI/Arena/ArenaRewardListItem";
import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import RaceRankStar from "../../../Scripts/Race/Components/RaceRankStar";
import { PeakArenaRewardTbl } from "../../../Scripts/tblDataManager/PeakArenaRewardTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import DateTool from "../../../Scripts/Utils/DateTool";
import ScrollOptimizer from "../../../Scripts/Utils/ScrollOptimizer";
import WindowName from "../WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/PeakArena/PeakArenaRewardWindow")
export default class PeakArenaRewardWindow extends BaseWindow {
	@property(cc.Node) scrollNode: cc.Node = null;
	@property(cc.Node) contentNode: cc.Node = null;
	@property(cc.Prefab) ArenaRewardListItemPrefab: cc.Prefab = null;
	@property(cc.Node) Daily: cc.Node = null;
	@property(cc.Node) season: cc.Node = null;
	@property(cc.Node) rank: cc.Node = null;
	@property(cc.Label) dailyTimeLab: cc.Label = null;
	@property(cc.Label) seasonTimeLab: cc.Label = null;
	@property(cc.Node) rewardContainer: cc.Node = null;
	@property(RaceRankStar) Star: RaceRankStar = null;
	@property(cc.Prefab) rewardPrefab: cc.Prefab = null;

	private endTime: number = 0; //竞赛结束时间戳
	private winCount: number = -1; //我的当前排名，-1表示未参赛
	private seasonType: 1 | 2 = 1; //新星赛/巅峰赛
	onShown(args: [number, number, 1 | 2]) {
		this.winCount = args[0];
		this.endTime = args[1];
		this.seasonType = args[2];
		this.contentNode.removeAllChildren();
		//结算时间
		this.schedule(() => {
			this.updateRefTimeDaily();
		}, 1);
		this._frameLoad(this._getItemGenerator(), 1);
	}
	onHide() { }
	updateRefTimeDaily() {
		const now = GameDataManager.s_instance.getPerformTime();
		if (this.endTime > now) {
			let time = DateTool.formatToDDHHMM(this.endTime - now);
			this.dailyTimeLab.string = MultilingualAllCode.ArenaTips_ch.text5 + `${time}`;
		} else {
			this.dailyTimeLab.string = MultilingualAllCode.PeakArenaRewardWindow.text1;
		}
	}

	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
	}

	_initItem(info: PeakArenaRewardTbl) {
		const item = cc.instantiate(this.ArenaRewardListItemPrefab);
		item.getComponent(ArenaRewardListItem).init(info);
		item.setPosition(cc.v2(0, 0));
		this.contentNode.addChild(item);
	}

	private setReward(tbl: PeakArenaRewardTbl) {
		this.rewardContainer.removeAllChildren();
		const setReward = (id: number, count: number) => {
			const node = cc.instantiate(this.rewardPrefab);
			node.getComponent(KnapsackListItem).init(id, count, false);
			node.scale = 0.6;
			this.rewardContainer.addChild(node);
		};
		if (tbl.Coin > 0) {
			setReward(0, tbl.Coin);
		}
		if (tbl.Diamond > 0) {
			setReward(1, tbl.Diamond);
		}
		if (tbl.Item.length > 0) {
			for (let i = 0; i < tbl.Item.length; i += 2) {
				setReward(tbl.Item[i], tbl.Item[i + 1]);
			}
		}
	}
	//我的排位
	updateContent(tbl: PeakArenaRewardTbl[]) {
		this.rewardContainer.removeAllChildren();
		this.rank.children[0].getComponent(cc.Label).string = this.getWinToString(
			this.winCount
		);
		if (this.winCount >= 0) {
			this.setReward(tbl.filter((i) => i.Win == this.winCount)[0]);
		}
	}
	getWinToString(win: number): string {
		let winMap = {
			"-1": MultilingualAllCode.PeakArenaRewardWindow.text2,
			0: MultilingualAllCode.PeakArenaRewardWindow.text3,
			1: MultilingualAllCode.PeakArenaRewardWindow.text4,
			2: MultilingualAllCode.PeakArenaRewardWindow.text5,
			3: MultilingualAllCode.PeakArenaRewardWindow.text6,
			4: MultilingualAllCode.PeakArenaRewardWindow.text7,
		};
		return winMap[win];
	}
	private *_getItemGenerator() {
		const rankTblsRow: PeakArenaRewardTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllPeakArenaRewardTbl()
		);
		const rankTbls = rankTblsRow.filter(
			(tbl) => tbl.Season === this.seasonType
		);
		rankTbls.sort((a, b) => {
			return b.Win - a.Win;
		});
		this.updateContent(rankTbls);
		if (this.contentNode.children.length == 0) {
			for (let i = 0; i < rankTbls.length; i++) {
				yield this._initItem(rankTbls[i]);
			}
		} else {
			for (let i = 0; i < rankTbls.length; i++) {
				this.contentNode.children[i]
					.getComponent(ArenaRewardListItem)
					.init(rankTbls[i]);
			}
		}
	}

	onCloseBtnClicked() {
		WindowHelper.s_instance.closeWnd(WindowName.PeakArenaRewardWindow);
	}
}
