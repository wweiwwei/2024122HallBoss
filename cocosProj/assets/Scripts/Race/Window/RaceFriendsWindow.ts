import EventName from "../../Config/EventName";
import NetworkManager, { FriendData } from "../../DataManager/NetworkManager";
import { message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import RaceFriendListItem from "../Components/RaceFriendListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RaceFriendsWindow extends BaseWindow {

    @property(cc.Node) mainContainer: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    private data: FriendData[] = null;

    private itemList: RaceFriendListItem[] = [];
    onShown(args?: any[]) {
        this.refresh();
    }

    onHide() {

    }
    @message([EventName.refRaceTeamFriendList])
    refresh() {
        NetworkManager.request("race/team/friendList", {}).then((msg) => {
            this.data = msg.friends;
            this.itemList.forEach(item => item.node.active = false)
            msg.friends.forEach((friend, idx) => {
                if (!this.itemList[idx]) {
                    const item = cc.instantiate(this.itemPrefab);
                    item.parent = this.mainContainer
                    this.itemList[idx] = item.getComponent(RaceFriendListItem)
                }
                this.itemList[idx].node.active = true
                this.itemList[idx].setDateInInvite(friend, friend.state);
            })
        })
    }
}
