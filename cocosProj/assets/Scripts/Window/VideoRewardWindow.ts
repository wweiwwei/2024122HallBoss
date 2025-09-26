import VideoRewardItem from "../../Scripts/Components/UI/VideoReward/VideoRewardItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import VideoRewardHelper from "../../Scripts/Helper/VideoRewardHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import NodeHelper from "../../Scripts/Utils/NodeHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/VideoReward")
export default class VideoRewardWindow extends BaseWindow {
	@property(cc.Node)
	Container: cc.Node = null;

	@property(cc.Prefab)
	itemPrefab: cc.Prefab = null;

	@property(cc.Node)
	videoBtn: cc.Node = null;

	@property(cc.Label)
	DailiyRemainLabel: cc.Label = null;

	@property(cc.Label)
	pointLabel: cc.Label = null;

	@property(cc.Label)
	pointRequireLabel: cc.Label = null;

	@property(cc.Node)
	progressMask: cc.Node = null;

	@property(cc.Node)
	packNode: cc.Node = null;

	@property(cc.Label)
	timeLabel: cc.Label = null;

	onShown(args?: any[]) {
		this.init();
	}

	onHide() {}

	init() {
		const videoTbls = VideoRewardHelper.s_instance.getVideoTbls();
		videoTbls.forEach((tbl) => {
			const node = cc.instantiate(this.itemPrefab);
			node.getComponent(VideoRewardItem).initVideoRewardItem(tbl.id);
			this.Container.addChild(node);
		});
		this.refresh();
		this.schedule(() => {
			this.refTime();
		}, 1);
	}

	refTime() {
		const setBtnMaterial = (material: cc.Material) => {
			const sp = this.videoBtn.getComponent(cc.RenderComponent);
			if (sp) {
				sp.setMaterial(0, material);
			}
			NodeHelper.TraverseAllChild(this.videoBtn, (node: cc.Node) => {
				const sp = node.getComponent(cc.RenderComponent);
				if (sp) {
					sp.setMaterial(0, material);
				}
			});
		};
		const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
		let m: cc.Material;
		if (
			this.getInterval() -
				(GameDataManager.s_instance.getPerformTime() - data.stamp) >
			0
		) {
			this.timeLabel.string = DateTool.formatMillisecondTohhmmss(
				this.getInterval() -
					(GameDataManager.s_instance.getPerformTime() - data.stamp)
			);
			this.timeLabel.node.active = true;
			m = GlobalResource.getGreyMaterial();
		} else {
			this.timeLabel.node.active = false;
			m = GlobalResource.getNormalMaterial();
		}
		if (data.video >= GameDef.RewardVideo.daily) {
			m = GlobalResource.getGreyMaterial();
			this.timeLabel.node.active = false;
		}
		setBtnMaterial(m);
	}

	@message(EventName.refVideoReward)
	refresh() {
		const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
		this.DailiyRemainLabel.string =
			data.video + "/" + GameDef.RewardVideo.daily;
		this.progressMask.width =
			(340 * data.point) /
			VideoRewardHelper.s_instance.getCurrentPointTbl().Point;
		this.pointLabel.string = data.point.toString();
		this.pointRequireLabel.string =
			"/" + VideoRewardHelper.s_instance.getCurrentPointTbl().Point.toString();
		this.packNode.active = !VideoRewardHelper.s_instance.isCompleteAllPack();
		this.refTime();
	}

	@CLICKLOCK(0.5)
	onVideoBtnClicked() {
		const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
		if (data.video >= GameDef.RewardVideo.daily) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.dailytaskfinish);
			return;
		}
		if (
			GameDataManager.s_instance.getPerformTime() - data.stamp <
			this.getInterval()
		) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.timetip);
			return;
		}
		SDKManager.s_instance.showRewardVedio(
			() => {
				VideoRewardHelper.s_instance.videoAdd();
			},
			null,
			"VideoReward"
		);
	}

	onPackClick() {
		if (VideoRewardHelper.s_instance.isCompleteAllPack()) {
			return;
		}
		const tbl = VideoRewardHelper.s_instance.getCurrentPointTbl();
		if (tbl.Employee > 0) {
			WindowHelper.s_instance.openWnd("RewardEmployee", null, [tbl.id]);
		} else {
			WindowHelper.s_instance.openWnd("RewardPackage", null, [tbl.id]);
		}
	}

	showClown() {
		EmployeeManager.s_instance.previewEmployee(14007);
	}
	getInterval() {
		return PlayerManager.s_instance.isClearAd() ? 1 : DateTool.OneMinute * 5;
	}
}
