import GameDataManager from "../../DataManager/GameDataManager";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import RaceData from "../Data/RaceData";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/UI/RaceFacilityListItem')
export default class RaceFacilityListItem extends BaseComp {
    @property(cc.Sprite)
    icon: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Label)
    nameLbl2: cc.Label = null;

    @property(cc.Label)
    areaLbl: cc.Label = null;

    @property(cc.Label)
    costLbl: cc.Label = null;

    @property(cc.Node)
    itemList: cc.Node = null;

    @property(cc.Node)
    maskNode: cc.Node = null;

    @property([cc.Label])
    unlockLvLbls: cc.Label[] = [];

    @property([cc.Color])
    labelColor: cc.Color[] = [];

    @property(cc.Node)
    buildedNode: cc.Node = null;

    @property(cc.Label)
    descriptionLabel: cc.Label = null;

    @property(cc.Node)
    buyBtnNode: cc.Node = null;

    private cfg: FacilityTbl;
    private cost: number;

    init(id: number) {
        this.cfg = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        Loader.loadFacilityTagImg(this.cfg.Image, (sp: cc.SpriteFrame) => {
            this.icon.spriteFrame = sp;
        });
        this.descriptionLabel.string = this.cfg.Description;
        this.nameLbl2.string = this.nameLbl.string = this.cfg.Name;
        this.areaLbl.string = this.cfg.Area.toString();
        this.cost = RaceData.s_instance.getManager("Facility").getFacilityAttrTblById(id).UpgradeCoin[0];
        this.costLbl.node.color = this.cost > RaceData.s_instance.getManager("Player").get("money") ? this.labelColor[1] : this.labelColor[0];
        this.costLbl.string = numToString.s_instance.getNumString(this.cost);
        let workplace = RaceData.s_instance.getManager("Facility").getAllBuildingFacilityId();
        if (workplace.indexOf(id) > -1) {
            this.buildedNode.active = true;
            this.descriptionLabel.node.active = true;
            this.maskNode.active = false;
            this.buyBtnNode.active = false;
        } else if (RaceData.s_instance.getManager("Facility").getFacilityStock().indexOf(id) > -1) {
            this.buildedNode.active = false;
            this.descriptionLabel.node.active = true;
            this.maskNode.active = false;
            this.buyBtnNode.active = true;
        } else {
            this.buildedNode.active = false;
            this.descriptionLabel.node.active = false;
            this.maskNode.active = true;
            this.buyBtnNode.active = false;
        }
    }

    onBuyBtnClicked() {
        if (this.cost <= RaceData.s_instance.getManager("Player").get("money")) {
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceFacilitySelect, null, [this.cfg.id, this.cfg.Area]);
            this.onCloseBtnClicked();
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
        }
    }

    onCloseBtnClicked() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacility);
    }
}