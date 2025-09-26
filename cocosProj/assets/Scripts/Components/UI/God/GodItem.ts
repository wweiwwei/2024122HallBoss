import EventName from "../../../Config/EventName";
import { EmployeeExp } from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import GodManager from "../../../DataManager/GodManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { EmployeeStatueSlotTbl } from "../../../tblDataManager/EmployeeStatueSlotTbl";
import GodListItem from "./GodListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GodItem extends BaseComp {
    @property(cc.Node) godNode: cc.Node = null; // 神像已经添加了
    @property(cc.Node) lockNode: cc.Node = null; // 神像未解锁
    @property(cc.Node) isGodNode: cc.Node = null; // 神像未添加
    @property(cc.Node) chooseNode: cc.Node = null; // 神像选择
    @property(cc.Node) showLabelNode: cc.Node = null; // 升級時候用到的

    private index: number = null;
    private expData: EmployeeExp = null;
    private statueSlotTbl: EmployeeStatueSlotTbl[] = [];
    private statueData: [number, number, number, boolean?] = null;
    init(index: number, expData: EmployeeExp, statueSlotTbl: EmployeeStatueSlotTbl[], statueData: [number, number, number, boolean?] = null) {
        this.index = index;
        this.expData = expData;
        this.statueSlotTbl = statueSlotTbl;
        this.statueData = statueData;

        this.godNode.active = false;
        this.lockNode.active = false;
        this.isGodNode.active = false;
        this.chooseNode.active = false;
        this.showLabelNode.active = false;
        this.godNode.getChildByName("name").active = true;
        this.node.getChildByName("bg").active = true;

        let godData = null;

        if (this.expData) {
            godData = this.expData.getGodList()[this.index];
        } else if (statueData) {
            godData = statueData;
            let count = GodManager.s_instance.getStatueDataCount(godData[0], godData[1]);
            if (godData[3]) {
                count += 1;
            }
            this.godNode.getChildByName("name").active = false;
            this.showLabelNode.active = true;
            this.showLabelNode.getComponent(cc.Label).string = `${count}/${godData[2]}`
            if (count >= godData[2]) {
                // 颜色
                this.showLabelNode.color = new cc.Color().fromHEX("#4E4231");
            } else {
                this.showLabelNode.color = new cc.Color().fromHEX("#FF0000");
            }
            this.node.getChildByName("bg").active = false;
        }

        if (godData) {
            if (godData[0] == 0) {
                this.isGodNode.active = true;
                this.isGodNode.getChildByName("name").getComponent(cc.Label).string = `${MultilingualAllCode.GameDef.GodStrings.tips_2}`;
            } else {
                this.godNode.active = true;
                this.godNode.getComponent(GodListItem).init(godData[0], godData[1]);
            }
        } else {
            this.lockNode.active = true;
            this.lockNode.getChildByName("lockTIps").getComponent(cc.Label).string = `${MultilingualAllCode.GameDef.GodStrings.tips_10} ??value1==${this.statueSlotTbl[this.index].unlockLv}`;
        }
    }

    @message(EventName.GodItemChoose)
    hideChoose() {
        if (!this.expData) return;
        this.chooseNode.active = false;
    }

    // 准备神像
    @message(EventName.GodItemSet)
    setGodData(godData: number[]) {
        if (!this.expData) return;
        if (this.chooseNode.active) {
            //  相同属性不可以上
            let godListData = this.expData.getGodList();
            for (let i = 0; i < godListData.length; i++) {
                if (godListData[i][0] == godData[0] && i != this.index) {
                    // 相同属性
                    ToastHelper.showToast(`${MultilingualAllCode.GameDef.GodStrings.tips_1}`);
                    Dispatcher.dispatchEvent(EventName.chooseHide);
                    return;
                }
            }

            // 当前选择的坑位
            GodManager.s_instance.delEmpStatueData(godListData[this.index][0], godListData[this.index][1], this.expData.getUniqueId());
            GodManager.s_instance.setEmpStatueData(godData[0], godData[1], this.expData.getUniqueId());

            this.expData.setGodList(this.index, godData);
            console.log(godData, this.expData.getGodList()[this.index]);
            this.godNode.active = true;
            this.isGodNode.active = false;
            this.godNode.getComponent(GodListItem).init(godData[0], godData[1]);
            Dispatcher.dispatchEvent(EventName.ShowGodTips);
        }
    }

    // 添加神像
    @CLICKLOCK(1, false)
    onClickBtn(e, c) {
        if (this.expData) {
            let clickNum = Number(c);
            console.log("onclick", Number(c));
            if (clickNum == 1) {
                if (!this.chooseNode.active) {
                    // 未添加
                    Dispatcher.dispatchEvent(EventName.ShowStatueChoose, [this.index]);
                    Dispatcher.dispatchEvent(EventName.GodItemChoose);
                    this.chooseNode.active = true;
                } else {
                    Dispatcher.dispatchEvent(EventName.HideStatueChoose);
                    Dispatcher.dispatchEvent(EventName.GodItemChoose);
                }
            } else if (clickNum == 2) {
                // 已经添加
                Dispatcher.dispatchEvent(EventName.HideStatueChoose);
                Dispatcher.dispatchEvent(EventName.GodItemChoose);
                this.chooseNode.active = true;
                Dispatcher.dispatchEvent(EventName.ShowGodTips);
                // 打开升级卸载弹窗
                WindowHelper.s_instance.openWnd("UpgodWindow", () => { }, [this.expData, this.index]);
            } else if (clickNum == 3) {
                Dispatcher.dispatchEvent(EventName.HideStatueChoose);
                // 未解锁
                ToastHelper.showToast(`${MultilingualAllCode.GameDef.GodStrings.tips_3}`);
            }
        } else if (this.statueData) {
            // 判断是否可以制作和升级该幸运物
            let godLevel = GodManager.s_instance.get("godLevel");
            const statueItemTbl = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(this.statueData[0]);
            if (godLevel >= statueItemTbl.unlockLevel) {
                // 已经解锁了
                WindowHelper.s_instance.openWnd("BatchUpGodWindow", () => { }, [this.statueData[0], godLevel >= statueItemTbl.unlockLevel]);
            } else {
                // 未解锁了
                ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text1, [statueItemTbl.unlockLevel.toString()]));
            }

        }

    }



}
