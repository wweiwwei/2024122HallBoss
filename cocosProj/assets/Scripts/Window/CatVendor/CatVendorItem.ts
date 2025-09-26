import GameDataManager from "../../DataManager/GameDataManager";
import { CatVendorAwardTbl } from "../../tblDataManager/CatVendorAwardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import CatVendorGood from "./CatVendorGood";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CatVendorItem extends cc.Component {
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) itemGood: cc.Prefab = null;

    init(index: number) {
        let catvendorAwardTbls: CatVendorAwardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCatVendorAwardTbl());
        let startPos = index * 3;
        let endPos = startPos + 3;
        for (let i = startPos; i < endPos; i++) {
            let _itemGood = cc.instantiate(this.itemGood);
            _itemGood.parent = this.content;
            _itemGood.getComponent(CatVendorGood).init(catvendorAwardTbls[i]);
        }
    }

}
