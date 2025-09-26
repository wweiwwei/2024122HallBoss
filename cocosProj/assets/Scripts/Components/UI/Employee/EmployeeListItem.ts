import { PropertyIndex } from "../../../Window/EmployeeBreakUpWindow";
import WindowName from "../../../Window/WindowName";
import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import EmployeeManager, { EmployeeWorkingState, EmployeeBreakType, EmployeeUpgradeType, EmployeeExp } from "../../../DataManager/EmployeeManager";
import FacilityManager from "../../../DataManager/FacilityManager";
import GodManager from "../../../DataManager/GodManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import RedNodeHelper from "../../../Helper/RedNodeHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { UpStarTbl } from "../../../tblDataManager/UpStarTbl";
import ArrayTool from "../../../Utils/ArrayTool";
import numToString from "../../../Utils/numToString";
import Icon from "../Icon";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/UI/EmployeeListItem')
export default class EmployeeListItem extends BaseComp {
    @property(Icon)
    iconComp: Icon = null;

    @property([cc.Label])
    propertyLabels: cc.Label[] = [];

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    lvLabel: cc.Label = null;

    @property(cc.Node)
    redDotNode: cc.Node = null;

    @property([cc.Color])
    nameLabelColors: cc.Color[] = [];

    @property(cc.Node)
    EmotionNode: cc.Node = null;

    @property([cc.SpriteFrame])
    EmotionImgs: cc.SpriteFrame[] = [];

    @property(cc.Node)
    PropertyNode: cc.Node = null;

    @property(cc.Node)
    lvNode: cc.Node = null;

    @property(cc.Label)
    stateLabel: cc.Label = null;

    @property(cc.Label)
    negotiationLabel: cc.Label = null;

    private UniqueId: number;
    private inited = false;

    init(UniqueId: number) {
        this.UniqueId = UniqueId;
        this.inited = true;
        this.refresh();
    }

