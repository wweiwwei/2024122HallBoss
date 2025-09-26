import BaseComp from "../../../Framework/UI/BaseComp";
import { FacilityTbl } from "../../../tblDataManager/FacilityTbl";
import WindowHelper from "../../../Helper/WindowHelper";
import WindowName from "../../../Window/WindowName";
import Loader from "../../../Utils/Loader";
import FacilityManager from "../../../DataManager/FacilityManager";
import numToString from "../../../Utils/numToString";
import MissionManager from "../../../DataManager/MissionManager";
import GameDef from "../../../Config/GameDef";
import PlayerManager from "../../../DataManager/PlayerManager";
import ToastHelper from "../../../Helper/ToastHelper";
import { message } from "../../../Framework/Decorator";
import EventName from "../../../Config/EventName";
import EmployeeManager, { EmployeeWorkingState } from "../../../DataManager/EmployeeManager";
import SelectIconItem from "../SelectIconItem";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import { BattleMapConfigHelper } from "../../../DataManager/BattleManager";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/UI/FacilityListItem')
export default class FacilityListItem extends BaseComp {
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
    guidanceNode: cc.Node = null;

    @property(cc.Node)
    buildedNode: cc.Node = null;

    @property(cc.Label)
    descriptionLabel: cc.Label = null;

    @property(cc.Node)
    buyBtnNode: cc.Node = null;

    @property(cc.Node)
    upgradeLvNode: cc.Node = null;

    @property(cc.Label)
    levelLbl: cc.Label = null;

    @property(cc.Prefab)
    SeIectIconItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    employee: cc.Node = null;

    @property(cc.Node)
    addEmployee: cc.Node = null;

    @property(cc.Node)
    redTip: cc.Node = null;

    @property(cc.Label)
    infoText: cc.Label = null;

    private cfg: FacilityTbl;
    private cost: number;
    private id: number;

