import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import MissionManager from "../../../Scripts/DataManager/MissionManager";
import NetworkManager, { FriendData } from "../../../Scripts/DataManager/NetworkManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../../Scripts/Framework/Events/Dispatcher";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import Global from "../../../Scripts/Utils/Global";
import Loader from "../../../Scripts/Utils/Loader";


const { ccclass, property } = cc._decorator;

export enum FriendListItemType {
    FriendList = 0,
    SendApplication = 1,
    FriendApplication = 2,
    BlackList = 3,
}

@ccclass
export default class FriendListItem extends BaseComp {

    @property(cc.Label) playerNameLabel: cc.Label = null;
    @property(cc.Sprite) playerIconSprite: cc.Sprite = null;
    @property(cc.Sprite) headFrameSprite: cc.Sprite = null;
    @property(cc.Label) playerLevelLabel: cc.Label = null;
    @property(cc.Label) playerBattlePointLabel: cc.Label = null;
    @property(cc.Node) onlineNode: cc.Node = null;
    @property(cc.Label) offlineLabel: cc.Label = null;
    @property([cc.Node]) stateNodes: cc.Node[] = [];
    @property(cc.Node) sendApplicationBtn: cc.Node = null;
    @property(cc.Node) hasSendApplicationNode: cc.Node = null;

    private data: FriendData;
    private type: FriendListItemType;
    private friendList: FriendData[]

    setData(data: FriendData, type: FriendListItemType, list: FriendData[] = []) {
        this.friendList = list
        this.type = type;
        this.data = data;
        this.stateNodes.forEach((node, i) => {
            node.active = i == type;
        })
        this.playerNameLabel.string = data.playerName;
        const lvTbl = MissionManager.s_instance.getMissionLvTbl(data.level);
        this.playerLevelLabel.string = `${MultilingualAllCode.FriendListItem.text1}${lvTbl.LevelName}`;
        this.playerBattlePointLabel.string = data.battlePoint.toString();
        const employeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.playerIcon)
        Loader.loadEmployeeIconImg(employeeTbl.Img, (img) => {
            if (this.playerIconSprite) this.playerIconSprite.spriteFrame = img;
        });
        if (type == FriendListItemType.FriendList) {
            const now = GameDataManager.s_instance.getDateNow();
            this.onlineNode.active = now - data.lastOnLineTime < DateTool.OneMinute * 15;
            this.offlineLabel.node.active = !this.onlineNode.active;
            if (this.offlineLabel.node.active) {
                const todayZero = now - DateTool.getDayTime(now);
                if (data.lastOnLineTime > todayZero) {
                    this.offlineLabel.string = `${MultilingualAllCode.FriendListItem.text2}`;
                } else {
                    const offLineDay = Math.ceil((todayZero - data.lastOnLineTime) / DateTool.OneDay)
                    this.offlineLabel.string = LanguageTool.paramAppend(MultilingualAllCode.FriendListItem.text3, [offLineDay.toString()]);
                }
            }
        } else if (type == FriendListItemType.SendApplication) {
            const isFriend = this.friendList.some(d => d.playerId === data.playerId)
            this.hasSendApplicationNode.active = isFriend || Global.s_instance.friendApplicationHasSend.includes(this.data.playerId);
            this.sendApplicationBtn.active = !isFriend && !this.hasSendApplicationNode.active;
            if (isFriend) this.hasSendApplicationNode.getComponent(cc.Label).string = "gkey_5820"
        }
        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(data.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrameSprite.spriteFrame = img;
            })
        }
    }

    @CLICKLOCK(1)
    handleDetail() {
        if (this.type !== FriendListItemType.FriendList) return;
        WindowHelper.s_instance.openWnd("FriendDetailWindow", null, [{ data: this.data }, { handlers: ['challenge', 'delete'] }]);
    }

    @CLICKLOCK(0.5)
    handleSendApplication() {
        if (this.type !== FriendListItemType.SendApplication) return;
        NetworkManager.request("friends/sendFriendApplication", { friendId: this.data.playerId }).then((res) => {
            Global.s_instance.friendApplicationHasSend.push(this.data.playerId);
            this.hasSendApplicationNode.active = Global.s_instance.friendApplicationHasSend.includes(this.data.playerId);
            this.sendApplicationBtn.active = !this.hasSendApplicationNode.active;
        });
    }

    @CLICKLOCK(0.5)
    handleAcceptApplication() {
        if (this.type !== FriendListItemType.FriendApplication) return;
        NetworkManager.request("friends/acceptFriendApplication", { friendId: this.data.playerId }).then((res) => {
            Dispatcher.dispatchEvent(EventName.refreshFriendList);
            Dispatcher.dispatchEvent(EventName.refreshFriendApplicationList);
        });
    }

    @CLICKLOCK(0.5)
    handleRefuseApplication() {
        if (this.type !== FriendListItemType.FriendApplication) return;
        NetworkManager.request("friends/rejectFriendApplication", { friendId: this.data.playerId }).then((res) => {
            Dispatcher.dispatchEvent(EventName.refreshFriendApplicationList);
        });
    }

    // @CLICKLOCK(0.5)
    // handleRemoveBlackList() {
    //     if (this.type !== FriendListItemType.BlackList) return;
    //     NetworkManager.request("friends/deleteBlackList", { friendId: this.data.playerId }).then((res) => {
    //         Dispatcher.dispatchEvent(EventName.refreshFriendBlackList);
    //     });
    // }

}
