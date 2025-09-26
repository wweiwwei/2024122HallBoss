import FacilityListItem from "../../Scripts/Components/UI/Facility/FacilityListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import { BattleMapConfigHelper } from "../../Scripts/DataManager/BattleManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import NodePoolManager from "../../Scripts/DataManager/NodePoolManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { FacilityTbl } from "../../Scripts/tblDataManager/FacilityTbl";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/FacilityWindow")
export default class FacilityWindow extends BaseWindow {
    @property(cc.Node)
    containerNode: cc.Node = null;

    @property([cc.Node])
    redDotNodes: cc.Node[] = [];

    @property([cc.Toggle])
    toggles: cc.Toggle[] = [];

    @property(cc.Prefab)
    FacilityListItemPrefab: cc.Prefab = null;

    @property(cc.ScrollView)
    ScrollView: cc.ScrollView = null;

    private facilityTbls: Array<FacilityTbl> = [];
    private renderTbls = null;
    private guideId = 0;

    initOnLoad() {
        let tbls = GTable.getAllFacilityTbl();
        Object.keys(tbls).forEach(str => {
            this.facilityTbls.push(tbls[str]);
        })
    }

    onShown(args: Array<any>) {
        if (GameDef.SystemInclude.serverSettlement) {
            if (args && args[0]) {
                let tbl = GTable.getFacilityTblById(args[0]);
                let tag = this.getTag(tbl.Type);
                this.toggles[tag].isChecked = true;
                this.onToggleEvent(this.toggles[tag], tag);

                this.guideId = args[0];
                let child = this.containerNode.getChildByName(args[0].toString());
                if (child) child.getComponent(FacilityListItem).showGuidance();
            } else {
                let stocks = GModel.facility.facilityStock;
                let map = [];
                this.redDotNodes.forEach(node => node.active = false);
                stocks.filter(id => BattleMapConfigHelper.s_instance.getFacilityMap(id) == null).forEach(id => {
                    let tbl = GTable.getFacilityTblById(id);
                    map.push(this.getTag(tbl.Type));
                })
                if (!new Array(0, 1, 2, 3).some((i) => {//有新建筑就切到新建筑页，否则第一页
                    let active = map.indexOf(i) > -1;
                    if (active) {
                        this.toggles[i].isChecked = true;
                        this.onToggleEvent(this.toggles[i], i);
                        return true
                    }
                    return false
                })) {
                    this.toggles[0].isChecked = true;
                    this.onToggleEvent(this.toggles[0], 0);
                }
            }
            this.checkRedDot();
        } else {
            if (args && args[0]) {
                let tbl = GTable.getFacilityTblById(args[0]);
                let tag = this.getTag(tbl.Type);
                this.toggles[tag].isChecked = true;
                this.onToggleEvent(this.toggles[tag], tag);

                this.guideId = args[0];
                let child = this.containerNode.getChildByName(args[0].toString());
                if (child) child.getComponent(FacilityListItem).showGuidance();
            } else {

                let stocks = FacilityManager.s_instance.getFacilityStock();
                let map = [];
                this.redDotNodes.forEach(node => node.active = false);
                stocks.filter(id => BattleMapConfigHelper.s_instance.getFacilityMap(id) == null).forEach(id => {
                    let tbl = GTable.getFacilityTblById(id);
                    map.push(this.getTag(tbl.Type));
                })
                if (!new Array(0, 1, 2, 3).some((i) => {//有新建筑就切到新建筑页，否则第一页
                    let active = map.indexOf(i) > -1;
                    if (active) {
                        this.toggles[i].isChecked = true;
                        this.onToggleEvent(this.toggles[i], i);
                        return true
                    }
                    return false
                })) {
                    this.toggles[0].isChecked = true;
                    this.onToggleEvent(this.toggles[0], 0);
                }
            }
            this.checkRedDot();
        }
    }

