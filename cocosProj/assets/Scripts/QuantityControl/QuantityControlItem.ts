import EventName from "../Config/EventName";
import GameDataManager from "../DataManager/GameDataManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BaseComp from "../Framework/UI/BaseComp";
import numToString from "../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class QuantityControlItem extends BaseComp {

    @property(cc.Label) minLabel: cc.Label = null;
    @property(cc.Label) maxLabel: cc.Label = null;
    @property(cc.Label) curLabel: cc.Label = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.ProgressBar) pro: cc.ProgressBar = null;
    @property(cc.Slider) btnSlide: cc.Slider = null;

    private idIndex: number = 0
    private minNumber = 0;
    private maxNumber = 0;
    private curNumber = 0;
    // private oneTime = 0;
    // private tbl: any = null

    init(info: { id: number, index: number, min: number, max: number, isMax: boolean }) {
        console.log("info =", info)
        this.idIndex = info.index
        this.minNumber = info.min
        this.maxNumber = info.max
        this.curNumber = this.maxNumber;
        this.minLabel.string = numToString.s_instance.getNumString(this.minNumber);
        this.maxLabel.string = numToString.s_instance.getNumString(this.maxNumber);
        this.curLabel.string = numToString.s_instance.getNumString(this.curNumber);
        let MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(info.id)
        this.nameLabel.string = MaterialTbl.Name
        this.proFunction()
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
        // if (this.oneTime !== 0) {
        //     let _slotLevel = PlayerManager.s_instance.getSlotLevel();
        //     this.timetip.string = `${MultilingualAllCode.QuantityControlWindow.text1} ??value1==${DateTool.formatToDDHHMMSS(Math.floor(this.oneTime * Math.ceil(this.curNumber / _slotLevel)))}`
        // }
        Dispatcher.dispatchEvent(EventName.QuantityControlSynchronizeData, [{ index: this.idIndex, curNum: this.curNumber }])
    }

}
