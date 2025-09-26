import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import SoundTool from "../../DataTool/SoundTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import ToastHelper from "../../Helper/ToastHelper";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceFacilityDetailWindow extends BaseWindow {
	@property(cc.Label)
	titleLbl: cc.Label = null;

	@property(cc.Label)
	costLbl: cc.Label = null;

	@property(cc.Label)
	levelLbl: cc.Label = null;

	@property(cc.Label)
	descriptLbl: cc.Label = null;

	@property([cc.Node])
	infoNodes: cc.Node[] = [];

	@property([cc.Label])
	produceLbls: cc.Label[] = [];

	@property([cc.Label])
	coinProduceLbls: cc.Label[] = [];

	@property(cc.Label)
	unlockLbl: cc.Label = null;

	@property(cc.Node)
	demandContainer: cc.Node = null;

	@property(cc.Prefab)
	demandPrefab: cc.Prefab = null;

	@property(cc.Node)
	levelUpAnim: cc.Node = null;

	@property([cc.Node])
	levelUpAnim2: cc.Node[] = [];

	@property([cc.Color])
	colors: cc.Color[] = [];

	@property(cc.Node)
	topNode: cc.Node = null;

	@property(cc.Node)
	bottomNode: cc.Node = null;

	@property(cc.Node)
	upgardeBtnNode: cc.Node = null;

	@property(cc.Sprite)
	MaterialSp: cc.Sprite = null;

	@property([cc.Label])
	powerRecovers: cc.Label[] = [];

	private isUpgrade: boolean = false;

	private id: number = 0;
	private upgradeMoney: number = 0;
	private upgradeMaterial0: { id: number; count: number } = { id: 0, count: 0 };
	private upgradeMaterial1: { id: number; count: number } = { id: 0, count: 0 };
	private area: number = 0;

	popUp(showFunc?: Function) {
		let node0: cc.Node = this.topNode;
		let node1: cc.Node = this.bottomNode;
		node0.scale = 0;
		cc.tween(node0)
			.to(0.12, { scale: 1.1 }, { easing: "sineInOut" })
			.to(0.16, { scale: 1 }, { easing: "sineInOut" })
			.call(showFunc)
			.start();
		node1.scale = 0;
		cc.tween(node1)
			.to(0.12, { scale: 1.1 }, { easing: "sineInOut" })
			.to(0.16, { scale: 1 }, { easing: "sineInOut" })
			.start();
	}

	onShown(args?: any[]) {
		let id = args[0];
		if (isNaN(id)) {
			console.error("FacilityDetail args error", id);
			return;
		}
		this.id = id;
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getFacilityTblById(id);
		if (tbl.Type === 0) {
			Loader.loadMaterialImgById(tbl.Formula[0], (img: cc.SpriteFrame) => {
				this.MaterialSp.spriteFrame = img;
			});
		}
		this.refreshInfo();
		this.node.children[0].active = false;
		this.schedule(() => {
			this.node.children[0].active = true;
		}, 0.15);

		this.levelUpAnim.getComponent(cc.Animation).on(
			"finished",
			function () {
				this.levelUpAnim.active = false;
				this.refreshInfo();
				this.topNode.active = this.bottomNode.active = true;
			},
			this
		);
	}

	refreshInfo() {
		let tbl = GameDataManager.s_instance
			.getConfigPool()
			.getFacilityTblById(this.id);
		let level = RaceData.s_instance
			.getManager("Facility")
			.getFacilityLevel(this.id);
		let info = RaceData.s_instance
			.getManager("Facility")
			.getFacilityAttrTblById(this.id);

		this.area = tbl.Area;
		this.titleLbl.string = tbl.Name;
		this.levelLbl.string = `Lv.${level}`;
		this.descriptLbl.string = tbl.Description;

		if (tbl.Type === 0) {
			this.infoNodes[0].active = true;
			this.infoNodes[1].active = false;
			this.infoNodes[2].active = false;

			const FacilityExpData = RaceData.s_instance
				.getManager("Facility")
				.getFacilityExp(this.id);
			const curProduce = FacilityExpData.getProduceInfo();
			const nextProduce = FacilityExpData.getNextLvProduceInfo();
			this.produceLbls[0].string = numToString.s_instance.getNumString(
				Math.floor(curProduce.produce * 60)
			);
			this.produceLbls[1].string = numToString.s_instance.getNumString(
				Math.floor(curProduce.maxStock)
			);
			this.produceLbls[2].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [Math.floor((nextProduce.produce - curProduce.produce) * 60).toString()]);
			this.produceLbls[3].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [Math.floor(nextProduce.maxStock - curProduce.maxStock).toString()]);
		} else if (tbl.Type === 1) {
			this.infoNodes[0].active = false;
			this.infoNodes[1].active = true;
			this.infoNodes[2].active = false;

			this.unlockLbl.string = "";
			for (let i = 0; i < tbl.Formula.length; ++i) {
				let mTbl = GameDataManager.s_instance
					.getConfigPool()
					.getMaterialTblById(tbl.Formula[i]);
				if (mTbl.FacilityLevel[1] > level) {
					this.unlockLbl.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextUnlockFormula, [mTbl.FacilityLevel[1].toString(), mTbl.Name]);
					break;
				}
			}
		} else if (tbl.Type == 2) {
			this.infoNodes[0].active = false;
			this.infoNodes[1].active = false;
			this.infoNodes[2].active = true;

			const FacilityExpData = RaceData.s_instance
				.getManager("Facility")
				.getFacilityExp(this.id);
			const curProduce = FacilityExpData.getProduceInfo();
			const nextProduce = FacilityExpData.getNextLvProduceInfo();
			this.coinProduceLbls[0].string = numToString.s_instance.getNumString(
				curProduce.produce * 60
			);
			this.coinProduceLbls[1].string = numToString.s_instance.getNumString(
				curProduce.maxStock
			);
			this.coinProduceLbls[2].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [numToString.s_instance.getNumString((nextProduce.produce - curProduce.produce) * 60)]);
			this.coinProduceLbls[3].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [numToString.s_instance.getNumString(nextProduce.maxStock - curProduce.maxStock)]);
		}

		this.upgradeMoney = Math.round(info.UpgradeCoin[level]);
		if (isNaN(this.upgradeMoney)) {
			this.costLbl.node.parent.destroy();
			this.upgardeBtnNode.getChildByName("Lbl").getComponent(cc.Label).string =
				MultilingualAllCode.GameDef.MaxLevel;
			this.upgardeBtnNode.getComponent(cc.Button).destroy();
			this.demandContainer.removeAllChildren();
			this.produceLbls[2].string = "";
			this.produceLbls[3].string = "";
			this.coinProduceLbls[2].string = "";
			this.coinProduceLbls[3].string = "";
			this.powerRecovers[1].string = "";
			this.unlockLbl.string = MultilingualAllCode.GameDef.NoUpgradeItem;
		} else {
			this.costLbl.string = numToString.s_instance.getNumString(
				this.upgradeMoney
			);
			this.costLbl.node.getComponent(cc.LabelOutline).color =
				RaceData.s_instance.getManager("Player").get("money") >=
					this.upgradeMoney
					? this.colors[0]
					: this.colors[1];

			this.demandContainer.removeAllChildren();
			// this.upgradeMaterial0.id = info.UpgradeMaterial[level];
			// if(this.upgradeMaterial0.id > 0){
			//     this.upgradeMaterial0.count = Math.round(info.UpgradeCount[level]);
			//     let node0 = cc.instantiate(this.demandPrefab);
			//     node0.getComponent(DemandItem).init( this.upgradeMaterial0.id,  this.upgradeMaterial0.count);
			//     this.demandContainer.addChild(node0);
			// }

			// let len = Math.ceil(info.UpgradeMaterial.length / 2);
			// this.upgradeMaterial1.id = info.UpgradeMaterial[level + len];
			// if(this.upgradeMaterial1.id > 0){
			//     this.upgradeMaterial1.count = Math.round(info.UpgradeCount[level + len]);
			//     let node1 = cc.instantiate(this.demandPrefab);
			//     node1.getComponent(DemandItem).init(this.upgradeMaterial1.id, this.upgradeMaterial1.count);
			//     this.demandContainer.addChild(node1);
			// }
		}
	}

	onHide() { }

	onDetailBtnClicked() {
		// RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceFacilityLevel, null, [this.id]);
	}

	onMoveBtnClicked() {
		let tbl = GameDataManager.s_instance
			.getConfigPool()
			.getFacilityTblById(this.id);
		RaceWindowHelper.s_instance.openWnd(
			RaceWindowName.RaceFacilitySelect,
			null,
			[this.id, tbl.Area, true]
		);
		this.onClose();
	}

	onClose() {
		if (this.isUpgrade) return;
		RaceWindowHelper.s_instance.closeWnd(
			RaceWindowName.RaceFacilityDetail,
			() => {
				Dispatcher.dispatchEvent(RaceEventName.closeFacilityDetail);
			}
		);
	}

	playLevelUpAnim() {
		this.topNode.active = this.bottomNode.active = false;
		// this.levelUpAnim.active = true;
		// this.levelUpAnim.getComponent(cc.Animation).play(null, 0);

		// if(this.area == 1){
		//     this.levelUpAnim2[0].active = true;
		//     this.levelUpAnim2[0].getComponent(cc.Animation).play(null, 0);
		// } else {
		//     this.levelUpAnim2[1].active = true;
		//     this.levelUpAnim2[1].getComponent(cc.Animation).play(null, 0);
		// }
		this.isUpgrade = true;
		this.scheduleOnce(() => {
			this.refreshInfo();
			this.topNode.active = this.bottomNode.active = true;
			this.popUp();
			this.isUpgrade = false;
		}, 2);
	}

	onUpgradeBtnClicked() {
		if (!this.checkUpgradeMaterial()) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
			return;
		} else {
			// const lvLimit = RaceData.s_instance.getConfig().getFacilityLevelLimit();
			const lvLimit = 12;
			const expdata = RaceData.s_instance
				.getManager("Facility")
				.getFacilityExp(this.id);
			if (expdata.level >= lvLimit) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.lvmax);
			} else {
				if (
					RaceData.s_instance
						.getManager("Player")
						.sub("money", this.upgradeMoney)
				) {
					SoundTool.playEffect(GameDef.SoundFacilityLevelUp);
					RaceData.s_instance
						.getManager("Knapsack")
						.subGoods(this.upgradeMaterial0.id, this.upgradeMaterial0.count);
					RaceData.s_instance
						.getManager("Knapsack")
						.subGoods(this.upgradeMaterial1.id, this.upgradeMaterial1.count);
					RaceData.s_instance
						.getManager("Facility")
						.updateFacilityLevel(this.id);
					this.playLevelUpAnim();
					return;
				}
			}
		}
	}

	checkUpgradeMaterial() {
		if (
			RaceData.s_instance
				.getManager("Knapsack")
				.getGoodsById(this.upgradeMaterial0.id) >=
			this.upgradeMaterial0.count &&
			RaceData.s_instance
				.getManager("Knapsack")
				.getGoodsById(this.upgradeMaterial1.id) >= this.upgradeMaterial1.count
		) {
			return true;
		}
		return false;
	}

	onNextClick() {
		RaceWindowHelper.s_instance.closeWnd(
			RaceWindowName.RaceFacilityDetail,
			() => {
				Dispatcher.dispatchEvent(RaceEventName.switchFacilityDetail, [
					this.id,
					true,
				]);
			}
		);
	}

	onPrevClick() {
		RaceWindowHelper.s_instance.closeWnd(
			RaceWindowName.RaceFacilityDetail,
			() => {
				Dispatcher.dispatchEvent(RaceEventName.switchFacilityDetail, [
					this.id,
					false,
				]);
			}
		);
	}

	onCoinRequireClick() {
		RaceWindowHelper.s_instance.openWnd(
			RaceWindowName.RaceMaterialDetail,
			null,
			[0]
		);
	}
}
