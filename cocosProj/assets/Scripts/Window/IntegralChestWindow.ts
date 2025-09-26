import IntegralChestItem from "../../Scripts/Components/UI/TreasureChest/IntegralChestItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import IntegralChestManager from "../../Scripts/DataManager/IntegralChestManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/IntegralChestWindow")
export default class IntegralChestWindow extends BaseWindow {
	@property(cc.Label) title: cc.Label = null;
	@property(cc.Label) tip1: cc.Label = null;
	@property(cc.Label) tip2: cc.Label = null;
	@property(cc.ProgressBar) pointProgress: cc.ProgressBar = null;
	@property(cc.Label) progressTip: cc.Label = null;
	@property(cc.Node) ChestContainer: cc.Node = null;
	@property(cc.Prefab) ChestPrefab: cc.Prefab = null;
	@property(cc.Button) taskBtn: cc.Button = null;
	@property(cc.Button) IntegralBtn: cc.Button = null;
	@property(cc.Sprite) IntegralReward: cc.Sprite = null;
	private compList: IntegralChestItem[] = [];
	onShown(args?: any[]) {
		this.refIntegralChestStorage();
		this.refIntegralPoint();
		this.refIntegralTaskRedTip();
		IntegralChestManager.s_instance.setNeedWeakGuide(false);
	}

	@message([EventName.refIntegralPoint])
	refIntegralPoint() {
		let info = IntegralChestManager.s_instance.getCurPointRewardInfo();
		if (info.hasNext) {
			this.tip1.string = `${Math.max(0, info.curFullPoint - info.curLvPoint)}`;
			let itemTbl = GameDataManager.s_instance.getConfigPool().getIntegralChestTblById(info.nextTbl.Reward[0]);
			this.tip2.string = itemTbl.Name;
			this.pointProgress.progress = info.curLvPoint / info.curFullPoint;
			this.progressTip.string = `${info.curLvPoint}/${info.curFullPoint}`;
			this.IntegralBtn.node.active = true;
			this.IntegralBtn.interactable = info.curLvPoint >= info.curFullPoint;
			Loader.loadRes(
				"resources/Textures/Dialog/Integral/" + itemTbl.Img,
				cc.SpriteFrame,
				(img: cc.SpriteFrame) => {
					this.IntegralReward.spriteFrame = img;
				}
			);
		} else {
			this.tip1.string = "0";
			this.tip2.string = "敬请期待";
			this.pointProgress.progress = 0;
			this.progressTip.string = "0";
			this.IntegralBtn.node.active = false;
		}
	}
	@message([EventName.refIntegralChest])
	refIntegralChestStorage() {
		let data = IntegralChestManager.s_instance.getIntegralChestStorage();
		this.compList.forEach((comp) => (comp.node.active = false));
		Object.keys(data)
			.map((id) => Number(id))
			.forEach((id, idx) => {
				if (!this.compList[idx]) {
					let nd = cc.instantiate(this.ChestPrefab);
					nd.parent = this.ChestContainer;
					this.compList[idx] = nd.getComponent(IntegralChestItem);
				}
				this.compList[idx].node.active = true;
				this.compList[idx].init(id, data[id]);
			});
	}
	onHide() { }
	@message([EventName.refIntegralTask])
	refIntegralTaskRedTip() {
		this.taskBtn.node.getChildByName("redTip").active =
			IntegralChestManager.s_instance.checkMissionRedtip();
	}

	@CLICKLOCK(0.5)
	onPointRewardClick() {
		IntegralChestManager.s_instance.getCurPointReward();
	}
	onRuleClick() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["Integral"]);
	}
	@CLICKLOCK(0.5)
	onTaskDetailBtn(e: cc.Event) {
		let oldPos = e.target.position;
		cc.tween(e.target)
			.by(0.05, { position: cc.v2(10, -10) })
			.delay(0.05)
			.to(0.05, { position: oldPos })
			.call(() => {
				WindowHelper.s_instance.openWnd("IntegralTaskDetailWindow");
			})
			.start();
	}
}
