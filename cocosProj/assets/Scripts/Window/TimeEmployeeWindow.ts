import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import UIHelper from "../../Scripts/Utils/UIHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TimeEmployeeWindow extends BaseWindow {
    @property(cc.Node)
    employeeNode: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Float)
    employeeScale = 3;

    @property(cc.Node)
    getRewardBtn: cc.Node = null;

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.Node)
    itemNodes: cc.Node[] = [];

    @property(cc.Label)
    moneyLabel: cc.Label = null;

    @property(cc.Label)
    skilNameLabel: cc.Label = null;

    @property(cc.Label)
    skilTipsLabel: cc.Label = null;

    @property(cc.Node)
    SkillListItem: cc.Node = null;

    @property(cc.Label)
    employeeNameLabel: cc.Label = null;

    private tbl: ChargeTbl = null;

    onShown(args?: any[]) {

        let val = 2019;
        this.tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(val);

        this.timeLabel.string = "";

        const employeeNode = cc.instantiate(this.EmployeePrefab);
        this.employeeNode.addChild(employeeNode);
        employeeNode.scale = this.employeeScale;
        employeeNode.getComponent(Employee).init(GameDef.EmployeeConst.timeNurseGift, true);

        this.getRewardBtn.on(cc.Node.EventType.TOUCH_END, () => {
            this.onGetRewardClick();
        }, this)

        this.moneyLabel.string = this.tbl.PriceLabel;
        const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(2059);
        this.skilNameLabel.string = tbl.Name;
        this.skilTipsLabel.string = UIHelper.getSkillDesc(tbl);

        const employeetbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(GameDef.EmployeeConst.timeNurseGift);
        this.employeeNameLabel.string = employeetbl.Name;
        this.SkillListItem.getComponent(SkillListItem).init(2059);
        this.itemNodes.forEach((m, i) => {
            let id = (i + 1) * 2;
            let mat_id = this.tbl.Material[id];
            const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(mat_id) || GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(mat_id);
            m.getChildByName("txt2").getComponent(cc.Label).string = 'x' + numToString.s_instance.getNumString(this.tbl.Material[id + 1]);

            Loader.loadCommonById(mat_id, (img: cc.SpriteFrame) => {
                m.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = img;
                if (GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(mat_id)) {
                    m.getChildByName("icon").scale = 100 / img.getOriginalSize().height;
                }
            })
        })
    }

    onHide() {
        this.unscheduleAllCallbacks();
    }

    onGetRewardClick() {
        PlayerManager.s_instance.chargeDiamond(this.tbl.id);
    }
}
