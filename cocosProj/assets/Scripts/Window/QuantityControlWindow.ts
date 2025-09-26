import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import numToString from "../../Scripts/Utils/numToString";
import EventName from "../Config/EventName";
import QuantityControlItem from "../QuantityControl/QuantityControlItem";
import WindowName from "./WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class QuantityControlWindow extends BaseWindow {
    @property(cc.Label) minLabel: cc.Label = null;
    @property(cc.Label) maxLabel: cc.Label = null;
    @property(cc.Label) curLabel: cc.Label = null;
    @property(cc.Label) tipLabel: cc.Label = null;
    @property(cc.ProgressBar) pro: cc.ProgressBar = null;
    @property(cc.Slider) btnSlide: cc.Slider = null;
    @property(cc.Label) timetip: cc.Label = null;

    @property(cc.Layout) layout: cc.Layout = null
    @property(cc.Prefab) itemPrefab: cc.Prefab = null
    private cb: Function = null;
    private minNumber = 0;
    private maxNumber = 0;
    private curNumber = 0;
    private oneTime = 0;

    private itemArr: cc.Node[] = []
    private itemDataArr: Array<this['state']> = []
    private curNumberArr: Array<number> = []
    state:
        { id: number, index: number, min: number, max: number, isMax: boolean }

    onShown(args?: any[]) {
        if ("multiple" == args[0]) {//适配多个 
            for (let i = 0; i < this.layout.node.children.length; i++) {
                const element = this.layout.node.children[i];
                element.destroy()
            }
            this.itemDataArr = args[1]
            console.log("this.itemDataArr =", this.itemDataArr)
            this.cb = args[2];
            this.multipleFunc(this.itemDataArr.length)
            return
        }
        this.minNumber = args[0];
        this.maxNumber = args[1];
        this.cb = args[2];
        if (args[3]) {//下提示
            this.tipLabel.string = String(args[3])
        }
        if (args[4]) {//请设置
            this.oneTime = args[4]
            this.timetip.node.active = true;
        }
        this.curNumber = this.maxNumber;
        this.minLabel.string = numToString.s_instance.getNumString(this.minNumber);
        this.maxLabel.string = numToString.s_instance.getNumString(this.maxNumber);
        this.curLabel.string = numToString.s_instance.getNumString(this.curNumber);
        if (args[5])
            this.btnSlide.progress = 1;
        else
            this.btnSlide.progress = 0;
        this.pro.progress = this.btnSlide.progress;
        this.proFunction()
    }

    multipleFunc(length: number) {
        for (let i = 0; i < length; i++) {
            if (this.itemDataArr[i].isMax)
                this.curNumberArr[i] = this.itemDataArr[i].max
            else
                this.curNumberArr[i] = 0
            let node: cc.Node = cc.instantiate(this.itemPrefab)
            node.setParent(this.layout.node)
            console.log("node testlog1=", node)
            console.log("node testlog2=", node.getComponent(QuantityControlItem))
            node.getComponent(QuantityControlItem).init(this.itemDataArr[i])
            this.itemArr.push(node)
            // node.active = false
        }
    }

    onHide() {

    }

    proFunction() {
        this.pro.progress = this.btnSlide.progress;
        // console.log("pro:", this.pro.progress);

        if (this.btnSlide.progress == 0) {
            this.curNumber = 1;
            this.curLabel.string = numToString.s_instance.getNumString(this.curNumber);
        } else if (this.btnSlide.progress < 1) {
            this.curNumber = Math.ceil(this.maxNumber * this.btnSlide.progress);
            this.curLabel.string = numToString.s_instance.getNumString(this.curNumber);
        } else if (this.btnSlide.progress >= 1) {
            this.curNumber = this.maxNumber;
            this.curLabel.string = numToString.s_instance.getNumString(this.curNumber);
        }
        if (this.oneTime !== 0) {
            let _slotLevel = PlayerManager.s_instance.getSlotLevel();
            this.timetip.string = `${MultilingualAllCode.QuantityControlWindow.text1} ??value1==${DateTool.formatToDDHHMMSS(Math.floor(this.oneTime * Math.ceil(this.curNumber / _slotLevel)))}`
        }
    }

    @CLICKLOCK(3)
    enterHanlde() {
        if (this.cb) {
            if (this.itemDataArr.length > 0) {
                let info: { id: number, count: number }[] = []
                for (let i = 0; i < this.itemDataArr.length; i++) {
                    info.push({ id: 0, count: 0 })
                    info[i].id = this.itemDataArr[i].id
                    info[i].count = this.curNumberArr[i]
                }
                this.cb(info);
            }
            else {
                this.cb(this.curNumber);
            }
        }
        WindowHelper.s_instance.closeWnd(WindowName.QuantityControlWindow);
    }

    @message(EventName.QuantityControlSynchronizeData)
    synchronizeData(data: any) {
        this.curNumberArr[data.index] = data.curNum
    }

}
