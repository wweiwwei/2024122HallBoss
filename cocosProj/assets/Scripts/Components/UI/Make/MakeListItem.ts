import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import FormulaManager, {
	FormulaExp,
} from "../../../DataManager/FormulaManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import GuidanceManager from "../../../DataManager/GuidanceManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import MissionManager from "../../../DataManager/MissionManager";
import OrderManager from "../../../DataManager/OrderManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import AutoMakeHelper from "../../../Helper/AutoMakeHelper";
import BuffHelper from "../../../Helper/BuffHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { FormulaAttrTbl } from "../../../tblDataManager/FormulaAttrTbl";
import { MaterialTbl } from "../../../tblDataManager/MaterialTbl";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import AutoMakeTime from "./AutoMakeTime";
import DemandItem from "./DemandItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Make/MakeListItem")
export default class MakeListItem extends BaseComp {
	@property(cc.Sprite) iconSp: cc.Sprite = null;
	@property(cc.Label) nameLbl: cc.Label = null;
	@property(cc.Label) levelLbl: cc.Label = null;
	@property(cc.RichText) orderCountLbl: cc.RichText = null;
	@property(cc.Node) demandContainer: cc.Node = null;
	@property(cc.Prefab) demandPrefab: cc.Prefab = null;
	@property(cc.ProgressBar) progress: cc.ProgressBar = null;
	@property(cc.Label) progressLbl: cc.Label = null;
	@property(cc.Animation) levelUpAnim: cc.Animation = null;
	@property(cc.Node) guideNode: cc.Node = null;
	@property(cc.Label) storageLabel: cc.Label = null;
	@property(cc.Node) NameLabelContainer: cc.Node = null;
	@property(cc.Prefab) NameLabelPrefab: cc.Prefab = null;
	@property(cc.Node) showOneMake: cc.Node = null;
	@property(cc.Node) cancelOneMake: cc.Node = null;
	@property(cc.Node) autoMakeProgressNode: cc.Node = null;
	@property(cc.Label) autoMakeLbl: cc.Label = null;
	@property(cc.Node) asNode: cc.Node = null;

	@property(cc.Material) btnMaterial: cc.Material[] = [];

	private id: number = -1;
	private makeCount: number = 0;
	init(id: number) {
		this.id = id;
		let formulaTbl: FormulaAttrTbl =
			FormulaManager.s_instance.getFormulaTblById(id);
		let materialTbl: MaterialTbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(id);
		this.nameLbl.string = materialTbl.Name;
		// 关闭自动做菜展示
		this.autoMakeProgressNode.active = false;
		this.autoMakeLbl.node.active = false;
		this.asNode.active = true;

		Loader.loadMaterialImg(materialTbl.Image, (sp: cc.SpriteFrame) => {
			this.iconSp.spriteFrame = sp;
		});

		if (this.demandContainer.childrenCount == 0) {
			for (let i = 0; i < formulaTbl.InputMaterial.length; ++i) {

				const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(formulaTbl.InputMaterial[i]);

				let node = cc.instantiate(this.demandPrefab);
				node.getComponent(DemandItem).init(formulaTbl.InputMaterial[i], Math.floor(formulaTbl.InputQuantity[i] * BuffHelper.getFormulaMaterialsReduceBuff(id)), tbl.Name);
				this.demandContainer.addChild(node);
			}
		}

		// if (this.NameLabelContainer.childrenCount == 0) {
		// 	this.scheduleOnce(() => {
		// 		this.demandContainer.children.forEach((node) => {
		// 			const id = node.getComponent(DemandItem).materialId;
		// 			const tbl = GameDataManager.s_instance
		// 				.getConfigPool()
		// 				.getMaterialTblById(id);
		// 			let label = cc.instantiate(this.NameLabelPrefab);
		// 			label.getComponent(cc.Label).string = tbl.Name;
		// 			this.NameLabelContainer.addChild(label);
		// 			NodeHelper.setPosInNodeSpace(
		// 				label,
		// 				cc.v2(0, -60),
		// 				node.getChildByName("demandIcon")
		// 			);
		// 			this.schedule(
		// 				() => {
		// 					NodeHelper.setPosInNodeSpace(
		// 						label,
		// 						cc.v2(0, -60),
		// 						node.getChildByName("demandIcon")
		// 					);
		// 				},
		// 				0.1,
		// 				3
		// 			);
		// 		});
		// 	}, 0.1);
		// } else {
		// 	this.demandContainer.children.forEach((node, index) => {
		// 		const id = node.getComponent(DemandItem).materialId;
		// 		const tbl = GameDataManager.s_instance
		// 			.getConfigPool()
		// 			.getMaterialTblById(id);
		// 		let label = this.NameLabelContainer.children[index];
		// 		label.getComponent(cc.Label).string = tbl.Name;
		// 		NodeHelper.setPosInNodeSpace(
		// 			label,
		// 			cc.v2(0, -60),
		// 			node.getChildByName("demandIcon")
		// 		);
		// 		this.schedule(
		// 			() => {
		// 				NodeHelper.setPosInNodeSpace(
		// 					label,
		// 					cc.v2(0, -60),
		// 					node.getChildByName("demandIcon")
		// 				);
		// 			},
		// 			0.1,
		// 			3
		// 		);
		// 	});
		// }

		this.refreshExp();
		this.refreshLevel();
		this.refOneMake(this.id);

		this.levelUpAnim.on(
			cc.Animation.EventType.FINISHED,
			function () {
				this.levelUpAnim.node.active = false;
				this.refreshLevel();
			},
			this
		);

		let info = GuidanceManager.s_instance.getGuidance();
		if (info.length > 0 && info[1] == this.id) {
			this.guideNode.active = true;
		} else {
			this.guideNode.active = false;
		}
		this.refStorage();
	}

