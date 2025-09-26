import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import ChargeManager from "../../../Scripts/DataManager/Pack/ChargeManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { NewPlayerRisePackageTbl } from "../../../Scripts/tblDataManager/NewPlayerRisePackageTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import DateTool from "../../../Scripts/Utils/DateTool";
import NewPlayerRisePackageItem from "./NewPlayerRisePackageItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerRisePackageWindow extends BaseWindow {

    @property(cc.Node)
    mainContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Label)
    remainTimeLabel: cc.Label = null;

    @property(cc.Node)
    btnNode: cc.Node = null

    @property(cc.Node)
    hasBuyNode: cc.Node = null;

    @property(cc.Label)
    buyCount: cc.Label = null;

    @property(cc.Label)
    priceLabel: cc.Label = null;
    private cb_close: Function = null;
    onShown(args?: any[]) {
        this.refresh();
        this.schedule(this.refTime, 60);
    }

    @message(EventName.refNewPlayerRisePackage)
    refresh() {
        this.mainContainer.removeAllChildren();
        const data = ChargeManager.s_instance.getNewPlayerRisePackageData();
        const chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(data.packageId);
        this.priceLabel.string = chargeTbl.PriceLabel;
        const tblList: NewPlayerRisePackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPlayerRisePackageTbl());
        const packTbl = tblList.find(tbl => tbl.packageId === data.packageId);
        const reward = ItemDataHelper.formatItemsFromList(packTbl.reward);
        if (reward.length <= 3) {
            this.mainContainer.getComponent(cc.Layout).type = cc.Layout.Type.HORIZONTAL;
        } else {
            this.mainContainer.getComponent(cc.Layout).type = cc.Layout.Type.GRID;
            this.mainContainer.width = 785;
        }
        reward.forEach(item => {
            const node = cc.instantiate(this.itemPrefab);
            node.getComponent(NewPlayerRisePackageItem).init(item);
            this.mainContainer.addChild(node);
        })
        this.btnNode.active = !data.hasBuy;
        this.hasBuyNode.active = data.hasBuy;
        const now = GameDataManager.s_instance.getDateNow();
        const passHour = Math.floor((now - 1658835065253) / DateTool.OneHour);
        this.buyCount.string = `${MultilingualAllCode.NewPlayerRisePackageWindow.text1} ??value1==${packTbl.basePurchaseCount + passHour * packTbl.groupPerHour}`;
        this.refTime();
    }

    refTime() {
        const data = ChargeManager.s_instance.getNewPlayerRisePackageData();
        if (data.hasBuy) {
            this.remainTimeLabel.node.parent.active = false;
            return;
        }
        this.remainTimeLabel.node.parent.active = true;
        const now = GameDataManager.s_instance.getDateNow();
        const endTime = data.endTime;
        if (now > endTime) {
            this.remainTimeLabel.string = MultilingualAllCode.NewPlayerRisePackageWindow.text2;
        } else {
            this.remainTimeLabel.string = `${MultilingualAllCode.Global.common_tip.remain_time}${DateTool.formatToDDHHMM(endTime - now)}`;
        }
    }

    @CLICKLOCK(2)
    handleClick() {
        const data = ChargeManager.s_instance.getNewPlayerRisePackageData();
        if (data && data.packageId > 0) {
            PlayerManager.s_instance.chargeDiamond(data.packageId);
        }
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
            this.onCloseBtnClicked(null, 'NewPlayerRisePackageWindow')
        }
    }
}