    getRenderTbls() {
        if (GameDef.SystemInclude.serverSettlement) {
            let stock = GModel.facility.facilityStock;
            let workplace = GModel.facility.allBuildedFacility;
            this.facilityTbls.sort((a, b) => stock.indexOf(b.id) - stock.indexOf(a.id));
            const builded = this.facilityTbls.filter(tbl => workplace.indexOf(tbl.id) > -1);
            const canBuild = this.facilityTbls.filter(tbl => stock.indexOf(tbl.id) > -1);
            const lock = this.facilityTbls.filter(tbl => {
                const build = builded.map(tbl => tbl.id).indexOf(tbl.id) > -1;
                const stock = canBuild.map(tbl => tbl.id).indexOf(tbl.id) > -1;
                return !build && !stock;
            })
            const special: FacilityTbl[] = [];
            if (stock.indexOf(GameDef.FacilityId.Radar) > -1) {
                special.push(GTable.getFacilityTblById(GameDef.FacilityId.Radar));
            }
            const renderTbls = canBuild.concat(builded).concat(lock).concat(special);
            return renderTbls;
        } else {
            let stock = FacilityManager.s_instance.getFacilityStock();
            let workplace = FacilityManager.s_instance.getAllBuildingFacilityId();
            this.facilityTbls.sort((a, b) => stock.indexOf(b.id) - stock.indexOf(a.id));
            const builded = this.facilityTbls.filter(tbl => workplace.indexOf(tbl.id) > -1);
            const canBuild = this.facilityTbls.filter(tbl => stock.indexOf(tbl.id) > -1);
            const lock = this.facilityTbls.filter(tbl => {
                const build = builded.map(tbl => tbl.id).indexOf(tbl.id) > -1;
                const stock = canBuild.map(tbl => tbl.id).indexOf(tbl.id) > -1;
                return !build && !stock;
            })
            const special: FacilityTbl[] = [];
            if (stock.indexOf(GameDef.FacilityId.Radar) > -1) {
                special.push(GTable.getFacilityTblById(GameDef.FacilityId.Radar));
            }
            const renderTbls = canBuild.concat(builded).concat(lock).concat(special);
            return renderTbls;
        }
    }

    onToggleEvent(toggle: cc.Toggle, data) {
        if (GameDef.SystemInclude.serverSettlement) {
            Dispatcher.dispatchEvent(EventName.FacilityChangeTap);
            let pool = NodePoolManager.s_instance.getFacilityListNodePool();
            this.recoveryNode();
            if (!this.renderTbls) {
                this.renderTbls = this.getRenderTbls();
            }
            if (toggle.isChecked) {
                let result: Array<string> = []
                let scrollIndex = 0
                let stock = GModel.facility.facilityStock;
                let hasRadar = stock.indexOf(GameDef.FacilityId.Radar) > -1;
                for (let i = 0; i < this.renderTbls.length; ++i) {
                    let tbl = this.renderTbls[i];
                    if (hasRadar) {
                        if (tbl.Type == 6 && tbl.id !== GameDef.FacilityId.Radar) continue;
                    } else {
                        if (tbl.Type == 6) continue;
                    }
                    // const isUnderground = BattleMapConfigHelper.s_instance.getFacilityMap(tbl.id) != null;
                    // if (isUnderground) {
                    //     continue;
                    // }
                    // if (this.getTag(tbl.Type) == data && result.indexOf(tbl.Name) == -1) {
                    if (this.getTag(tbl.Type) == data) {
                        let node = pool.get();
                        node.name = tbl.id.toString();
                        node.getComponent(FacilityListItem).init(tbl.id);
                        this.containerNode.addChild(node);
                        result.push(tbl.Name);
                        if (this.guideId > 0 && this.guideId == tbl.id) {
                            scrollIndex = i;
                        }
                    }
                }

                this.ScrollView.scrollTo(cc.v2(0, 1), scrollIndex / this.renderTbls.length);
            }
        } else {
            Dispatcher.dispatchEvent(EventName.FacilityChangeTap);
            let pool = NodePoolManager.s_instance.getFacilityListNodePool();
            this.recoveryNode();
            if (!this.renderTbls) {
                this.renderTbls = this.getRenderTbls();
            }
            if (toggle.isChecked) {
                let result: Array<string> = []
                let scrollIndex = 0
                let stock = FacilityManager.s_instance.getFacilityStock();
                let hasRadar = stock.indexOf(GameDef.FacilityId.Radar) > -1;
                for (let i = 0; i < this.renderTbls.length; ++i) {
                    let tbl = this.renderTbls[i];
                    if (hasRadar) {
                        if (tbl.Type == 6 && tbl.id !== GameDef.FacilityId.Radar) continue;
                    } else {
                        if (tbl.Type == 6) continue;
                    }
                    // const isUnderground = BattleMapConfigHelper.s_instance.getFacilityMap(tbl.id) != null;
                    // if (isUnderground) {
                    //     continue;
                    // }
                    // if (this.getTag(tbl.Type) == data && result.indexOf(tbl.Name) == -1) {
                    if (this.getTag(tbl.Type) == data) {
                        let node = pool.get();
                        node.name = tbl.id.toString();
                        node.getComponent(FacilityListItem).init(tbl.id);
                        this.containerNode.addChild(node);
                        result.push(tbl.Name);
                        if (this.guideId > 0 && this.guideId == tbl.id) {
                            scrollIndex = i;
                        }
                    }
                }

                this.ScrollView.scrollTo(cc.v2(0, 1), scrollIndex / this.renderTbls.length);
            }
        }
    }

