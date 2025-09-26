import DemandItem from "../../Scripts/Components/UI/Make/DemandItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MissionManager, { LvMissionDataHelper } from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import DialogueHelper from "../../Scripts/Helper/DialogueHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowsStateCheckHelper from "../../Scripts/Helper/WindowsStateCheckHelper";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import ManorManager from "../DataManager/ManorManager";
import { CLICKLOCK } from "../Framework/Decorator";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FacilityDetailWindow")
export default class FacilityDetailWindow extends BaseWindow {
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

	@property(cc.Node)
	convertInfoNode: cc.Node = null;

	@property(cc.Node)
	detailBtnNode: cc.Node = null;

	@property(cc.Node)
	decoRedTip: cc.Node = null;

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
		const tbl = GTable.getFacilityTblById(id);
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
		if (GameDef.SystemInclude.serverSettlement) {
			this.levelUpAnim.getComponent(cc.Animation).on(
				"finished",
				function () {
					this.levelUpAnim.active = false;
					this.refreshInfo();
					let level = GModel.facility.getFacilityLevel(this.id);
					this.topNode.active = this.bottomNode.active = true;
					DialogueHelper.s_instance.facilityLevelUp(this.id, level);
				},
				this
			);
		} else {
			this.levelUpAnim.getComponent(cc.Animation).on(
				"finished",
				function () {
					this.levelUpAnim.active = false;
					this.refreshInfo();
					let level = FacilityManager.s_instance.getFacilityLevel(this.id);
					this.topNode.active = this.bottomNode.active = true;
					DialogueHelper.s_instance.facilityLevelUp(this.id, level);
				},
				this
			);
		}
		if (GameDef.SystemInclude.facilityDecorate && WindowsStateCheckHelper.s_instance.getWindowsState("Manor").bshow && tbl.Type === 0) {
			const hasBouquet = ManorManager.s_instance.getBouquetList().some(d => d.relationUid === -1)
			const empty = Object.keys(FacilityManager.s_instance.getfacilityAdormentById(this.id).adornments).length === 0
			this.decoRedTip.active = hasBouquet && empty
		} else {
			this.decoRedTip.active = false
		}
	}

	refreshInfo() {
		let tbl = GTable.getFacilityTblById(this.id);
		let level = null;
		let info = null;
		if (GameDef.SystemInclude.serverSettlement) {
			level = GModel.facility.getFacilityLevel(this.id);
			info = GIndex.facility.facilityAttrTblByFacilityId.get(this.id);
		} else {
			level = FacilityManager.s_instance.getFacilityLevel(this.id);
			info = FacilityManager.s_instance.getFacilityAttrTblById(this.id);
		}

		this.area = tbl.Area;
		this.titleLbl.string = tbl.Name;
		this.levelLbl.string = `Lv.${level}`;
		this.descriptLbl.string = tbl.Description;

		if (tbl.Type === 0) {
			this.infoNodes[0].active = true;
			this.infoNodes[1].active = false;
			this.infoNodes[2].active = false;

			const FacilityExpData = FacilityManager.s_instance.getFacilityExp(this.id);
			const curProduce = FacilityExpData.getProduceInfo();
			const nextProduce = FacilityExpData.getNextLvProduceInfo();
			this.produceLbls[0].string = numToString.s_instance.getNumString(
				Math.floor(curProduce.produce * 60)
			);
			this.produceLbls[1].string = numToString.s_instance.getNumString(
				Math.floor(curProduce.maxStock)
			);
			this.produceLbls[2].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [
				`${(Math.floor((nextProduce.produce - curProduce.produce)))}`,
			]);
			this.produceLbls[3].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [
				`${(Math.floor(nextProduce.maxStock - curProduce.maxStock))}`,
			]);
		} else if (tbl.Type === 1) {
			this.infoNodes[0].active = false;
			this.infoNodes[1].active = true;
			this.infoNodes[2].active = false;

			this.unlockLbl.string = "";
			for (let i = 0; i < tbl.Formula.length; ++i) {
				let mTbl = GTable.getMaterialTblById(tbl.Formula[i]);
				if (mTbl.FacilityLevel[1] > level) {
					this.unlockLbl.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextUnlockFormula, [
						`${mTbl.FacilityLevel[1]}`,
						mTbl.Name
					]);
					break;
				}
			}
		} else if (tbl.Type == 2) {
			this.infoNodes[0].active = false;
			this.infoNodes[1].active = false;
			this.infoNodes[2].active = true;

			const FacilityExpData = FacilityManager.s_instance.getFacilityExp(this.id);
			const curProduce = FacilityExpData.getProduceInfo();
			const nextProduce = FacilityExpData.getNextLvProduceInfo();
			this.coinProduceLbls[0].string = numToString.s_instance.getNumString(
				curProduce.produce * 60
			);
			this.coinProduceLbls[1].string = numToString.s_instance.getNumString(
				curProduce.maxStock
			);
			this.coinProduceLbls[2].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [
				`${numToString.s_instance.getNumString((nextProduce.produce - curProduce.produce) * 60)}`
			]);
			this.coinProduceLbls[3].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [
				`${numToString.s_instance.getNumString(nextProduce.maxStock - curProduce.maxStock)}`
			]);
			this.powerRecovers[0].string = FacilityExpData.getEntertainmentPowerRecover().toString();
			this.powerRecovers[1].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.NextAttrChangeStr, [
				`${(FacilityExpData.getNextEntertainmentPowerRecover() - FacilityExpData.getEntertainmentPowerRecover())}`
			]);
		} else if (tbl.id === GameDef.FacilityId.MaterialConvert) {
			this.infoNodes[0].active = true;
			this.infoNodes[1].active = false;
			this.infoNodes[2].active = false;
			this.infoNodes[0].children[1].active = false;
			this.infoNodes[0].children[2].active = false;
			const FacilityExpData = FacilityManager.s_instance.getFacilityExp(this.id);
			const curProduce = FacilityExpData.getMaterialConvertPowerRecover();
			const nextProduce = FacilityExpData.getNextMaterialConvertPowerRecover();
			this.convertInfoNode.active = true;
			this.convertInfoNode.children[1].getComponent(cc.Label).string = `${curProduce}/10000`;
			this.convertInfoNode.children[2].getComponent(cc.Label).string = `(gkey_5792+${nextProduce - curProduce}/10000)`;
			this.detailBtnNode.children[0].active = false;
			this.detailBtnNode.children[1].getComponent(cc.Label).string = "gkey_5790";
			this.detailBtnNode.children[1].y = 0;
		}

		const CostBuff = BuffHelper.getFacilityUpgradeBuff(this.id);
		this.upgradeMoney = Math.round(info.UpgradeCoin[level] * CostBuff);
		if (isNaN(this.upgradeMoney)) {
			this.costLbl.node.parent.destroy();
			this.upgardeBtnNode.getChildByName("Lbl").getComponent(cc.Label).string = MultilingualAllCode.GameDef.MaxLevel;
			this.upgardeBtnNode.getComponent(cc.Button).destroy();
			this.demandContainer.removeAllChildren();
			this.produceLbls[2].string = "";
			this.produceLbls[3].string = "";
			this.coinProduceLbls[2].string = "";
			this.coinProduceLbls[3].string = "";
			this.powerRecovers[1].string = "";
			this.unlockLbl.string = MultilingualAllCode.GameDef.NoUpgradeItem;
		} else {
			this.costLbl.string = numToString.s_instance.getNumString(this.upgradeMoney);
			this.costLbl.node.getComponent(cc.LabelOutline).color = PlayerManager.s_instance.getMoney() >= this.upgradeMoney ? this.colors[0] : this.colors[1];
			this.demandContainer.removeAllChildren();
			this.upgradeMaterial0.id = info.UpgradeMaterial[level];
			if (this.upgradeMaterial0.id > 0) {
				this.upgradeMaterial0.count = Math.round(info.UpgradeCount[level]);
				let node0 = cc.instantiate(this.demandPrefab);
				node0.getComponent(DemandItem).init(this.upgradeMaterial0.id, this.upgradeMaterial0.count);
				this.demandContainer.addChild(node0);
			}

			let len = Math.ceil(info.UpgradeMaterial.length / 2);
			this.upgradeMaterial1.id = info.UpgradeMaterial[level + len];
			if (this.upgradeMaterial1.id > 0) {
				this.upgradeMaterial1.count = Math.round(info.UpgradeCount[level + len]);
				let node1 = cc.instantiate(this.demandPrefab);
				node1.getComponent(DemandItem).init(this.upgradeMaterial1.id, this.upgradeMaterial1.count);
				this.demandContainer.addChild(node1);
			}
		}
	}

	onHide(cb?: Function) {
		if (cb) {
			cb()
		}
	}

	onDetailBtnClicked() {
		if (this.id === GameDef.FacilityId.MaterialConvert) {
			WindowHelper.s_instance.openWnd("MaterialConvertWindow");
			this.onClose();
		} else {
			const tbl = GTable.getFacilityTblById(this.id);
			if (GameDef.SystemInclude.facilityDecorate && WindowsStateCheckHelper.s_instance.getWindowsState("Manor").bshow && tbl.Type === 0) {
				WindowHelper.s_instance.openWnd("FacilityDetailExWindow", () => {
					WindowHelper.s_instance.openWnd("FacilityDetail", null, [this.id]);
				}, [this.id]);
				WindowHelper.s_instance.closeWnd(WindowName.FacilityDetail);
			} else {
				WindowHelper.s_instance.openWnd("FacilityLevel", null, [this.id]);
			}
		}
	}

	onMoveBtnClicked() {
		let tbl = GTable.getFacilityTblById(this.id);
		WindowHelper.s_instance.openWnd("FacilitySelect", null, [
			this.id,
			tbl.Area,
			true,
		]);
		this.onClose();
	}

	onClose() {
		if (this.isUpgrade) return;
		WindowHelper.s_instance.closeWnd(WindowName.FacilityDetail, () => {
			Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
		});
	}

	playLevelUpAnim() {
		setTimeout(() => {
			WindowHelper.s_instance.openWnd("FacilityDetail", null, [this.id]);
		}, 2000);
		WindowHelper.s_instance.closeWnd(WindowName.FacilityDetail, () => {
			Dispatcher.dispatchEvent(EventName.closeFacilityDetail, [
				{ disableRecover: true },
			]);
		});
		// this.onCloseBtnClicked()
		// this.topNode.active = this.bottomNode.active = false;
		// // this.levelUpAnim.active = true;
		// // this.levelUpAnim.getComponent(cc.Animation).play(null, 0);

		// // if(this.area == 1){
		// //     this.levelUpAnim2[0].active = true;
		// //     this.levelUpAnim2[0].getComponent(cc.Animation).play(null, 0);
		// // } else {
		// //     this.levelUpAnim2[1].active = true;
		// //     this.levelUpAnim2[1].getComponent(cc.Animation).play(null, 0);
		// // }
		// this.isUpgrade = true;
		// this.scheduleOnce(() => {
		//     this.refreshInfo();
		//     let level = FacilityManager.s_instance.getFacilityLevel(this.id);
		//     this.topNode.active = this.bottomNode.active = true;
		//     this.popUp();
		//     this.isUpgrade = false;
		//     DialogueHelper.s_instance.facilityLevelUp(this.id, level);
		// }, 2)
	}

	@CLICKLOCK(1)
	onUpgradeBtnClicked() {
		if (!this.checkUpgradeMaterial()) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1);
			return;
		} else {
			let missionId = FacilityManager.s_instance.getUpgradeMissionId(this.id);
			if (
				missionId == 0 ||
				MissionManager.s_instance.isMissionComplete(missionId)
			) {
				if (PlayerManager.s_instance.subMoney(this.upgradeMoney, false)) {
					SoundTool.playEffect(GameDef.SoundFacilityLevelUp);
					KnapsackManager.s_instance.subGoods(
						this.upgradeMaterial0.id,
						this.upgradeMaterial0.count
					);
					KnapsackManager.s_instance.subGoods(
						this.upgradeMaterial1.id,
						this.upgradeMaterial1.count
					);
					FacilityManager.s_instance.updateFacilityLevel(this.id);
					this.playLevelUpAnim();
					return;
				} else {
					WindowHelper.s_instance.openWnd("DiamondUpgrade", null, [
						this.id,
						() => {
							SoundTool.playEffect(GameDef.SoundFacilityLevelUp);
							KnapsackManager.s_instance.subGoods(
								this.upgradeMaterial0.id,
								this.upgradeMaterial0.count
							);
							KnapsackManager.s_instance.subGoods(
								this.upgradeMaterial1.id,
								this.upgradeMaterial1.count
							);
							FacilityManager.s_instance.updateFacilityLevel(this.id);
							this.playLevelUpAnim();

						},
					]);
				}
			} else {
				LvMissionDataHelper.showUnlockTip(missionId);
			}
		}
	}

	checkUpgradeMaterial() {
		if (
			KnapsackManager.s_instance.getGoodsById(this.upgradeMaterial0.id) >=
			this.upgradeMaterial0.count &&
			KnapsackManager.s_instance.getGoodsById(this.upgradeMaterial1.id) >=
			this.upgradeMaterial1.count
		) {
			return true;
		}
		return false;
	}

	onNextClick() {
		WindowHelper.s_instance.closeWnd(WindowName.FacilityDetail, () => {
			Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [this.id, true]);
		});
	}

	onPrevClick() {
		WindowHelper.s_instance.closeWnd(WindowName.FacilityDetail, () => {
			Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [
				this.id,
				false,
			]);
		});
	}

	onCoinRequireClick() {
		WindowHelper.s_instance.openWnd("MaterialDetail", null, [0]);
	}
}
