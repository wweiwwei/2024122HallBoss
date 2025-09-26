import EventName from "../../../Scripts/Config/EventName";
import NetworkManager, { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import { CLICKLOCK, message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Global from "../../../Scripts/Utils/Global";
import FriendListItem, { FriendListItemType } from "./FriendListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FriendsManagerWindow extends BaseWindow {
	@property(cc.Node) addFriendNode: cc.Node = null;
	@property(cc.Node) friendApplicationNode: cc.Node = null;
	@property(cc.Node) itemContainer: cc.Node = null;
	@property(cc.Prefab) itemPrefab: cc.Prefab = null;
	@property(cc.EditBox) searchBox: cc.EditBox = null;
	@property(cc.Label) friendCountLabel: cc.Label = null;
	@property(cc.Node) applicationRedDot: cc.Node = null;

	private currentPage = 0;
	private applicationCache: FriendData[] = null;
	private blackListCache: FriendData[] = null;

	onShown(args?: any[]) {
		this.friendApplicationNode.active = false;
		this.friendCountLabel.string = `好友${args[0]}/50`;
		this.setCurrentPage(0);
		this.checkApplicationRedDot();
	}

	onHide() {
		WindowHelper.s_instance.openWnd("FriendsWindow");
	}

	onToggle(e: cc.Event, data: string) {
		if (Number(data) != this.currentPage) {
			this.setCurrentPage(Number(data));
		}
	}

	setCurrentPage(page: number) {
		this.currentPage = page;
		this.addFriendNode.active = page == 0;
		this.friendApplicationNode.active = page == 1;
		if (page == 0) {
			this.showRecommend();
		} else if (page == 1) {
			this.showApplication();
		} else if (page == 2) {
			this.showBlackList();
		}
	}

	showRecommend() {
		if (Global.s_instance.friendRecommendCache) {
			this.itemContainer.removeAllChildren();
			Global.s_instance.friendRecommendCache.forEach((data) => {
				const item = cc.instantiate(this.itemPrefab);
				item
					.getComponent(FriendListItem)
					.setData(data, FriendListItemType.SendApplication);
				this.itemContainer.addChild(item);
			});
		} else {
			this.refreshRecommend();
		}
	}

	@CLICKLOCK(5)
	refreshRecommend() {
		if (this.currentPage != 0) return;
		NetworkManager.request("friends/friendRecommend", {}).then((res) => {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.refcommentsucc);
			Global.s_instance.friendRecommendCache = res.recommend;
			this.showRecommend();
		});
	}

	showBlackList() {
		if (this.currentPage != 2) return;
		this.itemContainer.removeAllChildren();
		if (this.blackListCache) {
			this.blackListCache.forEach((d) => {
				const item = cc.instantiate(this.itemPrefab);
				item
					.getComponent(FriendListItem)
					.setData(d, FriendListItemType.BlackList);
				this.itemContainer.addChild(item);
			});
		} else {
			this.refreshBlackList();
		}
	}

	@message(EventName.refreshFriendBlackList)
	refreshBlackList() {
		NetworkManager.request("friends/getBlackList", {}).then((res) => {
			this.blackListCache = res.friends;
			this.showBlackList();
		});
	}

	showApplication() {
		if (this.currentPage != 1) return;
		this.itemContainer.removeAllChildren();
		if (this.applicationCache) {
			this.applicationCache.forEach((d) => {
				const item = cc.instantiate(this.itemPrefab);
				item
					.getComponent(FriendListItem)
					.setData(d, FriendListItemType.FriendApplication);
				this.itemContainer.addChild(item);
			});
		} else {
			this.refreshApplication();
		}
	}

	checkApplicationRedDot() {
		if (this.applicationCache) {
			this.applicationRedDot.active = this.applicationCache.length > 0;
		} else {
			this.refreshApplication();
		}
	}

	@message(EventName.refreshFriendApplicationList)
	refreshApplication() {
		NetworkManager.request("friends/friendApplicationList", {}).then((res) => {
			this.applicationCache = res.application;
			this.showApplication();
			this.checkApplicationRedDot();
		});
	}

	@CLICKLOCK(5)
	handleSearchFriend() {
		if (this.currentPage != 0) return;
		const query = this.searchBox.string;
		if (query == "") return;
		this.itemContainer.removeAllChildren();
		NetworkManager.request("friends/searchPlayer", { query }).then((res) => {
			if (res.friends.length === 0) {
				ToastHelper.showTip(
					MultilingualAllCode.Global.toasttip.noplayerrelation
				);
			} else {
				res.friends.forEach((d) => {
					const item = cc.instantiate(this.itemPrefab);
					item
						.getComponent(FriendListItem)
						.setData(d, FriendListItemType.SendApplication);
					this.itemContainer.addChild(item);
				});
			}
		});
	}

	// 为了防止玩家快速点击全部拒绝然后点击全部接受，这里把两个方法合并并且加了一个较长的时间间隔
	@CLICKLOCK(5)
	handleAllApplication(e: cc.Event, data: string) {
		if (this.currentPage != 1) return;
		if (data == "0") {
			NetworkManager.request("friends/acceptAllFriendApplication", {}).then(
				(data) => {
					this.refreshApplication();
				}
			);
		} else if (data == "1") {
			NetworkManager.request("friends/rejectAllFriendApplication", {}).then(
				(data) => {
					this.refreshApplication();
				}
			);
		}
	}
}
