import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { NewPlayerPackageTbl } from "../../../Scripts/tblDataManager/NewPlayerPackageTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import EventName from "../../Config/EventName";
import ChargeManager from "../../DataManager/Pack/ChargeManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { message } from "../../Framework/Decorator";
import { NewBagGiftTbl } from "../../tblDataManager/NewBagGiftTbl";
import NewPlayerPackageItem from "./NewPlayerPackageItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerPackageWindow extends BaseWindow {

    @property(cc.Node) mainContainer: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.ScrollView) scrollView: cc.ScrollView = null;

    private cb_close: Function = null

    private itemList: Array<NewPlayerPackageItem> = null

    onShown(args?: any[]) {
        this.itemList = new Array()
        this.scrollView.scrollToTop()
        this.refreshBtn()
    }

    @message(EventName.refNewPlayerPackage)
    refreshBtn() {
        // let hasBuyNewPlayerPackage = ChargeManager.s_instance.getData().hasBuyNewPlayerPackage

        // console.log("test- EventName.refNewPlayerPackage");
        // console.log("hasBuyNewPlayerPackage =", hasBuyNewPlayerPackage)
        const tbls: NewBagGiftTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewBagGiftTbl());
        // console.log("tbls =", tbls)
        let lv = PlayerManager.s_instance.getLevel()
        let index = 0
        tbls.forEach(tbl => {
            if (!this.itemList[index]) {
                const item = cc.instantiate(this.itemPrefab);
                let prwl: NewPlayerPackageItem = item.getComponent(NewPlayerPackageItem)
                this.itemList.push(prwl)
                item.parent = this.mainContainer;
            }
            if (lv < tbl.unlock) {
                this.itemList[index].node.active = false
            }
            else {
                // console.log("tbl.packageId =", tbl.packageId)
                let chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.packageId);
                let data = { tbl: tbl, chargeTbl: chargeTbl, call_back: this.onChargeBtnclick.bind(this) }
                this.itemList[index].init(data);
            }

            index++
        })
    }

    onChargeBtnclick(chargeId: number) {
        PlayerManager.s_instance.chargeDiamond(chargeId);
    }

    onHasBtnclick(chargeId: number) {
        PlayerManager.s_instance.chargeDiamond(chargeId);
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
            this.onCloseBtnClicked(null, 'NewPlayerPackageWindow')
        }
    }

}
