import GodItem from "../../Scripts/Components/UI/God/GodItem";
import GodListItem from "../../Scripts/Components/UI/God/GodListItem";
import EventName from "../../Scripts/Config/EventName";
import { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { StatueItemTbl } from "../../Scripts/tblDataManager/StatueItemTbl";
import { StatueUpLevelTbl } from "../../Scripts/tblDataManager/StatueUpLevelTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/UpgodWindow")
export default class UpgodWindow extends BaseWindow {
    @property(cc.Node) godShowNode: cc.Node = null;
    @property(cc.Label) titleName: cc.Label = null;
    @property(cc.Label) propertyLabel: cc.Label = null;
    @property(cc.Label) propertyNumberLabel: cc.Label = null;
    @property(cc.Label) desLabel: cc.Label = null;
    @property(cc.Node) levelParent: cc.Node = null;
    @property(cc.Prefab) levelPrefab: cc.Prefab = null;
    @property(cc.Node) levelNode: cc.Node = null;
    @property(cc.Node) upgradeButton: cc.Node = null;
    @property(cc.Label) lockLabel: cc.Label = null;
    private index: number = null;
    private expData: EmployeeExp = null;
    private statueItemAllTbl: StatueItemTbl[] = [];
    private statueItemUpdateAllTbl: StatueUpLevelTbl[] = [];
    private godListData: number[] = null;
    private statueItemUpdateTbl: StatueUpLevelTbl = null;
    onShown(args?: any[]) {
        this.showUi(args);
    }

    onHide() {

    }

    showUi(args?: any[]) {
        this.expData = args[0];
        this.index = args[1];
        this.statueItemAllTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl());
        //数据
        this.godListData = this.expData.getGodList()[this.index];
        // 神像展示
        this.godShowNode.getChildByName("GodListItem").getComponent(GodListItem).init(this.godListData[0], this.godListData[1]);
        let statueItemTbl = this.statueItemAllTbl.filter(m => m.id == this.godListData[0])[0];

        this.titleName.string = statueItemTbl.Name;
        this.propertyNumberLabel.string = statueItemTbl.ValueType == 0 ? `+${statueItemTbl.BuffValue[this.godListData[1] - 1]}` : `+${statueItemTbl.BuffValue[this.godListData[1] - 1] / 100}%`;
        this.propertyLabel.string = statueItemTbl.BuffDescription;
        this.desLabel.string = statueItemTbl.Products;

        // 奖励
        if (this.godListData[1] < 20) {
            this.levelNode.active = true;
            this.statueItemUpdateAllTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueUpLevelTbl());
            this.statueItemUpdateTbl = this.statueItemUpdateAllTbl.filter(m => m.level == this.godListData[1] + 1)[0];

            var newItems = this.statueItemUpdateTbl[`upgradeItems_1`];
            for (let i = 1; i < 4; i++) {
                if (!this.statueItemUpdateTbl[`upgradeItems_${i + 1}`].includes(NaN)) {
                    newItems = this.statueItemUpdateTbl[`upgradeItems_${i + 1}`].concat(newItems);
                }
            }
            this.levelParent.removeAllChildren();
            for (let i = 0; i < newItems.length; i += 2) {
                let _levelNode = cc.instantiate(this.levelPrefab);
                _levelNode.parent = this.levelParent;
                _levelNode.getComponent(GodItem).init(null, null, null, [this.godListData[0], newItems[i], newItems[i + 1], this.godListData[1] == newItems[i]]);
            }
        } else {
            this.levelNode.active = false;
        }

        // 判断是否可以制作和升级该幸运物
        let godLevel = GodManager.s_instance.get("godLevel");
        if (godLevel >= statueItemTbl.unlockLevel) {
            // 已经解锁了
            this.lockLabel.node.active = false;
            this.upgradeButton.active = true;
        } else {
            // 未解锁了
            this.lockLabel.string = LanguageTool.paramAppend("gkey_4612", [statueItemTbl.unlockLevel.toString()])
            this.lockLabel.node.active = true;
            this.upgradeButton.active = false;
        }
    }

    /**
     * 卸载神像
     */
    @CLICKLOCK(1, false)
    unloadGodHandle() {
        GodManager.s_instance.delEmpStatueData(this.godListData[0], this.godListData[1], this.expData.getUniqueId());
        this.expData.setGodList(this.index, [0, 0]);
        Dispatcher.dispatchEvent(EventName.updateEmgod);
        WindowHelper.s_instance.closeWnd(WindowName.UpgodWindow);
    }

    /**
     * 升级
     */
    @CLICKLOCK(1, false)
    upLevelGodHandle() {
        if (this.godListData[1] >= 20) return; // 滿級了
        var newItems = this.statueItemUpdateTbl[`upgradeItems_1`];
        for (let i = 1; i < 4; i++) {
            if (!this.statueItemUpdateTbl[`upgradeItems_${i + 1}`].includes(NaN)) {
                newItems = this.statueItemUpdateTbl[`upgradeItems_${i + 1}`].concat(newItems);
            }
        }
        let isUpLevel = true;
        for (let i = 0; i < newItems.length; i += 2) {
            if (this.godListData[1] == newItems[i]) {
                if (GodManager.s_instance.getStatueDataCount(this.godListData[0], newItems[i]) + 1 < newItems[i + 1]) {
                    isUpLevel = false;
                }
            } else if (GodManager.s_instance.getStatueDataCount(this.godListData[0], newItems[i]) < newItems[i + 1]) {
                isUpLevel = false;
            }
        }
        // 判斷材料夠不狗
        if (isUpLevel) {
            // 可以升級
            let _newLevel = GodManager.s_instance.updateStatueDataLevel(this.godListData[0], this.godListData[1], newItems, this.expData.getUniqueId())
            this.expData.setGodList(this.index, [this.godListData[0], _newLevel]);
            this.showUi([this.expData, this.index]);
            Dispatcher.dispatchEvent(EventName.updateEmgod);
            WindowHelper.s_instance.openWnd("SuceessGodWindow", () => { }, [this.godListData[0], this.godListData[1]]);
        } else {
            ToastHelper.showToast(MultilingualAllCode.GameDef.GodStrings.tips_7);
        }
    }

}



