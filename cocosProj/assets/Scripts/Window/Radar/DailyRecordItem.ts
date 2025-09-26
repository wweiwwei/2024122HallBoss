import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import { FriendData } from "../../DataManager/NetworkManager";
import { Item } from "../../Entity/Item";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import WindowHelper from "../../Helper/WindowHelper";
import GameScene from "../../Scenes/GameScene";
import DateTool from "../../Utils/DateTool";
import Loader from "../../Utils/Loader";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import { RadarResourceTbl } from "../../tblDataManager/RadarResourceTbl";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

export class DailyRecordItemData {
    info: any
}
@ccclass
export default class DailyRecordItem extends UIListItem {
    @property(cc.Sprite) playerIconSp: cc.Sprite = null
    @property(cc.Label) PlayerNameLabel: cc.Label = null
    @property(cc.Label) tips: cc.Label = null
    @property(cc.Label) timeTips: cc.Label = null
    @property(cc.Node) forwardNode: cc.Node = null

    state: { data: DailyRecordItemData }
    setState(state: this["state"]) {
        this.state = state
        this.initItem()
    }

    initItem() {
        this.PlayerNameLabel.string = this.state.data.info.playerName

        const tbl2: EmployeeTbl = GTable.getEmployeeTblById(
            this.state.data.info.playerIcon
        );
        Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
            this.playerIconSp.spriteFrame = img;
        });

        let tbl: RadarResourceTbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(this.state.data.info.resourceTblId)

        if (Number(GameDataManager.s_instance.getUserId()) == this.state.data.info.playerId) {
            this.tips.string = "成功采集了" + tbl.level + "级 " + tbl.name
            this.forwardNode.active = false
        }
        else {
            this.forwardNode.active = true
            this.tips.string = "趁你不在，从你的领地抢走了" + tbl.level + "级 " + tbl.name
        }

        let time: string = ""
        if (GameDataManager.s_instance.getPerformTime() - this.state.data.info.stamp < 24 * DateTool.OneHour)
            time = DateTool.formatToHHMM((GameDataManager.s_instance.getPerformTime() - this.state.data.info.stamp)) + "前"
        else {
            let func = (millisecond) => {
                const day = Math.floor(millisecond / DateTool.OneDay);
                // const hour = Math.floor(millisecond / DateTool.OneHour % 24);
                const dayStr = day > 0 ? LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.DateTool.text1, [day.toString()])) : "";
                return dayStr
            }
            time = func(GameDataManager.s_instance.getPerformTime() - this.state.data.info.stamp) + "前"
        }
        this.timeTips.string = time
    }

    /**前进 */
    onForward() {
        WindowHelper.s_instance.closeWnd(WindowName.DailyRecordWindow)
        // Dispatcher.dispatchEvent(EventName.ExplorationForward, [{
        //     userId: 4794696, name: this.state.data.info.PlayerName
        // }])
        Dispatcher.dispatchEvent(EventName.ExplorationForward, [{ userId: this.state.data.info.playerId, name: this.state.data.info.playerName }])
    }
}
