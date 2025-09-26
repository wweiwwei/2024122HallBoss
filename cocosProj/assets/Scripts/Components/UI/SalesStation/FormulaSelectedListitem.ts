import EventName from "../../../Config/EventName";
import FormulaManager, {
	FormulaExp,
} from "../../../DataManager/FormulaManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import MissionManager from "../../../DataManager/MissionManager";
import SalesStationManager from "../../../DataManager/SalesStationManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import SaleStationBuffHelper from "../../../Helper/SalesStation/SaleStationBuffHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { FormulaAttrTbl } from "../../../tblDataManager/FormulaAttrTbl";
import { MaterialTbl } from "../../../tblDataManager/MaterialTbl";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/SalesStation/FormulaSelectedListitem")
export default class FormulaSelectedListitem extends BaseComp {
	@property(cc.Sprite) iconSp: cc.Sprite = null;
	@property(cc.Label) nameLbl: cc.Label = null;
	@property(cc.ProgressBar) progress: cc.ProgressBar = null;
	@property(cc.Label) levelLbl: cc.Label = null;
	@property(cc.Label) progressLbl: cc.Label = null;
	@property(cc.Label) storageLabel: cc.Label = null;
	@property(cc.Button) handlerBtn: cc.Button = null;
	@property([cc.Label]) priceList: cc.Label[] = [];
	@property(cc.Button) combo_btn1Btn: cc.Button = null;
	@property(cc.Button) combo_btn2Btn: cc.Button = null;
	@property(cc.Label) combo_btn1Lab: cc.Label = null;
	@property(cc.Label) combo_btn2Lab: cc.Label = null;

	@property(cc.Material) btnMaterial: cc.Material[] = []
	private id: number = -1;
	private makeCount: number = 0;
	private click_callback: Function = null;
	private needSelectCount: boolean;
	init(
		id: number,
		option: {
			call_back?: Function;
			disable?: boolean;
			needSelectCount: boolean;
		}
	) {
		this.id = id;
		this.click_callback = option.call_back;
		this.needSelectCount = option.needSelectCount;
		let formulaTbl: FormulaAttrTbl =
			FormulaManager.s_instance.getFormulaTblById(id);
		let materialTbl: MaterialTbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(id);

		this.nameLbl.string = materialTbl.Name;
		this.levelLbl.string = `lv:${formulaTbl.Level}`;
		Loader.loadMaterialImg(materialTbl.Image, (sp: cc.SpriteFrame) => {
			this.iconSp.spriteFrame = sp;
		});

		this.handlerBtn.interactable = !option.disable;
		// this.combo_btn1Btn.interactable = !option.disable;
		// this.combo_btn2Btn.interactable = !option.disable;
		// this.combo_btn1Btn.getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[1])
		// this.combo_btn2Btn.getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[1])


		this.priceList[0].string = `${formulaTbl.Price}`;
		this.priceList[1].string = `${formulaTbl.Trophy}`;
		this.refreshExp();
		this.refStorage();

		let comboId = SalesStationManager.s_instance.getMatchComboInId(this.id);
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		if (comboTbl) {
			this.combo_btn2Btn.node.active = true;
			this.combo_btn2Lab.string = comboTbl.name;

			const _data = SalesStationManager.s_instance.getComboData(comboId);
			if (_data && !_data.isUnlock) {
				this.combo_btn2Btn.getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[1])
				return;
			}
		} else {
			this.combo_btn2Btn.node.active = false;
		}

