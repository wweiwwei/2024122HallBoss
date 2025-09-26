
import FieldGuideItem from "../Components/UI/FieldGuideItem";
import GameDataManager from "../DataManager/GameDataManager";
import PropertyManager from "../DataManager/PropertyManager";
import BaseWindow from "../Framework/UI/BaseWindow";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import ArrayTool from "../Utils/ArrayTool";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/FieldGuideWindow")
export default class FieldGuideWindow extends BaseWindow {
    @property(cc.Prefab) fieldGuideItem: cc.Prefab = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) countLabel: cc.Label = null;

    onShown(args?: any[]) {
        const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
        EmployeeTbls.sort((a, b) => b.Quality - a.Quality);
        for (let i = 0; i < EmployeeTbls.length; i++) {
            let item = cc.instantiate(this.fieldGuideItem);
            item.parent = this.content;
            item.getComponent(FieldGuideItem).setData(EmployeeTbls[i]);
        }
        this.countLabel.string = `gkey_5807 ${PropertyManager.s_instance.get("fieldGuideEmployee").length}/${EmployeeTbls.length}`;
    }

    onHide() {

    }


}
