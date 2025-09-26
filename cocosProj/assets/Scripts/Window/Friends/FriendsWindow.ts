import EventName from "../../../Scripts/Config/EventName";
import NetworkManager, { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import Global from "../../../Scripts/Utils/Global";
import SDKManager, { PLATFORM } from "../../DataManager/SDKManager";
import FriendListItem, { FriendListItemType } from "./FriendListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FriendsWindow extends BaseWindow {
	@property(cc.Prefab) itemPrefab: cc.Prefab = null;
	@property(cc.Label) friendCountLabel: cc.Label = null;
	@property(cc.Node) addFriendNode: cc.Node = null;
	@property(cc.Node) friendApplicationNode: cc.Node = null;
	@property(cc.Node) itemContainer: cc.Node = null;
	@property(cc.EditBox) searchBox: cc.EditBox = null;
	@property(cc.Node) applicationRedDot: cc.Node = null;

	private friendDataCache: FriendData[] = null;
	private currentPage = 0;
	private applicationCache: FriendData[] = null;
	private func: Function
	private canClick = true;
	onShown(args?: any[]) {
		this.setCurrentPage(0);
		this.checkApplicationRedDot();
		if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
			this.canClick = false;
			this.func = (obj: { value: string }) => {
				this.searchBox.string = obj.value
				this.canClick = true
			}
			//@ts-ignore
			tt.onKeyboardComplete(this.func)
		}
	}

	onHide() { }

	@message(EventName.refreshFriendList)
	refreshFriendList() {
		NetworkManager.request("friends/friendList", {}).then((data) => {
			this.friendDataCache = data.friends;
			this.showFriendList();
		});
	}

	onToggle(e: cc.Event, data: string) {
		if (Number(data) != this.currentPage) {
			this.setCurrentPage(Number(data));
		}
	}

	setCurrentPage(page: number) {
		this.currentPage = page;
		this.addFriendNode.active = page == 1;
		this.friendApplicationNode.active = page == 2;
		if (page == 0) {
			this.showFriendList();
		} else if (page == 1) {
			this.showRecommend();
		} else if (page == 2) {
			this.showApplication();
		}
	}

	showFriendList() {
		if (this.currentPage != 0) return;
		if (!this.friendDataCache) {
			this.refreshFriendList();
		} else {
			this.itemContainer.removeAllChildren();
			this.friendCountLabel.string = `${MultilingualAllCode.FriendsWindow.text1}：${this.friendDataCache.length}/50`;
			this.friendDataCache.forEach((friend) => {
				const item = cc.instantiate(this.itemPrefab);
				item
					.getComponent(FriendListItem)
					.setData(friend, FriendListItemType.FriendList);
				this.itemContainer.addChild(item);
			});
		}
	}

	showRecommend() {
		if (Global.s_instance.friendRecommendCache) {
			this.itemContainer.removeAllChildren();
			Global.s_instance.friendRecommendCache.forEach((data) => {
				const item = cc.instantiate(this.itemPrefab);
				item
					.getComponent(FriendListItem)
					.setData(data, FriendListItemType.SendApplication, this.friendDataCache);
				this.itemContainer.addChild(item);
			});
		} else {
			this.refreshRecommend();
		}
	}

	@CLICKLOCK(5)
	refreshRecommend() {
		if (this.currentPage != 1) return;
		NetworkManager.request("friends/friendRecommend", {}).then((res) => {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.refcommentsucc);
			Global.s_instance.friendRecommendCache = res.recommend;
			this.showRecommend();
		});
	}

	// showBlackList() {
	//     if (this.currentPage != 2) return;
	//     this.itemContainer.removeAllChildren();
	//     if (this.blackListCache) {
	//         this.blackListCache.forEach(d => {
	//             const item = cc.instantiate(this.itemPrefab);
	//             item.getComponent(FriendListItem).setData(d, FriendListItemType.BlackList);
	//             this.itemContainer.addChild(item);
	//         })
	//     } else {
	//         this.refreshBlackList();
	//     }

	// }

	// @message(EventName.refreshFriendBlackList)
	// refreshBlackList() {
	//     NetworkManager.request("friends/getBlackList", {}).then((res) => {
	//         this.blackListCache = res.friends;
	//         this.showBlackList();
	//     })
	// }

	showApplication() {
		if (this.currentPage != 2) return;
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

	releaseOnDestroy(): void {
		if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
			//@ts-ignore
			tt.offKeyboardComplete(this.func)
		}
	}

	@CLICKLOCK(5)
	handleSearchFriend() {
		if (!this.canClick) return
		if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
			this.canClick = false
		}
		if (this.currentPage != 1) return;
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
						.setData(d, FriendListItemType.SendApplication, this.friendDataCache);
					this.itemContainer.addChild(item);
				});
			}
		});
	}

	// 为了防止玩家快速点击全部拒绝然后点击全部接受，这里把两个方法合并并且加了一个较长的时间间隔
	@CLICKLOCK(5)
	handleAllApplication(e: cc.Event, data: string) {
		if (this.currentPage != 2) return;
		if (data == "0") {
			NetworkManager.request("friends/acceptAllFriendApplication", {}).then(
				(data) => {
					this.refreshFriendList();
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
