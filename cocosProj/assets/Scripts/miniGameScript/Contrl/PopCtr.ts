
import { CLICKLOCK } from "../../Framework/Decorator";
import { PopConst } from "./PopConst";

const { ccclass } = cc._decorator;

declare global {
    const PopCtr: PopCtr
}

@ccclass
export default class PopCtr extends cc.Component {

    popList = []
    showList = []
    onLoad() {
        window["PopCtr"] = this;
    }
    openTimmer() {
        this.schedule(this.timmer, 1)
    }

    timmer() {

    }

    @CLICKLOCK(0.5)
    SettingHandle() {
        PanelCtr.open_eff(this[PopConst.Setting])
        this[PopConst.Setting].zIndex = 2
    }

    AddItemHandel(index) {
        // this[PopConst.AddItem].getComponent(AddItem).setDate(index)
        // this[PopConst.AddItem].zIndex = 2
        // PanelCtr.open_eff(this[PopConst.AddItem])
    }

    openGameOver() {
        if (this.checkShow()) {
            this.showList.push(this[PopConst.GameOver])
            return
        }
        PanelCtr.open_eff(this[PopConst.GameOver])
    }

    showDrawAward(cb?) {
        return
    }

    openTest() {
        cc.log(this[PopConst.Test])
        PanelCtr.open_eff(this[PopConst.Test])
    }

    openSpin() {
        PanelCtr.open_eff(this[PopConst.Spin])
    }

    @CLICKLOCK(0.5)
    CountryHandle() {
        PanelCtr.open_eff(this[PopConst.Country])
    }

    checkShow() {
        for (let index = 0; index < this.popList.length; index++) {
            const element = this.popList[index];
            if (element.active == true) {
                this.unschedule(this.openNextPop)
                this.schedule(this.openNextPop, 0.1)
                return true
            }
        }
        this.unschedule(this.openNextPop)
        return false
    }

    openNextPop() {
        if (this.showList.length > 0) {
            let isShow = false
            for (let index = 0; index < this.popList.length; index++) {
                const element = this.popList[index];
                if (element.active == true) {
                    isShow = true
                    return
                }
            }
            PanelCtr.open_eff(this.showList[0])
            this.showList.shift()
        } else {
            this.unschedule(this.openNextPop)
        }
    }
    
}