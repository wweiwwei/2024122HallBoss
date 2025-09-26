import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { MaterialTbl } from "../../Scripts/tblDataManager/MaterialTbl";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/Comp2Window")
export default class Comp2Window extends BaseWindow {
	@property(cc.Node) kna_1: cc.Node = null;
	@property(cc.Node) kna_2: cc.Node = null;
	@property(cc.EditBox) compCountLabel: cc.EditBox = null;

	@property(cc.Label) levelCountLabel_1: cc.Label = null;
	@property(cc.Label) levelCountLabel_2: cc.Label = null;

	private tbl: MaterialTbl = null;
	private tbl_2: MaterialTbl = null;
	private compCount: number = 1; // 兑换数(默认是1)
	private maxCompCount: number = 0; // 最大兑换数
	private currCount_1: number = 0;
	private currCount_2: number = 0;
	private compSucc: boolean = false;
	onShown(args?: [MaterialTbl]) {
		this.compSucc = false;
		if (args[0].Type === 16) {
			//16类型的合成逻辑使用的Comp结构是不一样的,改动Comp需谨慎
			this.tbl = args[0];
			this.tbl_2 = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(args[0].CompReverse[1]);
			this.showUi();
		} else {
			this.onCloseBtnClicked(null, "Comp2Window");
		}
	}

	onHide() {}

	showUi() {
		this.currCount_1 = KnapsackManager.s_instance.getGoodsById(this.tbl.id);
		this.currCount_2 = KnapsackManager.s_instance.getGoodsById(this.tbl_2.id);
		this.kna_1
			.getComponent(KnapsackListItem)
			.init(this.tbl.id, this.currCount_1);
		this.kna_2
			.getComponent(KnapsackListItem)
			.init(this.tbl_2.id, this.currCount_2);
		this.kna_1.zIndex = 1;
		this.kna_2.zIndex = 1;

		this.compCountLabel.string = `${this.compCount}`;
		this.maxCompCount = Math.floor(this.currCount_1 / this.tbl.CompReverse[0]);
		this.levelCountLabel_1.string = `${
			this.tbl.CompReverse[0] * this.compCount
		}`;
		this.levelCountLabel_2.string = `${this.compCount}`;
	}

	addClick() {
		if (this.compCount + 1 > this.maxCompCount)
			return ToastHelper.showTip(MultilingualAllCode.GameDef.Comp.tips_2);
		this.compCountLabel.string = Number(this.compCountLabel.string) + 1 + "";
		this.onCompClick();
	}

	subClick() {
		if (this.compCount - 1 <= 0)
			return ToastHelper.showTip(MultilingualAllCode.GameDef.Comp.tips_3);
		this.compCountLabel.string = Number(this.compCountLabel.string) - 1 + "";
		this.onCompClick();
	}
	@CLICKLOCK(0.5)
	compClick() {
		this.onCompClick();
		if (this.maxCompCount >= this.compCount && !this.compSucc) {
			if (
				KnapsackManager.s_instance.subGoods(
					this.tbl.id,
					this.compCount * this.tbl.CompReverse[0]
				)
			) {
				KnapsackManager.s_instance.addGoods(this.tbl_2.id, this.compCount);
				ToastHelper.showGoodsReward(this.tbl_2.id, this.compCount);
				this.compSucc = true;
				WindowHelper.s_instance.closeWnd(WindowName.Comp2Window);
			} else {
				ToastHelper.showTip(MultilingualAllCode.GameDef.Comp.tips_4);
			}
		} else {
			ToastHelper.showTip(MultilingualAllCode.GameDef.Comp.tips_4);
		}
	}

	onCompClick() {
		const Key = Number(this.compCountLabel.string);
		if (isNaN(Key)) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.inputnumber);
		} else if (Key < 1) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.Comp.tips_3);
			this.compCount = 1;
			this.compCountLabel.string = `${this.compCount}`;
			this.levelCountLabel_1.string = `${
				this.tbl.CompReverse[0] * this.compCount
			}`;
			this.levelCountLabel_2.string = `${this.compCount}`;
		} else if (Key > this.maxCompCount) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.Comp.tips_2);
			this.compCount = this.maxCompCount;
			this.compCountLabel.string = `${this.compCount}`;
			this.levelCountLabel_1.string = `${
				this.tbl.CompReverse[0] * this.compCount
			}`;
			this.levelCountLabel_2.string = `${this.compCount}`;
		} else {
			this.compCount = Key;
			this.levelCountLabel_1.string = `${
				this.tbl.CompReverse[0] * this.compCount
			}`;
			this.levelCountLabel_2.string = `${this.compCount}`;
		}
	}

	// 点击
	onItemClick(e, c) {
		e.target.getComponent(KnapsackListItem).onItemClicked();
		this.onCloseBtnClicked(e, "CompWindow");
	}
}
