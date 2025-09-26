import GodLevelItem from "../../Scripts/Components/UI/God/GodLevelItem";
import GodListItem from "../../Scripts/Components/UI/God/GodListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { StatueItemTbl } from "../../Scripts/tblDataManager/StatueItemTbl";
import { StatueUpLevelTbl } from "../../Scripts/tblDataManager/StatueUpLevelTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/BatchUpGodWindow")
export default class BatchUpGodWindow extends BaseWindow {
    @property(cc.Label) tipsLabel: cc.Label = null;
    @property(cc.Label) propertyLabel: cc.Label = null;
    @property(cc.Node) GodNode: cc.Node = null;
    @property(cc.Prefab) godItem: cc.Prefab = null;
    @property(cc.Node) parentNode: cc.Node = null;
    @property(cc.Node) chooseNode: cc.Node = null;
    private id: number = null;
    private statueUpLevelAllTbl: StatueUpLevelTbl[] = [];
    private statueItem: StatueItemTbl = null;
    private isExchange: boolean = false;

    onShown(args?: any[]) {
        this.id = args[0]; // 神像ID
        this.isExchange = args[1]; // 神像ID
        this.showUi();
    }

    onHide() {

    }

    @message(EventName.BatchUpGodWindowUi)
    showUi() {
        this.statueItem = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(this.id);
        this.statueUpLevelAllTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueUpLevelTbl());
        this.tipsLabel.string = this.statueItem.Products;
        this.propertyLabel.string = this.statueItem.BuffDescription;

        this.GodNode.getComponent(GodListItem).init(this.id, 1);

        let maxDisplay = this.getMaxDisplayLv()
        if (this.isExchange) {
            this.chooseNode.active = true;
            if (this.parentNode.childrenCount == 0) {
                // let _levelItem = cc.instantiate(this.godItem);
                // _levelItem.parent = this.parentNode;
                // _levelItem.getComponent(GodLevelItem).init(this.id, 1, true, true);

                this.statueUpLevelAllTbl.forEach(m => {
                    let _levelItem = cc.instantiate(this.godItem);
                    _levelItem.parent = this.parentNode;
                    _levelItem.getComponent(GodLevelItem).init(this.id, m.level);
                    _levelItem.active = m.level <= maxDisplay;
                })
            } else {
                // this.parentNode.children[0].getComponent(GodLevelItem).init(this.id, 1, true, true);
                this.statueUpLevelAllTbl.forEach((m, i) => {
                    this.parentNode.children[i].getComponent(GodLevelItem).init(this.id, m.level);
                    this.parentNode.children[i].active = m.level <= maxDisplay;
                })
            }
        } else {
            this.chooseNode.active = false;
        }
    }
    //展示所拥有的幸运物的下一级，最少展示6级
    getMaxDisplayLv(): number {
        let curMaxLv = 5;
        this.statueUpLevelAllTbl.forEach(m => {
            let count = GodManager.s_instance.getStatueDataAllCount(this.id, m.level);
            if (count > 0 && m.level > curMaxLv) {
                curMaxLv = m.level
            }
        })
        let record = GodManager.s_instance.getStatueMaxLvShow(this.id)
        if (curMaxLv + 1 > record) {
            GodManager.s_instance.getStatueMaxLvShow(curMaxLv + 1)
        }
        return Math.max(record, curMaxLv + 1)
    }
}






