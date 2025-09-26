import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDef from "../../../Scripts/Config/GameDef";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import ReShopHelper from "../../../Scripts/Helper/ReShopHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import UIHelper from "../../../Scripts/Utils/UIHelper";
import ChargeReShopItem from "./ChargeReShopItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ChargeReShop extends BaseComp {

    @property(cc.Node)
    EmployeeContainer: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Node)
    SkillContainer: cc.Node = null;

    @property(cc.Prefab)
    SkillPrefab: cc.Prefab = null;

    @property(cc.Node)
    ItemsContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Sprite)
    QualitySp: cc.Sprite = null;

    @property(cc.Label)
    EmployeeName: cc.Label = null;

    @property(cc.Label)
    SkillName: cc.Label = null;

    @property(cc.Label)
    SkillDescription: cc.Label = null;

    @property(cc.Label)
    PriceLabel: cc.Label = null;

    @property([cc.SpriteFrame])
    titleImgs: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    titleSp: cc.Sprite = null;

    @property(cc.Label)
    timeLabel: cc.Label = null;

    private packageId: number;

    init(packageId: number) {
        this.packageId = packageId;
        this.refreshTime();
        this.schedule(this.refreshTime, 60);

        const ImgIndex = GameDef.ReShopPackageInfo[this.packageId].imgIndex;
        this.titleSp.spriteFrame = this.titleImgs[ImgIndex]

        const EmployeeId = GameDef.ReShopPackageInfo[this.packageId].employee;
        this.QualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(EmployeeId);
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(EmployeeId);
        this.EmployeeName.string = tbl.Name;
        const employeeNode = cc.instantiate(this.EmployeePrefab);
        employeeNode.getComponent(Employee).init(EmployeeId);
        this.EmployeeContainer.addChild(employeeNode);

        const skill = tbl.SpecialSkill[0];
        const skillNode = cc.instantiate(this.SkillPrefab);
        skillNode.getComponent(SkillListItem).init(skill);
        this.SkillContainer.addChild(skillNode);
        const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skill);
        this.SkillName.string = skillTbl.Name;
        this.SkillDescription.string = UIHelper.getSkillDesc(skillTbl);

        const chargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(this.packageId);
        this.PriceLabel.string = chargeTbl.PriceLabel;

        const reshopTbl = ReShopHelper.s_instance.getReshopTables(this.packageId);
        for (let i = 1; i <= reshopTbl.length; i++) {
            const item = cc.instantiate(this.ItemPrefab);
            this.ItemsContainer.addChild(item);
            item.getComponent(ChargeReShopItem).init(this.packageId, i);
        }

    }

    refreshTime() {
        const remainTime = ReShopHelper.s_instance.getRemainTime(this.packageId);
        if (remainTime < 0) {
            this.timeLabel.string = MultilingualAllCode.GameDef.ChargeReShopTip3;
        } else {
            this.timeLabel.string = DateTool.formatToDDHH(remainTime);
        }
    }

    handleBuy() {
        if (ReShopHelper.s_instance.hasBuyPack(this.packageId)) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ChargeReShopTip4);
        } else {
            PlayerManager.s_instance.chargeDiamond(this.packageId);
        }
    }

}