		let comboId2 = SalesStationManager.s_instance.getIsCustomPackage(this.id);
		const comboTbl2 = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId2);
		if (comboTbl2) {
			this.combo_btn1Btn.node.active = true;
			this.combo_btn1Lab.string = comboTbl2.name;

			const _data = SalesStationManager.s_instance.getComboData(comboId2);
			if (_data && !_data.isUnlock) {
				this.combo_btn1Btn.getComponent(cc.Sprite).setMaterial(0, this.btnMaterial[1])
				return;
			}
		} else {
			this.combo_btn1Btn.node.active = false;
		}
	}


	private getRemain(id: number) {
		let remain = 0;
		let storage = KnapsackManager.s_instance.getGoodsById(id);
		let count = 0;
		let infos = SalesStationManager.s_instance.getStationInfo();
		infos.forEach((info) => {
			info.formulaIdList.forEach((item) => {
				if (item.id > 0 && item.id === id) {
					count += item.count;
				}
			});
		});
		let tempCount = 0;
		// let temps = SalesStationManager.s_instance.getTempEditStationInfo();
		// temps.stationInfo.forEach((info) => {
		// 	info.formulaIdList.forEach((item) => {
		// 		if (item.id > 0 && item.id === id) {
		// 			tempCount += item.count;
		// 		}
		// 	});
		// });
		remain = storage + count - tempCount;

		return remain
	}

	//自定义套餐
	openComboBtn1() {
		let comboId = SalesStationManager.s_instance.getIsCustomPackage(this.id);
		const _data = SalesStationManager.s_instance.getComboData(comboId);
		if (_data && !_data.isUnlock) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.needunlock);//未解锁
			return;
		}
		let data: { id: number, index: number, min: number, max: number, isMax: boolean }[] = []
		let maxCount = SaleStationBuffHelper.getShelvesStorageLimit();
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);

		if (comboTbl) {
			if (comboTbl.id == 1000) {//显示自定义套餐按钮
				let formulas = SalesStationManager.s_instance.getData().comboData[comboTbl.id].formulaId
				for (let i = 0; i < formulas.length; i++) {
					let maxNum = Math.min(maxCount, this.getRemain(formulas[i]))
					data.push({ id: formulas[i], index: i, min: 1, max: maxNum, isMax: true })
				}
			}
		}

		if (data.every((data) => {
			return data.max > 0
		})) {
		}
		else {
			ToastHelper.showTip("gkey_6229");//菜不够
			return
		}

		WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
			"multiple",
			data,
			(info: { id: number, count: number }[]) => {
				this.click_callback(info);
			},
		]);
	}

	//其他套餐
	openComboBtn2() {
		let comboId = SalesStationManager.s_instance.getMatchComboInId(this.id);
		const _data = SalesStationManager.s_instance.getComboData(comboId);
		if (_data && !_data.isUnlock) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.needunlock);//未解锁
			return;
		}
		let data: { id: number, index: number, min: number, max: number, isMax: boolean }[] = []
		let maxCount = SaleStationBuffHelper.getShelvesStorageLimit();
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		if (comboTbl) {
			for (let i = 0; i < comboTbl.formulas.length; i++) {
				let maxNum = Math.min(maxCount, this.getRemain(comboTbl.formulas[i]))
				data.push({ id: comboTbl.formulas[i], index: i, min: 1, max: maxNum, isMax: true })
			}
		}

		if (data.every((data) => {
			return data.max > 0
		})) {
		}
		else {
			ToastHelper.showTip("gkey_6229");//菜不够
			return
		}

		WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
			"multiple",
			data,
			(info: { id: number, count: number }[]) => {
				this.click_callback(info);
			},
		]);
	}


	@message(EventName.refStorage)
	refStorage() {
		if (this.id > 0) {
			this.storageLabel.string = numToString.s_instance.getNumString(
				KnapsackManager.s_instance.getGoodsById(this.id)
			);
		}
	}

	@message([EventName.refreshExp])
	refreshExp() {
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
	}
	showDetail() {
		WindowHelper.s_instance.openWnd("FoodLevel", null, [this.id]);
	}
	selectedCount() {
		let remain = 0;
		let storage = KnapsackManager.s_instance.getGoodsById(this.id);
		let count = 0;
		let infos = SalesStationManager.s_instance.getStationInfo();
		infos.forEach((info) => {
			info.formulaIdList.forEach((item) => {
				if (item.id > 0 && item.id === this.id) {
					count += item.count;
				}
			});
		});
		let tempCount = 0;
		let temps = SalesStationManager.s_instance.getTempEditStationInfo();
		temps.stationInfo.forEach((info) => {
			info.formulaIdList.forEach((item) => {
				if (item.id > 0 && item.id === this.id) {
					tempCount += item.count;
				}
			});
		});
		remain = storage + count - tempCount;
		let maxCount = SaleStationBuffHelper.getShelvesStorageLimit();
		if (remain > 0 && this.id > 0 && this.click_callback) {
			WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
				1,
				Math.min(maxCount, remain),
				(number: number) => {
					this.click_callback([{ id: this.id, count: number }]);
				},
				"请设置上架的数量",
				null,
				true
			]);
		}
		if (remain <= 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.oneleast);
		}
	}
	onHandlerBtnClicked() {
		if (this.needSelectCount) {
			this.selectedCount();
		} else {
			if (this.id > 0 && this.click_callback) {
				this.click_callback([{ id: this.id, count: 1 }]);
			}
		}
	}
	getId() {
		return this.id;
	}
}