    init(id: number) {
        if (GameDef.SystemInclude.serverSettlement) {
            this.guidanceNode.y = -20;
            this.guidanceNode.active = false;
            this.id = id;
            this.cfg = GTable.getFacilityTblById(id);
            Loader.loadFacilityTagImg(this.cfg.Image, (sp: cc.SpriteFrame) => {
                this.icon.spriteFrame = sp;
            });
            this.descriptionLabel.string = this.cfg.Description;
            this.nameLbl2.string = this.nameLbl.string = this.cfg.Name;
            this.areaLbl.string = this.cfg.Area.toString();
            this.cost = GIndex.facility.facilityAttrTblByFacilityId.get(id).UpgradeCoin[0];
            this.costLbl.node.color = this.cost > GModel.knapsack.getStorageById(0) ? this.labelColor[1] : this.labelColor[0];
            this.costLbl.string = numToString.s_instance.getNumString(this.cost);
            let workplace = GModel.facility.allBuildedFacility;
            this.upgradeLvNode.active = false;
            this.buildedNode.active = false;
            this.buyBtnNode.active = false;
            if (workplace.indexOf(id) > -1) {
                if (this.cfg.Type == 0 || this.cfg.Type == 1 || this.cfg.Type == 2) {
                    this.upgradeLvNode.active = true;
                    this.updateLv();
                    this.refreshIcon();
                } else {
                    this.buildedNode.active = true;
                }
                // this.buildedNode.active = true;
                this.descriptionLabel.node.active = true;
                this.maskNode.active = false;
            } else if (GModel.facility.facilityStock.indexOf(id) > -1) {
                this.descriptionLabel.node.active = true;
                this.maskNode.active = false;
                this.buyBtnNode.active = true;
            } else {
                this.descriptionLabel.node.active = false;
                this.maskNode.active = true;
            }

            this.maskNode.children[1].active = false;
            this.maskNode.children[2].active = false;
            this.maskNode.children[3].active = false;

            let missionId = GIndex.mission.unlockFacilityMission.get(id);
            const isUnderground = BattleMapConfigHelper.s_instance.getFacilityMap(id)
            if (isUnderground) {
                this.infoText.string = MultilingualAllCode.FacilityListItem.text1;
                this.maskNode.children[3].active = true;
            } else {
                if (missionId != null) {
                    let tbl = GTable.getMissionTblById(missionId);
                    this.maskNode.children[1].active = this.maskNode.children[2].active = false;
                    if (tbl) {
                        let lvTbl = GModel.mission.levelTbl;
                        this.unlockLvLbls[0].string = lvTbl.LevelName;
                        this.unlockLvLbls[1].string = tbl.LevelName;
                        this.maskNode.children[1].active = true;
                    } else {
                        let tbl = GTable.getMissionLvTblById(missionId);
                        if (tbl) {
                            this.unlockLvLbls[2].string = tbl.LevelName;
                            this.maskNode.children[2].active = true;
                        } else {
                            this.infoText.string = MultilingualAllCode.FacilityListItem.text2;
                            this.maskNode.children[3].active = true;
                        }
                    }
                }
            }

            this.guidanceNode.active = false;
        } else {
            this.guidanceNode.y = -20;
            this.guidanceNode.active = false;
            this.id = id;
            this.cfg = GTable.getFacilityTblById(id);
            Loader.loadFacilityTagImg(this.cfg.Image, (sp: cc.SpriteFrame) => {
                this.icon.spriteFrame = sp;
            });
            this.descriptionLabel.string = this.cfg.Description;
            this.nameLbl2.string = this.nameLbl.string = this.cfg.Name;
            this.areaLbl.string = this.cfg.Area.toString();
            this.cost = FacilityManager.s_instance.getFacilityAttrTblById(id).UpgradeCoin[0];
            this.costLbl.node.color = this.cost > PlayerManager.s_instance.getMoney() ? this.labelColor[1] : this.labelColor[0];
            this.costLbl.string = numToString.s_instance.getNumString(this.cost);
            let workplace = FacilityManager.s_instance.getAllBuildingFacilityId();
            this.upgradeLvNode.active = false;
            this.buildedNode.active = false;
            this.buyBtnNode.active = false;
            if (workplace.indexOf(id) > -1) {
                if (this.cfg.Type == 0 || this.cfg.Type == 1 || this.cfg.Type == 2) {
                    this.upgradeLvNode.active = true;
                    this.updateLv();
                    this.refreshIcon();
                } else {
                    this.buildedNode.active = true;
                }
                // this.buildedNode.active = true;
                this.descriptionLabel.node.active = true;
                this.maskNode.active = false;
            } else if (FacilityManager.s_instance.getFacilityStock().indexOf(id) > -1) {
                this.descriptionLabel.node.active = true;
                this.maskNode.active = false;
                this.buyBtnNode.active = true;
            } else {
                this.descriptionLabel.node.active = false;
                this.maskNode.active = true;
            }

            this.maskNode.children[1].active = false;
            this.maskNode.children[2].active = false;
            this.maskNode.children[3].active = false;

            let missionId = MissionManager.s_instance.getUnlockFacilityMission(id);
            const isUnderground = BattleMapConfigHelper.s_instance.getFacilityMap(id)
            if (isUnderground) {
                this.infoText.string = MultilingualAllCode.FacilityListItem.text1;
                this.maskNode.children[3].active = true;
            } else {
                if (missionId != null) {
                    let tbl = GTable.getMissionTblById(missionId);
                    this.maskNode.children[1].active = this.maskNode.children[2].active = false;
                    if (tbl) {
                        let lvTbl = MissionManager.s_instance.getMissionLvTbl(tbl.Level);
                        this.unlockLvLbls[0].string = lvTbl.LevelName;
                        this.unlockLvLbls[1].string = tbl.LevelName;
                        this.maskNode.children[1].active = true;
                    } else {
                        let tbl = GTable.getMissionLvTblById(missionId);
                        if (tbl) {
                            this.unlockLvLbls[2].string = tbl.LevelName;
                            this.maskNode.children[2].active = true;
                        } else {
                            this.infoText.string = MultilingualAllCode.FacilityListItem.text2;
                            this.maskNode.children[3].active = true;
                        }
                    }
                }
            }

            this.guidanceNode.active = false;
        }
    }

