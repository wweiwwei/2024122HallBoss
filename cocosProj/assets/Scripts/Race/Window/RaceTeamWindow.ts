import EventName from "../../Config/EventName";
import NetworkManager, { BaseNetworkRes, FriendData } from "../../DataManager/NetworkManager";
import { message, CLICKLOCK } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import WindowHelper from "../../Helper/WindowHelper";
import RaceFriendListItem from "../Components/RaceFriendListItem";

const { ccclass, property, menu } = cc._decorator;

type teamInfo = { team: FriendData[], leaderId: number } & BaseNetworkRes

@ccclass
@menu("Window/RaceTeamWindow")
export default class RaceTeamWindow extends BaseWindow {
    @property(cc.Label) title: cc.Label = null;
    @property(cc.RichText) count: cc.RichText = null;
    @property(cc.Node) playerContent: cc.Node = null;
    @property(cc.Prefab) playerListItemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Button) exist: cc.Button = null;
    @property(cc.Button) invite: cc.Button = null;

    private TeamInfo: teamInfo = null;
    private itemList: RaceFriendListItem[] = [];
    onShown(args?: [data: teamInfo]) {
        this.refresh()
    }
    @message([EventName.refreshFriendList])
    refresh() {
        NetworkManager.request("race/team/teamInfo", {})
            .then((msg) => {
                this.TeamInfo = msg
                this.refInfo()
            })
    }
    refInfo() {
        this.count.string = `<outline color=#000000 width=2>${MultilingualAllCode.RaceTeamWindow.text1}<color=#e8554a>${this.TeamInfo.team.length}</color></outline>/8`
        this.itemList.forEach(item => item.node.active = false)
        this.TeamInfo.team.forEach((data, index) => {
            if (!this.itemList[index]) {
                let node = cc.instantiate(this.playerListItemPrefab)
                node.parent = this.playerContent
                this.itemList[index] = node.getComponent(RaceFriendListItem)
            }
            this.itemList[index].node.active = true
            this.itemList[index].setData(data, this.TeamInfo.leaderId)
        })
        this.exist.interactable = this.TeamInfo.team.length !== 0
    }
    onHide() {

    }

    @CLICKLOCK(1)
    onExistBtnClick() {
        WindowHelper.s_instance.openWnd("CommonConfirm", null, [`是否退出队伍?`, () => {
            NetworkManager.request('race/team/quitTeam', {})
                .then((msg) => {
                    this.onCloseBtnClicked(null, 'RaceTeamWindow')
                })
        }, null]);
    }
    onInviteBtnClick() {
        WindowHelper.s_instance.openWnd("RaceFriendsWindow", null, []);
    }
}