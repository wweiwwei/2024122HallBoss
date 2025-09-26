import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/TestWindow")
export default class TestWindow extends BaseWindow {
    @property(cc.Label) logText: cc.Label = null;
    @property(cc.Label) refreshId: cc.Label = null;
    @property(cc.Label) gameLogicTime: cc.Label = null;
    @property(cc.Label) localTime: cc.Label = null;
    @property(cc.Label) schedule5s: cc.Label = null;
    @property(cc.Label) interval5s: cc.Label = null;

    private refreshCount: number = 0;
    private updatetime: number = 0;
    private intervaltime: number = 0;
    private timer: number = null;
    onShown() {
        this.schedule(this.update5, 5, cc.macro.REPEAT_FOREVER)
        this.timer = setInterval(this.interval5.bind(this), 5000)
    }
    interval5() {
        this.intervaltime++;
        this.interval5s.string = 'interval 5s: ' + this.intervaltime.toString()
    }
    update5() {
        this.updatetime++;
        this.schedule5s.string = 'schedule 5s: ' + this.updatetime.toString()
    }
    update(dt: number): void {
        this.refreshCount++;
        this.refreshId.string = 'update:' + this.refreshCount.toString()

        let now = GameDataManager.s_instance.getPerformTime();
        let now_date = new Date(now)
        let now_date_string = `${now_date.getFullYear()}.${now_date.getMonth() + 1}.${now_date.getDate()}.${now_date.getHours()}.${now_date.getMinutes()}.${now_date.getSeconds()}`
        this.gameLogicTime.string = '逻辑时间:' + now_date_string

        let localtime = new Date()
        let localtime_string = `${localtime.getFullYear()}.${localtime.getMonth() + 1}.${localtime.getDate()}.${localtime.getHours()}.${localtime.getMinutes()}.${localtime.getSeconds()}`
        this.localTime.string = '本地时间:' + localtime_string
    }
    onHide() {
        clearInterval(this.timer)
    }
}