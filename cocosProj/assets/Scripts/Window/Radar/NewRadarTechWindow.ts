import EventName from "../../../Scripts/Config/EventName";
import RadarManager from "../../../Scripts/DataManager/Radar/RadarManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";
import GameDataManager from "../../DataManager/GameDataManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import GameActivityHelper from "../../DataManager/Pack/GameActivityHelper";
import NewRadarManager from "../../DataManager/Radar/NewRadarManager";
import ArrayTool from "../../Utils/ArrayTool";
import { GameConfigTbl } from "../../tblDataManager/GameConfigTbl";
import { RadarTechBuffTbl } from "../../tblDataManager/RadarTechBuffTbl";
import { RadarTechTbl } from "../../tblDataManager/RadarTechTbl";
import RadarMissionItem from "./RadarMissionItem";

const { ccclass, menu, property } = cc._decorator;

@ccclass
@menu("Window/NewRadarTechWindow")
export default class NewRadarTechWindow extends BaseWindow {

    @property(cc.Label) techName: cc.Label = null
    @property(cc.Label) techTips: cc.Label = null
    // @property(cc.Label) depleteLabel: cc.Label = null//消耗
    // @property(cc.Label) tech6Label: cc.Label[] = []

    @property(cc.Node) addNode: cc.Node = null
    @property(cc.Sprite) requireSp1: cc.Sprite = null
    @property(cc.Sprite) requireSp2: cc.Sprite = null
    @property(cc.Label) requireLabel1: cc.Label = null
    @property(cc.Label) requireLabel2: cc.Label = null

    @property(cc.Button) updateLvBtn: cc.Button = null

    // private tech6HideNode: cc.Node[] = []
    private touchIndex = 1

    // @message([EventName.RadarTechUpdate])
    initTechIcon() {//初始化雷达图标
        this.requireSp2.node.parent.active = false
        this.addNode.active = false
        let tbls: RadarTechBuffTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarTechBuffTbl())

        let tbls2 = tbls.filter(tbl => { return tbl.techId == 121000 + this.touchIndex })
        let lv = NewRadarManager.s_instance.getData().techLv
        let techTbl: RadarTechTbl = GameDataManager.s_instance.getConfigPool().getRadarTechTblById(tbls2[lv[this.touchIndex - 1]].techId)
        this.techName.string = techTbl.name
        this.techTips.string = tbls2[lv[this.touchIndex - 1]].desc

        const items = ItemDataHelper.formatItemsFromList(tbls2[lv[this.touchIndex - 1]].require);
        if (items.length > 1) {
            this.addNode.active = true
            this.requireSp2.node.parent.active = true
            this.requireLabel2.string = items[1].count.toString()
        }
        this.requireLabel1.string = items[0].count.toString()

        if (!this.isUpdateLavel().bool) {
            this.updateLvBtn.interactable = false
        }
        else {
            this.updateLvBtn.interactable = true
        }
    }

    onShown(args?: any[]) {
        // this.tech6Label.forEach(element => {
        //     this.tech6HideNode.push(element.node.getChildByName("hide"))
        // });
        // let techTbls: RadarTechTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarTechTbl())
        // techTbls.forEach((element, i) => {
        // this.tech6Label[i].string = element.name
        // });
        this.initTechIcon()

        this.onTech(null, "1")
    }

    onHide() {

    }

    openRuleWindow() {
        // WindowHelper.s_instance.openWnd("CommonRule", null, ["radar"]);
        WindowHelper.s_instance.openWnd("TechBuffOverviewWindow")
    }

    onTech(even, data: string) {
        let index = Number(data)
        this.touchIndex = index
        this.initTechIcon()
    }

    isUpdateLavel() {
        let b = []
        let tbls: RadarTechBuffTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarTechBuffTbl())
        let tbls2 = tbls.filter(tbl => { return tbl.techId == 121000 + this.touchIndex })
        let lv = NewRadarManager.s_instance.getData().techLv
        const items = ItemDataHelper.formatItemsFromList(tbls2[lv[this.touchIndex - 1]].require);
        items.forEach(item => {
            let integration = KnapsackManager.s_instance.getGoodsById(
                items[0].id
            );
            if (integration >= item.count) {
                b.push(true)
            }
            else {
                b.push(false)
            }
        });
        console.log("items =", items)
        console.log("b =", b)
        if (b.length > 0 && b.every(e => { return e })) {
            // items.forEach(item => {
            //     KnapsackManager.s_instance.subGoods(item.id, item.count);
            // });
            return { bool: true, item: items }
        }
        return { bool: false, item: null }
    }

    onUpdateLevel() {
        let info = this.isUpdateLavel()
        if (info.bool) {
            info.item.forEach(item => {
                KnapsackManager.s_instance.subGoods(item.id, item.count);
            });
            NewRadarManager.s_instance.updateTechLv(this.touchIndex - 1)
            this.initTechIcon()
        }
    }
}