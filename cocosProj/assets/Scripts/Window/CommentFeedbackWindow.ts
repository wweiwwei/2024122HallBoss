import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import { Debounce } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class CommentFeedbackWindow extends BaseWindow {
	@property(cc.Label) tip: cc.Label = null;
	@property(cc.Sprite) fbIcon: cc.Sprite = null;
	@property(cc.Node) starsContent: cc.Node = null;
	@property([cc.Node]) stars: cc.Node[] = [];
	@property([cc.String]) tips: String[] = [];
	@property([cc.Integer]) posY: number[] = [];
	private commentState: 'unComment' | 'satisfied' | 'Unsatisfied' = 'unComment';
	onShown(args?: []) {
		this.fbIcon.node.active = false
		this.tip.string = this.tips[0].toString()
		this.stars.forEach((nd) => {
			nd.active = false;
		})
	}
	onHide() { }
	onStarHandler(e: cc.Event, data: string) {
		let star = Number(data)
		// if (this.commentState === 'unComment') {
		this.stars.forEach((nd, idx) => {
			nd.active = idx < star
		})
		if (star >= 4) {
			this.onGpCommentClick()
			// this.commentState = 'satisfied'
			this.fbIcon.node.active = false
			this.tip.string = this.tips[1].toString()
			this.starsContent.y = this.posY[0]
			this.tip.node.y = this.posY[2]
		} else {
			// this.commentState = 'Unsatisfied'
			this.fbIcon.node.active = true
			this.tip.string = this.tips[2].toString()
			this.starsContent.y = this.posY[1]
			this.tip.node.y = this.posY[3]
		}
		GameSimpleDataCacheManager.s_instance.setStorageValue("googleComment", star)
		// }
	}
	@Debounce(500)
	onFBCommentClick() {
		LoongcherrSDK.openUrl("https://www.facebook.com/Animal-Inc-103382832628438")
	}
	@Debounce(500)
	onGpCommentClick() {
		LoongcherrSDK.openUrl("https://play.google.com/store/apps/details?id=com.loongcheer.handsomegames.animalinc")
	}
}
