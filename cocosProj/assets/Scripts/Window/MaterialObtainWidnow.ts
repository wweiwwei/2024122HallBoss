import GameDef from "../../Scripts/Config/GameDef";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { FacilityAttrTbl } from "../../Scripts/tblDataManager/FacilityAttrTbl";
import { FacilityTbl } from "../../Scripts/tblDataManager/FacilityTbl";
import CalculateTool from "../../Scripts/Utils/CalculateTool";
import Loader from "../../Scripts/Utils/Loader";
import RequireLabelHelper from "../../Scripts/Utils/RequireLabelHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/MaterialObtainWidnow")
export default class MaterialObtainWidnow extends BaseWindow {
	@property(cc.Sprite) iconSp: cc.Sprite = null;
	@property(cc.Label) countLbl: cc.Label = null;
	@property(cc.Label) timeLbl: cc.Label = null;
	@property(cc.Label) btnLbl: cc.Label = null;
	@property(cc.Label) diamondCountLabel: cc.Label = null;
	@property(cc.Button) videoBtn: cc.Button = null;
	@property(cc.Label) tipLbl: cc.Label = null;
	@property(cc.Node) adShowNode: cc.Node = null;

	private materialId: number = 0;
	private count: number = 0;
	private facilityId: number = 0;
	private price: number = 0;

	onShown(args?: any[]) {
		let id = args[0];
		this.facilityId = id;
		let tbl: FacilityTbl = GameDataManager.s_instance
			.getConfigPool()
			.getFacilityTblById(id);
		let attr: FacilityAttrTbl =
			FacilityManager.s_instance.getFacilityAttrTblById(id);
		let level = FacilityManager.s_instance.getFacilityLevel(id);

		this.materialId = tbl.Formula[0];

		Loader.loadMaterialImgById(this.materialId, (spr: cc.SpriteFrame) => {
			this.iconSp.spriteFrame = spr;
		});
		let skipAd = 1;
		if (
			PlayerManager.s_instance.isSkipAd() &&
			PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId) > 1
		) {
			skipAd = PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId);
		}
		this.count = CalculateTool.eval(
			attr.VedioCount[0].replace("lv", level.toString())
		);
		this.countLbl.string =
			"x" +
			Math.floor(
				this.count * skipAd * BuffHelper.getProduceFacilityBuff(this.facilityId)
			);
		if (
			PlayerManager.s_instance.isSkipAd() &&
			PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId) > 1
		) {
			//免广告一次领完
			this.timeLbl.string = `${MultilingualAllCode.MaterialObtainWidnow.text1} ??value1==${1}`;
			this.adShowNode.active = false;
		} else {
			this.timeLbl.string = `${MultilingualAllCode.MaterialObtainWidnow.text1} ??value1==${PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId)}`;
			this.adShowNode.active = true;
		}
		let accTime = PlayerManager.s_instance.getMaterialDiamondObtainTimes(
			this.facilityId
		);
		if (accTime > GameDef.materialDiamondCost.length - 1) {
			accTime = GameDef.materialDiamondCost.length - 1;
		}
		this.price = GameDef.materialDiamondCost[accTime];
		this.diamondCountLabel.string = this.price.toString();
		RequireLabelHelper.checkDiamondEnough(this.diamondCountLabel, this.price);
		if (PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId) < 1) {
			this.videoBtn.interactable = false;
		}
		if (this.isFirstSkip()) {
			this.tipLbl.string = MultilingualAllCode.MaterialObtainWidnow.text2;
		} else {
			this.tipLbl.string = MultilingualAllCode.MaterialObtainWidnow.text3;
		}
	}

	onHide() { }
	@CLICKLOCK(2)
	onVedioBtnClicked() {
		if (PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId) < 1) {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_5);
		} else if (this.isFirstSkip()) {
			let skipAd = 1;
			if (
				PlayerManager.s_instance.isSkipAd() &&
				PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId) > 1
			) {
				skipAd = PlayerManager.s_instance.getMaterialObtainTimes(
					this.facilityId
				);
			}
			PlayerManager.s_instance.subMaterialObtainTimes(this.facilityId, skipAd);
			WindowHelper.s_instance.closeWnd(WindowName.MaterialObtain, () => {
				WindowHelper.s_instance.openWnd("Congratulation", null, [
					{
						reward: [
							{
								id: this.materialId,
								count: Math.floor(
									this.count *
									skipAd *
									BuffHelper.getProduceFacilityBuff(this.facilityId)
								),
							},
						],
					},
				]);
			});
			let skipedList: number[] =
				GameSimpleDataCacheManager.s_instance.getStorageValue(
					"firstAdMaterialObtainSkip"
				) || [];
			skipedList.push(this.facilityId);
			GameSimpleDataCacheManager.s_instance.setStorageValue(
				"firstAdMaterialObtainSkip",
				skipedList
			);
		} else {
			SDKManager.s_instance.showRewardVedio(
				() => {
					let skipAd = 1;
					if (
						PlayerManager.s_instance.isSkipAd() &&
						PlayerManager.s_instance.getMaterialObtainTimes(this.facilityId) > 1
					) {
						skipAd = PlayerManager.s_instance.getMaterialObtainTimes(
							this.facilityId
						);
					}
					PlayerManager.s_instance.subMaterialObtainTimes(
						this.facilityId,
						skipAd
					);
					WindowHelper.s_instance.closeWnd(WindowName.MaterialObtain, () => {
						WindowHelper.s_instance.openWnd("Congratulation", null, [
							{
								reward: [
									{
										id: this.materialId,
										count: Math.floor(
											this.count *
											skipAd *
											BuffHelper.getProduceFacilityBuff(this.facilityId)
										),
									},
								],
							},
						]);
					});
				},
				null,
				"MaterialObtain"
			);
		}
	}
	@CLICKLOCK(2)
	onDiamondObtainClicked() {
		if (
			PlayerManager.s_instance.subDiamond(this.price, true, "MaterialObtain")
		) {
			PlayerManager.s_instance.addMaterialDiamondObtainTimes(this.facilityId);
			WindowHelper.s_instance.closeWnd(WindowName.MaterialObtain, () => {
				WindowHelper.s_instance.openWnd("Congratulation", null, [
					{
						reward: [
							{
								id: this.materialId,
								count: Math.floor(
									this.count *
									BuffHelper.getProduceFacilityBuff(this.facilityId)
								),
							},
						],
					},
				]);
			});
		} else {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
		}
	}
	isFirstSkip() {
		//首次领取跳过广告
		let skipedList: number[] =
			GameSimpleDataCacheManager.s_instance.getStorageValue(
				"firstAdMaterialObtainSkip"
			) || [];
		return !(skipedList.indexOf(this.facilityId) > -1);
	}
}
