import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { NewPlayerPackageTbl } from "../../../Scripts/tblDataManager/NewPlayerPackageTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import { NewPackageTbl } from "../../tblDataManager/NewPackageTbl";
import NewPackageItem from "./NewPackageItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPackageWindow extends BaseWindow {

    @property(cc.Node)
    mainContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    onShown(args?: any[]) {
        const tbls: NewPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPackageTbl());
        tbls.forEach(tbl => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(NewPackageItem).init(tbl);
            this.mainContainer.addChild(item);
        })
    }

    onHide() {

    }

}
