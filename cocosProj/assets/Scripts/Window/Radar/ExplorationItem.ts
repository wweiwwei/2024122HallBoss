import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import GameDataManager from "../../DataManager/GameDataManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import { Item } from "../../Entity/Item";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import WindowHelper from "../../Helper/WindowHelper";
import GameScene from "../../Scenes/GameScene";
import ArrayTool from "../../Utils/ArrayTool";
import Loader from "../../Utils/Loader";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import { GameConfigTbl } from "../../tblDataManager/GameConfigTbl";
import { RadarResourceTbl } from "../../tblDataManager/RadarResourceTbl";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

export class ExplorationItemData {
    playerId: number
    itemInfo: any
    playerIcon: number
    PlayerName: string = ""
    reward: Item[] = []
}
@ccclass
export default class ExplorationItem extends UIListItem {
    @property(cc.Sprite) playerIconSp: cc.Sprite = null
    @property(cc.Label) PlayerNameLabel: cc.Label = null

    @property(cc.Node) rewardContent: cc.Node = null
    @property(cc.Prefab) rewardPrefab: cc.Prefab = null

    state: { data: ExplorationItemData }
    setState(state: this["state"]) {
        this.state = state
        this.initItem()
    }

    initItem() {
        // console.log("this.state.data =", this.state.data)
        this.PlayerNameLabel.string = this.state.data.PlayerName;
        const tbl2: EmployeeTbl = GTable.getEmployeeTblById(
            this.state.data.playerIcon
        );
        Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
            this.playerIconSp.spriteFrame = img;
        });

        GameDataManager.s_instance.getUserId()
        // let tbl: RadarResourceTbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(this.state.data.itemInfo.id)
        //   if(this.rewardContent
        // this.rewardContent.children.forEach((node) => { node.active = false })
        // let items = this.state.data.reward
        this.state.data.reward.forEach((item, index) => {
            let node: cc.Node = null
            if (!this.rewardContent.children[index]) {
                node = cc.instantiate(this.rewardPrefab)
                this.rewardContent.addChild(node);
            }
            else {
                node = this.rewardContent.children[index]
            }
            node.getComponent(KnapsackListItem).init(item.id, item.count, false);
            node.active = true
        })
    }

    /**前进 */
    onForward() {
        WindowHelper.s_instance.closeWnd(WindowName.ExplorationWindow)
        Dispatcher.dispatchEvent(EventName.ExplorationForward, [{ userId: this.state.data.playerId, name: this.state.data.PlayerName }])
    }
}