	@message([EventName.refAutoMake])
	refOneMake(makeId: number) {
		if (PlayerManager.s_instance.isAutoMake()) {
			// 都没有
			if (
				PropertyManager.s_instance.get("makeVideoData").length <
				BuffHelper.getAUTOMAKELISTCOUNT() &&
				!PropertyManager.s_instance.getMakeVideoDataByMakeId(this.id)
			) {
				this.showOneMake.active = true;
				this.showOneMake.children[0].getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[0]);
				this.cancelOneMake.active = false;
				this.autoMakeProgressNode.active = false;
				this.autoMakeLbl.node.active = false;

				this.asNode.active = true;
				this.demandContainer.active = true;
				this.NameLabelContainer.active = true;
				this.makeCount = null;

				let tbl = FormulaManager.s_instance.getFormulaTblById(this.id);
				for (let i = 0; i < tbl.InputMaterial.length; i++) {
					let use = KnapsackManager.s_instance.getGoodsById(
						tbl.InputMaterial[i]
					); // 库存
					let consume = Math.floor(
						tbl.InputQuantity[i] *
						BuffHelper.getFormulaMaterialsReduceBuff(this.id)
					);

					if (
						this.makeCount == null ||
						this.makeCount > Math.floor(use / consume)
					) {
						this.makeCount = Math.floor(use / consume);
					}
				}
				this.showOneMake
					.getChildByName("countLabel")
					.getComponent(
						cc.Label
					).string = `${MultilingualAllCode.MakeListItem.text2} ??value1==${numToString.s_instance.getNumString(
						this.makeCount >= this.getAutoMakeCount()
							? this.getAutoMakeCount()
							: this.makeCount
					)}`;
			} else if (PropertyManager.s_instance.getMakeVideoDataByMakeId(this.id)) {
				this.showOneMake.active = false;
				this.showOneMake.children[0].getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[0]);
				this.cancelOneMake.active = true;
				let data = PropertyManager.s_instance.getMakeVideoDataByMakeId(this.id);
				this.scheduleOnce(() => {
					this.autoMakeProgressNode
						.getComponent(AutoMakeTime)
						.init(data.makeId, this.orderCountLbl);
					this.autoMakeLbl.string = `${numToString.s_instance.getNumString(
						data.finalCount
					)}/${numToString.s_instance.getNumString(data.maxCount)}`;

					this.autoMakeProgressNode.active = true;
					this.autoMakeLbl.node.active = true;
					this.asNode.active = false;
					this.demandContainer.active = false;
					this.NameLabelContainer.active = false;
				}, 0.1);
			} else {
				this.showOneMake.active = false;
				this.showOneMake.children[0].getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[0]);

				this.cancelOneMake.active = false;
				this.autoMakeProgressNode.active = false;
				this.autoMakeLbl.node.active = false;

