import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { ManorMakeFormulaTbl } from "../../../Scripts/tblDataManager/ManorMakeFormulaTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import ManorManualItem from "../ManorManualItem";


const { ccclass, property } = cc._decorator;

@ccclass
export default class ManualWindow extends BaseWindow {
    @property(cc.Prefab) ManualItem: cc.Prefab = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) countLabel: cc.Label = null;

    onShown(args?: any[]) {
        const manual: ManorMakeFormulaTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllManorMakeFormulaTbl());
        const group = ArrayTool.groupBy(manual, t => t.formulaCode)
        let allCount = 0;
        const hasUnlock = ManorManager.s_instance.get("isUnlockDecoration")
        group.forEach((arr, code) => {
            const typeUnlock = hasUnlock.filter(id => arr.some(t => t.id === id))
            if (typeUnlock.length > 0) {
                allCount++
                const tblList = typeUnlock.map(id => GTable.getManorMakeFormulaTblById(id))
                const tbl = tblList.sort((a, b) => b.Quality - a.Quality)[0]
                let item = cc.instantiate(this.ManualItem);
                item.parent = this.content;
                item.getComponent(ManorManualItem).init(tbl);
                item.zIndex = -tbl.Quality
            } else {
                const tbl = arr[0]
                let item = cc.instantiate(this.ManualItem);
                item.parent = this.content;
                item.getComponent(ManorManualItem).init(tbl);
            }
        })
        this.countLabel.string = `gkey_5745${allCount}/${group.size}`;
    }

    onHide() {

    }
}