    onHide() {
        this.recoveryNode();
    }

    recoveryNode() {
        let pool = NodePoolManager.s_instance.getFacilityListNodePool();
        while (this.containerNode.childrenCount > 0) {
            pool.put(this.containerNode.children[0])
        };
    }

    @message([EventName.refFacilityEmployee, EventName.refFacilityStock])
    checkRedDot() {
        if (GameDef.SystemInclude.serverSettlement) {
            let stocks = GModel.facility.facilityStock;
            let map = [];
            this.redDotNodes.forEach(node => node.active = false);
            stocks.filter(id => BattleMapConfigHelper.s_instance.getFacilityMap(id) == null).forEach(id => {
                let tbl = GTable.getFacilityTblById(id);
                map.push(this.getTag(tbl.Type));
            })
            for (let i = 0; i < 4; ++i) {
                let active = map.indexOf(i) > -1;
                if (active) this.redDotNodes[i * 2].active = this.redDotNodes[i * 2 + 1].active = active;
            }
            for (let i = 0; i < 3; ++i) {
                let active = this.getRedDotVal(i);
                if (active) this.redDotNodes[i * 2].active = this.redDotNodes[i * 2 + 1].active = active;
            }
        } else {
            let stocks = FacilityManager.s_instance.getFacilityStock();
            let map = [];
            this.redDotNodes.forEach(node => node.active = false);
            stocks.filter(id => BattleMapConfigHelper.s_instance.getFacilityMap(id) == null).forEach(id => {
                let tbl = GTable.getFacilityTblById(id);
                map.push(this.getTag(tbl.Type));
            })
            for (let i = 0; i < 4; ++i) {
                let active = map.indexOf(i) > -1;
                if (active) this.redDotNodes[i * 2].active = this.redDotNodes[i * 2 + 1].active = active;
            }
            for (let i = 0; i < 3; ++i) {
                let active = this.getRedDotVal(i);
                if (active) this.redDotNodes[i * 2].active = this.redDotNodes[i * 2 + 1].active = active;
            }
        }
    }

    getRedDotVal(data) {
        if (GameDef.SystemInclude.serverSettlement) {
            let bol: boolean = false;
            for (let i = 0; i < this.renderTbls.length; ++i) {
                let tbl = this.renderTbls[i];
                if (tbl.Type == 6) continue;
                if (this.getTag(tbl.Type) == data) {
                    let uniqueId = GModel.facility.getEmployeeSlot(tbl.id);
                    if (uniqueId <= -1) {
                        bol = true;
                        break;
                    }
                }
            }
            return bol;
        } else {
            let bol: boolean = false;
            for (let i = 0; i < this.renderTbls.length; ++i) {
                let tbl = this.renderTbls[i];
                if (tbl.Type == 6) continue;
                if (this.getTag(tbl.Type) == data) {
                    let uniqueId = FacilityManager.s_instance.getEmployeeSlot(tbl.id);
                    if (uniqueId <= -1) {
                        bol = true;
                        break;
                    }
                }
            }
            return bol;
        }
    }

    private getTag(type: number) {
        if (type > 2 && type <= 6) {
            return 3;
        } else {
            return type;
        }
    }
}