				this.asNode.active = true;
				this.demandContainer.active = true;
				this.NameLabelContainer.active = true;
			}
		} else {
			this.showOneMake.active = true;
			this.showOneMake.children[0].getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[1]);
			this.cancelOneMake.active = false;
			this.autoMakeProgressNode.active = false;
			this.autoMakeLbl.node.active = false;

			this.asNode.active = true;
			this.demandContainer.active = true;
			this.NameLabelContainer.active = true;
		}
		this.refreshExp();
	}

	@message(EventName.refStorage)
	refStorage() {
		if (this.id > 0) {
			let tbl = FormulaManager.s_instance.getFormulaTblById(this.id);
			for (let i = 0; i < tbl.InputMaterial.length; i++) {
				let use = KnapsackManager.s_instance.getGoodsById(tbl.InputMaterial[i]); // 库存
				let consume = Math.floor(
					tbl.InputQuantity[i] *
					BuffHelper.getFormulaMaterialsReduceBuff(this.id)
				);

				if (
					this.makeCount == null ||
					this.makeCount > Math.floor(use / consume)
				) {
					this.makeCount = Math.floor(use / consume);
				}
			}
			this.storageLabel.string = numToString.s_instance.getNumString(
				KnapsackManager.s_instance.getGoodsById(this.id)
			);
			if (!PlayerManager.s_instance.isAutoMake()) {
				this.showOneMake.children[1].getComponent(cc.Label).string = "gkey_3999"
			}
			else {
				this.showOneMake
					.getChildByName("countLabel")
					.getComponent(cc.Label).
					string = `${MultilingualAllCode.MakeListItem.text2} ??value1==${numToString.s_instance.getNumString(
						this.makeCount >= this.getAutoMakeCount()
							? this.getAutoMakeCount()
							: this.makeCount
					)}`;
			}
		}
	}

	@message([EventName.refreshExp, EventName.submitRatioChange])
	refreshExp() {
		console.log("refreshExp");
		let tbl: FormulaAttrTbl = FormulaManager.s_instance.getFormulaTblById(
			this.id
		);
		let info: FormulaExp = FormulaManager.s_instance.getFormulaExp(this.id);

		if (info.level < MissionManager.s_instance.getFormulaLevelLimit() - 1) {
			this.progressLbl.string = `${info.exp}/${tbl.Condition[0]}`;
			this.progress.progress = info.exp / tbl.Condition[0];
		} else {
			this.progressLbl.string = "Max";
			this.progress.progress = 1;
		}
		// let ratio = OrderManager.s_instance.getSubmitRatio()
		let orderCount = OrderManager.s_instance.getCountByFormulaId(this.id);
		if (orderCount == 0) {
			this.orderCountLbl.node.active = false;
		} else {
			this.orderCountLbl.node.active = true;
			this.orderCountLbl.string = LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text13, [`<color=#DA3827>${orderCount.toString()}</c>`])
		}
	}

	refreshLevel() {
		let info: FormulaExp = FormulaManager.s_instance.getFormulaExp(this.id);
		this.levelLbl.string = "Lv." + (info.level + 1);
	}

	@message(EventName.formulaUpgrade)
	levelUp(id: number) {
		if (id == this.id) {
			this.levelUpAnim.node.active = true;
			this.levelUpAnim.play(null, 0);
		}
	}

	showDetail() {
		WindowHelper.s_instance.openWnd("FoodLevel", null, [this.id]);
	}

	onClicked() {
		if (PropertyManager.s_instance.getMakeVideoDataByMakeId(this.id)) return;
		if (
			OrderManager.s_instance.addOrder(
				this.id,
				this.node.convertToWorldSpaceAR(cc.v2())
			)
		) {
			// 点击做菜
			Dispatcher.dispatchEvent(EventName.refProductionMakeItem, [this.id]);
			this.refOneMake(this.id);
			this.refreshExp();
			this.guideNode.active = false;
		}
	}

	// 离线做菜
	@CLICKLOCK(2)
	oneMakeHandle() {
		if (!PlayerManager.s_instance.isAutoMake()) {
			// ToastHelper.showTip("gkey_5898")
			ToastHelper.showTip("gkey_6469")
			return
		}

		if (this.makeCount == 0) {
			ToastHelper.showToast(MultilingualAllCode.MakeListItem.text3);
			return;
		}
		let oneTime = AutoMakeHelper.s_instance.getMakeOneTime(this.id);
		var isMax = true
		WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
			1,
			this.makeCount >= this.getAutoMakeCount()
				? this.getAutoMakeCount()
				: this.makeCount,
			(number: number) => {
				AutoMakeHelper.s_instance.addAutoMake(this.id, number);
			},
			MultilingualAllCode.MakeListItem.text1,
			oneTime,
			isMax
		]);
	}

	@CLICKLOCK(2)
	cancelMakeHandle() {
		// 如果有值 要进行结算
		if (!PropertyManager.s_instance.getMakeVideoDataByMakeId(this.id)) {
			return;
		}
		AutoMakeHelper.s_instance.cancelAutoMake(this.id);
	}

	showAutoTips(num: number) {
		this.autoMakeLbl.string = "0/0";
	}

	@message(EventName.updateAutoMakeShow)
	updateAutoMakeShow(makeId: number) {
		if (makeId !== this.id) return;
		let data = PropertyManager.s_instance.getMakeVideoDataByMakeId(this.id);
		if (!data) return;
		this.autoMakeProgressNode
			.getComponent(AutoMakeTime)
			.init(data.makeId, this.orderCountLbl);
		this.autoMakeLbl.string = `${numToString.s_instance.getNumString(
			data.finalCount
		)}/${numToString.s_instance.getNumString(data.maxCount)}`;
	}
	getId() {
		return this.id;
	}
	getAutoMakeCount() {
		let _slotLevel = PlayerManager.s_instance.getSlotLevel();
		let oneTime = AutoMakeHelper.s_instance.getMakeOneTime(this.id);
		return Math.min(
			Math.floor(GameDef.AutoMakeTime / oneTime) * _slotLevel,
			GameDef.AutoMakeMaxCount
		);
	}
}
