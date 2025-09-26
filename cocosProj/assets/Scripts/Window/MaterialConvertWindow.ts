import Convertlistitem, { ConvertlistitemState } from "../../Scripts/Components/UI/Convertlistitem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDef from "../../Scripts/Config/GameDef";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { ItemData } from "../../Scripts/DataManager/NewBossOrderManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MaterialConvertWindow")
export default class MaterialConvertWindow extends BaseWindow {
	@property(cc.Sprite) sourceIcon: cc.Sprite = null;
	@property(cc.Node) sourceContent: cc.Node = null;
	@property(cc.Sprite) targetIcon: cc.Sprite = null;
	@property(cc.Node) targetContent: cc.Node = null;
	@property(cc.Prefab) convertlistitem: cc.Prefab = null;

	@property(KnapsackListItem) source: KnapsackListItem = null;
	@property(cc.Label) sourceCount: cc.Label = null;
	@property(KnapsackListItem) target: KnapsackListItem = null;
	@property(cc.Label) targetCount: cc.Label = null;

	@property(cc.Label) ratio: cc.Label = null;
	@property(cc.Node) slider: cc.Node = null;
	@property(cc.Button) transformBtn: cc.Button = null;

	private ConvertMaterialIdList: number[] = [30001, 30002, 30003, 30004, 30014];
	private ConvertState = {
		sourceId: -1,
		targetId: -1,
		sourceCount: -1,
		targetCount: -1,
	};

	private sourceList: Convertlistitem[] = [];
	private targetList: Convertlistitem[] = [];
	onShown(args?: any[]) {
		this.ConvertMaterialIdList.forEach((id) => {
			let source = cc.instantiate(this.convertlistitem);
			source.parent = this.sourceContent;
			this.sourceList.push(source.getComponent(Convertlistitem));
			source.on("click", () => {
				if (id !== this.ConvertState.sourceId) {
					this.ConvertState.sourceId = id;
					if (this.ConvertState.targetId === this.ConvertState.sourceId) {
						this.ConvertState.targetId = this.ConvertMaterialIdList.filter(
							(i) => i !== this.ConvertState.sourceId
						)[0];
					}
					this.updateState();
				}
			});

			let target = cc.instantiate(this.convertlistitem);
			target.parent = this.targetContent;
			this.targetList.push(target.getComponent(Convertlistitem));
			target.on("click", () => {
				if (id !== this.ConvertState.sourceId) {
					this.ConvertState.targetId = id;
					this.updateState();
				}
			});
		});
		this.ConvertState.sourceId = this.ConvertMaterialIdList[0];
		this.ConvertState.targetId = this.ConvertMaterialIdList[1];
		this.updateState();
	}
	updateState() {
		this.ConvertMaterialIdList.forEach((id, idx) => {
			let count = KnapsackManager.s_instance.getGoodsById(id);
			this.sourceList[idx].init(id, count);
			this.sourceList[idx].changeState(
				id === this.ConvertState.sourceId
					? ConvertlistitemState.active
					: ConvertlistitemState.normal
			);
			if (id === this.ConvertState.sourceId) {
				this.source.init(id, count);
				this.source.hideCount();
				Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
					this.sourceIcon.spriteFrame = img;
				});
			}

			this.targetList[idx].init(id, count);
			let state =
				id === this.ConvertState.sourceId
					? ConvertlistitemState.disable
					: id === this.ConvertState.targetId
						? ConvertlistitemState.active
						: ConvertlistitemState.normal;
			this.targetList[idx].changeState(state);
			if (id === this.ConvertState.targetId) {
				this.target.init(id, count);
				this.target.hideCount();
				Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
					this.targetIcon.spriteFrame = img;
				});
			}
		});
		this.onSliderChange();
	}
	onHide() { }

	onSliderChange() {
		let count = KnapsackManager.s_instance.getGoodsById(
			this.ConvertState.sourceId
		);
		this.slider.getComponent(cc.ProgressBar).progress =
			this.slider.getComponent(cc.Slider).progress;
		this.ConvertState.sourceCount = Math.floor(
			this.slider.getComponent(cc.Slider).progress * count
		);

		const FacilityExpData = FacilityManager.s_instance.getFacilityExp(
			GameDef.FacilityId.MaterialConvert
		);
		let ratio = FacilityExpData.getMaterialConvertPowerRecover() / 10000;
		this.ratio.string = `${Math.floor(10 * (1 / ratio)) / 10}:1`;
		this.ConvertState.targetCount = Math.floor(
			this.ConvertState.sourceCount * ratio
		);
		this.sourceCount.string = this.ConvertState.sourceCount.toString();
		this.targetCount.string = this.ConvertState.targetCount.toString();
	}

	onConvertBtnClick() {
		let count = KnapsackManager.s_instance.getGoodsById(
			this.ConvertState.sourceId
		);
		if (
			count >= this.ConvertState.sourceCount &&
			this.ConvertState.sourceCount > 0
		) {
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				"是否转换",
				() => {
					if (
						KnapsackManager.s_instance.getGoodsById(
							this.ConvertState.sourceId
						) >= this.ConvertState.sourceCount &&
						this.ConvertState.sourceCount > 0
					) {
						let items: ItemData[] = [];
						items.push({
							id: this.ConvertState.targetId,
							count: this.ConvertState.targetCount,
						});
						KnapsackManager.s_instance.subGoods(
							this.ConvertState.sourceId,
							this.ConvertState.sourceCount
						);
						WindowHelper.s_instance.openWnd("Congratulation", null, [
							{ reward: items },
						]);
						this.updateState();
					} else {
						ToastHelper.showTip(MultilingualAllCode.Global.toasttip.lackres);
					}
				},
				null,
			]);
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.lackres);
		}
	}
}