    showGuidance() {
        this.guidanceNode.active = true;
    }

    onBuyBtnClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            if (this.cost <= GModel.knapsack.getStorageById(0)) {
                Dispatcher.dispatchEvent(EventName.closeDefeatGo);
                WindowHelper.s_instance.openWnd("FacilitySelect", null, [this.cfg.id, this.cfg.Area]);
                this.onCloseBtnClicked();
            } else {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
            }
        } else {
            if (this.cost <= PlayerManager.s_instance.getMoney()) {
                Dispatcher.dispatchEvent(EventName.closeDefeatGo);
                WindowHelper.s_instance.openWnd("FacilitySelect", null, [this.cfg.id, this.cfg.Area]);
                this.onCloseBtnClicked();
            } else {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
            }
        }
    }

    onLockClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            let missionId = GIndex.mission.unlockFacilityMission.get(this.cfg.id);
            WindowHelper.s_instance.openWnd("Mission", null, [{ type: "focus", value: missionId }]);
            WindowHelper.s_instance.closeWnd(WindowName.Facility);
        } else {
            let missionId = MissionManager.s_instance.getUnlockFacilityMission(this.cfg.id);
            WindowHelper.s_instance.openWnd("Mission", null, [{ type: "focus", value: missionId }]);
            WindowHelper.s_instance.closeWnd(WindowName.Facility);
        }
    }

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.Facility);
    }

    onUpgradeLvClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.Facility, () => {
            // WindowHelper.s_instance.openWnd(WindowName.FacilityDetail, null, [this.id]);
            Dispatcher.dispatchEvent(EventName.openFacilityDetail, [this.id]);
        });
    }

    @message(EventName.updateFacilitySucc)
    updateLv() {
        if (GameDef.SystemInclude.serverSettlement) {
            let level = GModel.facility.getFacilityLevel(this.id);
            this.levelLbl.string = "" + level
        } else {
            let level = FacilityManager.s_instance.getFacilityLevel(this.id);
            this.levelLbl.string = "" + level
        }
    }

    selectEmployeeClick() {
        WindowHelper.s_instance.openWnd("Arrange", null, [this.id]);
    }

    @message(EventName.refFacilityEmployee)
    refreshIcon() {
        if (GameDef.SystemInclude.serverSettlement) {
            this.addEmployee.active = false;
            this.employee.active = false;
            this.employee.removeAllChildren();
            let node = cc.instantiate(this.SeIectIconItemPrefab);
            let uniqueId = GModel.facility.getEmployeeSlot(this.id);
            if (uniqueId > -1) {
                this.employee.active = true;
                const e = GModel.employee.getEmployeeByUniqueId(uniqueId);
                const comp = node.getComponent(SelectIconItem)
                if (!comp) {
                    return;
                }
                comp.init(e);
                node.setScale(0.8);
                node.setPosition(cc.v2(0, 0));
                this.employee.addChild(node);
                this.guidanceNode.active = false;
            } else {
                this.addEmployee.active = true;
                this.guidanceNode.y = 6;
            }
        } else {
            this.addEmployee.active = false;
            this.employee.active = false;
            this.employee.removeAllChildren();
            let node = cc.instantiate(this.SeIectIconItemPrefab);
            let uniqueId = FacilityManager.s_instance.getEmployeeSlot(this.id);
            if (uniqueId > -1) {
                this.employee.active = true;
                const e = EmployeeManager.s_instance.getEmployeeExpDataById(uniqueId);
                const comp = node.getComponent(SelectIconItem)
                if (!comp) {
                    return;
                }
                comp.init(e);
                node.setScale(0.8);
                node.setPosition(cc.v2(0, 0));
                this.employee.addChild(node);
                this.guidanceNode.active = false;
            } else {
                this.addEmployee.active = true;
                this.guidanceNode.y = 6;
            }
        }
    }
}
