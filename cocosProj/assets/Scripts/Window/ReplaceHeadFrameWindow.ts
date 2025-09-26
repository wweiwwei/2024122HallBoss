import ReplaceHeadFrameItem from "../../Scripts/Components/UI/ReplaceHeadFrameItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager, { MateriaiItemType } from "../../Scripts/DataManager/KnapsackManager";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import Global from "../../Scripts/Utils/Global";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ReplaceHeadFrameWindow extends BaseWindow {
	@property(cc.Prefab) replaceItem: cc.Prefab = null;
	@property(cc.Node) conntext: cc.Node = null;
	@property(cc.Label) nameLabel: cc.Label = null;
	@property(cc.Label) tipLabel: cc.Label = null;
	@property(cc.Sprite) iconSp: cc.Sprite = null;
	@property(cc.Sprite) headFrameSp: cc.Sprite = null;
	@property(cc.SpriteFrame) dftheadFrameSp: cc.SpriteFrame = null;
	public compList: ReplaceHeadFrameItem[] = [];
	public chooseId: number = 0;
	onShown(args?: any[]) {
		this.chooseId = Global.s_instance.avatar.headFrame;
		this.nameLabel.string = "";
		this.tipLabel.string = "";
		this.updateSelected();
		const tbl: EmployeeTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(Global.s_instance.avatar.playerIcon);
		Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
			this.iconSp.spriteFrame = img;
		});
		this.nameLabel.string = tbl.Name;
	}

	updateSelected() {
		let tbls = PropertyManager.s_instance.getHeadFrameTbls();
		this.compList.forEach((comp) => (comp.node.active = false));
		tbls.forEach((tbl, idx) => {
			if (!this.compList[idx]) {
				let nd = cc.instantiate(this.replaceItem);
				nd.parent = this.conntext;
				this.compList[idx] = nd.getComponent(ReplaceHeadFrameItem);
			}
			this.compList[idx].node.active = true;
			this.compList[idx]
				.getComponent(ReplaceHeadFrameItem)
				.init(tbl.id, this.chooseId, this.chooseCallBack.bind(this));

			if (tbl.id === this.chooseId) {
				this.nameLabel.string = tbl.Name;
				this.tipLabel.string = tbl.Description;
				Loader.loadCommonById(tbl.id, (img: cc.SpriteFrame) => {
					this.headFrameSp.spriteFrame = img;
				});
			}
		});
		if (this.chooseId === 0) {
			this.headFrameSp.spriteFrame = this.dftheadFrameSp;
			this.nameLabel.string = "";
			this.tipLabel.string = "";
		}
	}
	reset() {
		this.chooseCallBack(0);
	}
	chooseCallBack(id: number) {
		this.chooseId = id;
		this.updateSelected();
	}
	onHide() { }
	@CLICKLOCK(1)
	saveHandle() {
		let tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(this.chooseId);
		if (
			this.chooseId === 0 ||
			(tbl &&
				tbl.Type === MateriaiItemType.headFrame &&
				KnapsackManager.s_instance.getGoodsById(this.chooseId) >= 1)
		) {
			NetworkManager.request("game/setHeadFrame", {
				headFrame: this.chooseId,
			}).then(() => {
				Global.s_instance.avatar.headFrame = this.chooseId;
				ToastHelper.showTip(
					MultilingualAllCode.Global.toasttip.headframechangesucc
				);
				Dispatcher.dispatchEvent(EventName.Presonal);
			});
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.needheadframe);
		}
	}
}
