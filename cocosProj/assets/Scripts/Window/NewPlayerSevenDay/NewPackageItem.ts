import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import ChargeManager from "../../../Scripts/DataManager/Pack/ChargeManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import DateTool, { GameDate } from "../../Utils/DateTool";
import { NewPackageTbl } from "../../tblDataManager/NewPackageTbl";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPackageItem extends BaseComp {

    @property(cc.Node) mainContainer: cc.Node = null;
    @property(cc.Prefab) employeePrefab: cc.Prefab = null;
    @property(cc.Sprite) mainIcon: cc.Sprite = null;
    @property(cc.Node) rewardContainer: cc.Node = null;
    @property(cc.Prefab) rewardPrefab: cc.Prefab = null;
    @property(cc.Node) hasBuyNode: cc.Node = null;
    @property(cc.Node) buyBtn: cc.Node = null;
    @property(cc.Label) originPriceLabel: cc.Label = null;
    @property(cc.Label) priceLabel: cc.Label = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Node) employeeDetail: cc.Node = null;

    @property(cc.Label) tips: cc.Label = null;
    private tbl: NewPackageTbl;

    init(tbl: NewPackageTbl) {
        this.hasBuyNode.active = false
        this.tbl = tbl;
        this.employeeDetail.active = tbl.showType === 1
        if (tbl.showType === 1) {
            const eId = Number(tbl.img);
            const eNode = cc.instantiate(this.employeePrefab);
            eNode.getComponent(Employee).init(eId);
            this.mainContainer.addChild(eNode);
            this.mainIcon.node.active = false;
            this.mainContainer.scale = 1.7;
            this.mainContainer.y = -130;
        } else {
            this.mainIcon.node.active = true;
            this.mainContainer.scale = 1;
            this.mainContainer.y = 0;
            Loader.loadNewPlayerPackageImgWithPromise(tbl.img).then((img: cc.SpriteFrame) => {
                this.mainIcon.spriteFrame = img;
            })
        }
        const items = ItemDataHelper.formatItemsFromList(tbl.reward);
        const rewardNodes = items.map(item => {
            const node = cc.instantiate(this.rewardPrefab);
            node.getComponent(KnapsackListItem).init(item.id, item.count, false);
            return node;
        })
        if (rewardNodes.length <= 2) {
            this.rewardContainer.getComponent(cc.Layout).type = cc.Layout.Type.HORIZONTAL;
        } else {
            this.rewardContainer.getComponent(cc.Layout).type = cc.Layout.Type.GRID;
        }
        rewardNodes.forEach(node => {
            this.rewardContainer.addChild(node);
        })
        const chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.packageId);
        this.originPriceLabel.string = LanguageTool.getCurrencyUnit() + chargeTbl.originPrice.toString();
        this.priceLabel.string = chargeTbl.PriceLabel
        this.nameLabel.string = tbl.packName;
        this.refreshBtnShow();
    }

    //当天是否购买了
    dayPay(id: number) {
        const hasBuyPack = ChargeManager.s_instance.getData().hasBuyNewPlayerPackageObj;
        let now = GameDataManager.s_instance.getPerformTime()
        if (hasBuyPack[id] && now - hasBuyPack[id].buyTime < DateTool.OneDay) {
            return true
        }
        return false
    }

    @message(EventName.refNewPlayerPackage)
    refreshBtnShow() {
        let hasBuy = this.dayPay(this.tbl.packageId)
        if (!hasBuy) {
            hasBuy = this.dayPay(this.tbl.id2)
        }
        if (!hasBuy)
            hasBuy = this.dayPay(this.tbl.id)
        // this.hasBuyNode.active = hasBuy;
        this.buyBtn.getComponent(cc.Button).interactable = !hasBuy;

        if (hasBuy)
            this.tips.string = "每日限购(0/1)"
        else {
            this.tips.string = "每日限购(1/1)"
        }

    }

    @CLICKLOCK(0.5)
    handleClick() {
        PlayerManager.s_instance.chargeDiamond(this.tbl.packageId);
    }
    onEmployeeDetail() {
        if (this.tbl.showType === 1) {
            WindowHelper.s_instance.openWnd("EmployerDetailWindow", null, [{ empId: Number(this.tbl.img), tbl: this.tbl }]);
        }
    }
}
