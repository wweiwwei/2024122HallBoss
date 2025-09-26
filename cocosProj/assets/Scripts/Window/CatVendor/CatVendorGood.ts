import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import CatVendorMandager from "../../DataManager/CatVendorMandager";
import PlayerManager from "../../DataManager/PlayerManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import { CatVendorAwardTbl } from "../../tblDataManager/CatVendorAwardTbl";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CatVendorGood extends BaseComp {
    @property(cc.Label) repertoryLabel: cc.Label = null;
    @property(cc.Node) knapsackListItemNode: cc.Node = null;

    private tbl: CatVendorAwardTbl = null;
    init(tbl: CatVendorAwardTbl) {
        this.tbl = tbl;
        let id = tbl.award[0];
        let count = tbl.award[1];
        console.log(`${this.getPosIndex()}:`, tbl);
        if (id == 0) {
            count *= PlayerManager.s_instance.getLevel();
        }
        this.knapsackListItemNode.getComponent(KnapsackListItem).init(id, count, false, false, false);
        this.updateRepertory();
    }

    getPosIndex() {
        return this.tbl.posIndex;
    }

    @message([EventName.CatVendorGoodStorage])
    updateRepertory() {
        console.log("hahha ");
        this.repertoryLabel.string = `${this.tbl.count - CatVendorMandager.s_instance.getAwardCount(this.tbl.id)}`;
    }

}
