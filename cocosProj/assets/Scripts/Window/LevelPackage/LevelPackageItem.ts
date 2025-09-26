import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import MissionManager from "../../../Scripts/DataManager/MissionManager";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import ChargeManager from "../../../Scripts/DataManager/Pack/ChargeManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import { LevelPackageTbl } from "../../../Scripts/tblDataManager/LevelPackageTbl";
import DateTool from "../../../Scripts/Utils/DateTool";
import Loader from "../../../Scripts/Utils/Loader";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/AccelerateWindow")
export default class LevelPackageItem extends BaseComp {

    @property(cc.Node)
    mainContainer: cc.Node = null;

    @property(cc.Prefab)
    employeePrefab: cc.Prefab = null;

    @property(cc.Sprite)
    mainIcon: cc.Sprite = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Prefab)
    rewardPrefab: cc.Prefab = null;

    @property(cc.Node)
    hasBuyNode: cc.Node = null;

    @property(cc.Node)
    buyBtn: cc.Node = null;

    @property(cc.Label)
    originPriceLabel: cc.Label = null;

    @property(cc.Label)
    priceLabel: cc.Label = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    remainTimeLabel: cc.Label = null;

    @property(cc.Label)
    levelLabel: cc.Label = null;

    private tbl: LevelPackageTbl;

    init(tbl: LevelPackageTbl) {
        this.tbl = tbl;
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
            Loader.loadNewPlayerPackageImgWithPromise(tbl.img).then(img => {
                this.mainIcon.spriteFrame = img;
            })
        }
        const items = ItemDataHelper.formatItemsFromList(tbl.reward);
        items.map(item => {
            const node = cc.instantiate(this.rewardPrefab);
            node.getComponent(KnapsackListItem).init(item.id, item.count, false);
            return node;
        }).forEach(node => {
            this.rewardContainer.addChild(node);
        })
        const chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tbl.packageId);
        this.originPriceLabel.string = LanguageTool.getCurrencyUnit() + chargeTbl.originPrice.toString();
        this.priceLabel.string = chargeTbl.PriceLabel;
        this.nameLabel.string = tbl.packName;
        this.refreshBtnShow();
        this.refTime();
        this.schedule(this.refTime, 60);
        const missionLvTbl = MissionManager.s_instance.getMissionLvTbl(tbl.missionLv);


        this.levelLabel.string = missionLvTbl.LevelName + MultilingualAllCode.LevelPackageItem.text1;
    }

    refTime() {
        const now = GameDataManager.s_instance.getDateNow();
        const data = ChargeManager.s_instance.getLevelPackageData()[this.tbl.packageId];
        const remainTime = data.endTime - now;
        if (remainTime < 0) {
            this.node.active = false;
        } else {
            this.remainTimeLabel.string = DateTool.formatToDDHH(data.endTime - now);
        }
    }

    @message(EventName.refLevelPackage)
    refreshBtnShow() {
        const data = ChargeManager.s_instance.getLevelPackageData();
        const hasBuy = data[this.tbl.packageId].hasBuy;
        // this.hasBuyNode.active = hasBuy;
        // this.buyBtn.active = !hasBuy;
        // this.remainTimeLabel.node.active = !hasBuy;
        this.node.active = !hasBuy;
    }

    @CLICKLOCK(0.5)
    handleClick() {
        PlayerManager.s_instance.chargeDiamond(this.tbl.packageId);
    }
}