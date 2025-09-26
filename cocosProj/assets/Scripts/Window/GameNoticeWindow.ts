import GameNoticeItem from "../../Scripts/Components/UI/GameNoticeItem";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class GameNoticeWindow extends BaseWindow {
	@property(cc.Node)
	scrollNode: cc.Node = null;

	@property(cc.Node)
	contentNode: cc.Node = null;

	@property(cc.Prefab)
	GameNoticeItemPrefab: cc.Prefab = null;

	private noticeDesc: {
		id: number;
		title: string;
		content: string;
		begin_time: string;
		priority: number;
	}[] = [];

	onShown(args?: any[]) {
		NetworkManager.post(
			"getAnnouncement",
			{},
			(e) => {
				console.log("获取到了公告");
				console.log(e.data);
				if (e.data.errCode == 0) {
					this.noticeDesc = e.data.data;
				}
				// if (SDKManager.s_instance.patPackagName == "com.xmmf.dongwulianmengdatansuo.nearme.gamecenter") {
				//     this.noticeDesc.push({
				//         id: Date.now(),
				//         title: "oppo渠道停服公告",
				//         content: "oppo渠道停服公告",
				//         begin_time: "2020-01-01 00:00:00",
				//         priority: 9999,
				//     })
				// }
				this.noticeDesc.sort((a, b) => {
					if (b.priority > a.priority) {
						return 1;
					} else if (b.priority < a.priority) {
						return -1;
					} else {
						if (b.begin_time > a.begin_time) return 1;
						if (b.begin_time == a.begin_time) return 0;
						return -1;
					}
				});
				this.updateNotice();
			},
			() => {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.noticeerr);
			}
		);
	}

	onHide() {}

	updateNotice() {
		for (let i = 0; i < this.noticeDesc.length; i++) {
			const item = cc.instantiate(this.GameNoticeItemPrefab);
			item.getComponent(GameNoticeItem).init(this.noticeDesc[i]);
			this.contentNode.addChild(item);
		}
	}

	onClose() {
		WindowHelper.s_instance.closeWnd(WindowName.GameNoticeWindow);
	}
}
