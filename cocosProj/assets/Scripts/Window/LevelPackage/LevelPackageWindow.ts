import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import ChargeManager from "../../../Scripts/DataManager/Pack/ChargeManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { LevelPackageTbl } from "../../../Scripts/tblDataManager/LevelPackageTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import LevelPackageItem from "./LevelPackageItem";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class LevelPackageWindow extends BaseWindow {

    @property(cc.Node)
    mainContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;
    private cb_close: Function = null;
    onShown(args?: any[]) {
        const packTbls: LevelPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllLevelPackageTbl());
        const data = ChargeManager.s_instance.getLevelPackageData();
        const now = GameDataManager.s_instance.getDateNow();
        Object.keys(data).forEach(key => {
            const packId = Number(key);
            if (!data[packId].hasBuy && data[packId].endTime > now) {
                const packTbl = packTbls.find(tbl => tbl.packageId === packId);
                const node = cc.instantiate(this.itemPrefab);
                node.getComponent(LevelPackageItem).init(packTbl);
                this.mainContainer.addChild(node);
            }
        })
    }

    onHide() {

    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'LevelPackageWindow')
        }
    }
}