    @message(EventName.refEmployee)
    refresh() {
        if (!this.inited) return;
        this.refEmotion();
        this.refProperty();
        this.checkRedDot();
        this.refInfo();
        if (GameDef.SystemInclude.serverSettlement) {
            const data = GModel.employee.getEmployeeByUniqueId(this.UniqueId);
            this.iconComp.init(data.id, data.star);
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.UniqueId);
            this.iconComp.init(expData.getId(), expData.getStar());
        }
    }

    private refInfo() {
        if (GameDef.SystemInclude.serverSettlement) {
            const data = GModel.employee.getEmployeeByUniqueId(this.UniqueId)
            const tbl = data.tbl;
            this.nameLabel.string = tbl.Name;
            this.nameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
            this.lvNode.active = true;
            this.lvLabel.string = (data.level + 1).toString();
            this.negotiationLabel.string = data.getBattlePoint() > 1000000 ? numToString.s_instance.getNumStringMoreDetail(data.getBattlePoint()) : data.getBattlePoint().toString();
            const WorkState = data.getWorkingState();
            this.stateLabel.node.active = WorkState !== EmployeeWorkingState.Free;
            if (WorkState === EmployeeWorkingState.Exploring) {
                this.stateLabel.string = MultilingualAllCode.GameDef.ExploringStr;
                this.stateLabel.node.color = cc.color(254, 202, 87);
            } else if (WorkState === EmployeeWorkingState.Working || WorkState === EmployeeWorkingState.Relaxing) {
                const allWorking = GModel.facility.employeeSlot;
                let fid: number = Number(Object.keys(allWorking).filter(id => allWorking[id] === this.UniqueId)[0]);
                const tbl = GTable.getFacilityTblById(fid);
                this.stateLabel.string = tbl.Type === 2 ?
                    LanguageTool.paramAppend(MultilingualAllCode.GameDef.RelaxingStr, [tbl.Name]) : LanguageTool.paramAppend(MultilingualAllCode.GameDef.WorkingStr, [tbl.Name])
                this.stateLabel.node.color = cc.color(130, 209, 244);
            } else if (WorkState === EmployeeWorkingState.SalesStationWorking) {
                this.stateLabel.string = MultilingualAllCode.GameDef.SalesStationWorkingStr;
                this.stateLabel.node.color = cc.color(254, 202, 87);
            }
        } else {
            const data = EmployeeManager.s_instance.getEmployeeExpDataById(this.UniqueId);
            const tbl = GTable.getEmployeeTblById(data.getId());
            this.nameLabel.string = tbl.Name;
            this.nameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
            this.lvNode.active = true;
            this.lvLabel.string = (data.level + 1).toString();
            this.negotiationLabel.string = data.getBattlePoint() > 1000000 ? numToString.s_instance.getNumStringMoreDetail(data.getBattlePoint()) : data.getBattlePoint().toString();
            const WorkState = data.getWorkingState();
            this.stateLabel.node.active = WorkState !== EmployeeWorkingState.Free;
            if (WorkState === EmployeeWorkingState.Exploring) {
                this.stateLabel.string = MultilingualAllCode.GameDef.ExploringStr;
                this.stateLabel.node.color = cc.color(254, 202, 87);
            } else if (WorkState === EmployeeWorkingState.Working || WorkState === EmployeeWorkingState.Relaxing) {
                const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
                let fid: number = Number(Object.keys(allWorking).filter(id => allWorking[id] === this.UniqueId)[0]);
                const tbl = GTable.getFacilityTblById(fid);
                this.stateLabel.string = tbl.Type === 2 ? LanguageTool.paramAppend(MultilingualAllCode.GameDef.RelaxingStr, [tbl.Name]) :
                    LanguageTool.paramAppend(MultilingualAllCode.GameDef.WorkingStr, [tbl.Name])
                this.stateLabel.node.color = cc.color(130, 209, 244);
            } else if (WorkState === EmployeeWorkingState.SalesStationWorking) {
                this.stateLabel.string = MultilingualAllCode.GameDef.SalesStationWorkingStr;
                this.stateLabel.node.color = cc.color(254, 202, 87);
            }
        }
    }

    private refEmotion() {
        if (GameDef.SystemInclude.serverSettlement) {
            const data = GModel.employee.getEmployeeByUniqueId(this.UniqueId);
            this.EmotionNode.active = true;
            const progress = data.currentPower / data.maxPower;
            if (progress < 0.33) {
                this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[0];
            } else if (progress < 0.67) {
                this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[1];
            } else {
                this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[2];
            }
        } else {
            const data = EmployeeManager.s_instance.getEmployeeExpDataById(this.UniqueId);
            this.EmotionNode.active = true;
            const powerdata = data.getPower();
            const progress = powerdata.currentPower / powerdata.maxPower;
            if (progress < 0.33) {
                this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[0];
            } else if (progress < 0.67) {
                this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[1];
            } else {
                this.EmotionNode.getComponent(cc.Sprite).spriteFrame = this.EmotionImgs[2];
            }
        }
    }

    private refProperty() {
        if (GameDef.SystemInclude.serverSettlement) {
            const data = GModel.employee.getEmployeeByUniqueId(this.UniqueId);
            this.PropertyNode.active = true;
            const attr = data.getAttr();
            this.propertyLabels[PropertyIndex.STRENGTH].string = Math.floor(attr.finalProperty.strength).toString();
            this.propertyLabels[PropertyIndex.WIT].string = Math.floor(attr.finalProperty.wit).toString();
            this.propertyLabels[PropertyIndex.SPEED].string = Math.floor(attr.finalProperty.speed).toString();
        } else {
            const data = EmployeeManager.s_instance.getEmployeeExpDataById(this.UniqueId);
            this.PropertyNode.active = true;
            const attr = data.getAttr();
            this.propertyLabels[PropertyIndex.STRENGTH].string = Math.floor(attr.finalProperty.strength).toString();
            this.propertyLabels[PropertyIndex.WIT].string = Math.floor(attr.finalProperty.wit).toString();
            this.propertyLabels[PropertyIndex.SPEED].string = Math.floor(attr.finalProperty.speed).toString();
        }
    }

    checkRedDot() {
        if (GameDef.SystemInclude.serverSettlement) {
            this.redDotNode.active = false;
            if (RedNodeHelper.s_instance.IsNewEmployeeTip(this.UniqueId)) {
                this.redDotNode.active = true;
                return;
            }

            let expData = GModel.employee.getEmployeeByUniqueId(this.UniqueId);
            // 判断是否可以突破
            const breakType = expData.getBreakType();
            if (breakType === EmployeeBreakType.CanBreak) {
                this.redDotNode.active = true;
                return;
            }
            // 判断是否可以升级
            const upgradeType = expData.getUpgradeType();
            const canUpgrade = expData.isCanUpgrade();

            if (upgradeType != EmployeeUpgradeType.CurrentLvMaxLevel && upgradeType != EmployeeUpgradeType.MaxLv && canUpgrade) {
                this.redDotNode.active = true;
                return;
            }

            // 是否可以升星
            if (expData.star < 5) {
                let tbl = GTable.getEmployeeTblById(expData.id);
                let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(GTable.getAllUpStarTbl()).filter(tbl => tbl.Star === expData.star + 1)[0];
                let allEmployees = GModel.employee.employeeList.filter(e => e.tbl.Quality == 3 && e.tbl.ApearWeight != 0 && e.id == expData.id && e.star == 0);

                let sum = 0;
                let costId = 30017;
                if (tbl.Frag[0]) {
                    sum = GModel.knapsack.getStorageById(tbl.Frag[0]);
                    costId = tbl.Frag[0];
                } else {
                    if (tbl.Quality == 4) {
                        sum = GModel.knapsack.getStorageById(30018);
                        costId = 30018;
                    } else if (tbl.Quality == 3 && tbl.Unique > 0) {
                        sum = GModel.knapsack.getStorageById(30017);
                        costId = 30017;
                    }
                }

                // 双ss 展示碎片
                if ((tbl.Quality == 4 && sum >= starCostTbl.Upss) ||
                    (tbl.Quality == 3 && tbl.Unique > 0 && sum >= starCostTbl.Ups) ||
                    (tbl.Quality == 3 && allEmployees.length - 1 >= starCostTbl.Number)) {
                    this.redDotNode.active = true;
                    return;
                }
            }
            // 是否可以安装幸运物
            // todo
            // if (GodManager.s_instance.isAddGodToEmp(expData.getGodList())) {
            //     this.redDotNode.active = true;
            //     return;
            // }
        } else {
            this.redDotNode.active = false;
            if (RedNodeHelper.s_instance.IsNewEmployeeTip(this.UniqueId)) {
                this.redDotNode.active = true;
                return;
            }

            let expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.UniqueId);
            // 判断是否可以突破
            const breakType = expData.getBreakType();
            if (breakType === EmployeeBreakType.CanBreak) {
                this.redDotNode.active = true;
                return;
            }
            // 判断是否可以升级
            const upgradeType = expData.getUpgradeType();
            const canUpgrade = expData.isCanUpgrade();

            // if (upgradeType != EmployeeUpgradeType.CurrentLvMaxLevel && upgradeType != EmployeeUpgradeType.MaxLv && canUpgrade) {
            //     this.redDotNode.active = true;
            //     return;
            // }

            // 是否可以升星
            if (expData.getStar() < 5) {
                let tbl = GTable.getEmployeeTblById(expData.getId());
                let starCostTbl: UpStarTbl = ArrayTool.ObjectToArray(GTable.getAllUpStarTbl()).filter(tbl => tbl.Star === expData.getStar() + 1)[0];
                let allEmployees: EmployeeExp[] = EmployeeManager.s_instance.getEmployeeList().filter(e => e.getQuality() == 3 && e.getApearWeight() != 0 && e.getId() == expData.getId() && e.getStar() == 0);

                let sum = 0;
                let costId = 30017;
                if (tbl.Frag[0]) {
                    sum = KnapsackManager.s_instance.getGoodsById(tbl.Frag[0]);
                    costId = tbl.Frag[0];
                } else {
                    if (tbl.Quality == 4) {
                        sum = KnapsackManager.s_instance.getGoodsById(30018);
                        costId = 30018;
                    } else if (tbl.Quality == 3 && tbl.Unique > 0) {
                        sum = KnapsackManager.s_instance.getGoodsById(30017);
                        costId = 30017;
                    }
                }

                // 双ss 展示碎片
                if ((tbl.Quality == 4 && sum >= starCostTbl.Upss) ||
                    (tbl.Quality == 3 && tbl.Unique > 0 && sum >= starCostTbl.Ups) ||
                    (tbl.Quality == 3 && allEmployees.length - 1 >= starCostTbl.Number)) {
                    this.redDotNode.active = true;
                    return;
                }
            }
            // 是否可以安装幸运物
            if (GodManager.s_instance.isAddGodToEmp(expData.getGodList())) {
                this.redDotNode.active = true;
                return;
            }
        }
    }

    onItemClick() {
        RedNodeHelper.s_instance.removeNewEmployeeTip(this.UniqueId);
        WindowHelper.s_instance.closeWnd(WindowName.Employee, () => {
            WindowHelper.s_instance.openWnd("EmployeeDetail", () => {
                WindowHelper.s_instance.openWnd("Employee");
            }, [0, this.UniqueId]);
        });
    }
}
