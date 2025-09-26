import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import NetworkManager, { PeakArenaConfigResult, PeakArenaGroup } from "../../../Scripts/DataManager/NetworkManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import SaveDataHelper from "../../../Scripts/Helper/SaveData/SaveDataHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import DateTool from "../../../Scripts/Utils/DateTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/PeakArena/PeakArenaPrepareWindow")
export default class PeakArenaPrepareWindow extends BaseWindow {
    @property(cc.Node) registerwait: cc.Node = null;
    @property(cc.Label) registerwaittime: cc.Label = null;
    @property(cc.Node) register: cc.Node = null;
    @property(cc.Label) registertime: cc.Label = null;
    @property(cc.Node) registerfinished: cc.Node = null;
    @property(cc.Label) registerfinishedtime: cc.Label = null;

    @property(cc.Node) newStar: cc.Node = null;
    @property(cc.Node) peak: cc.Node = null;

    private cur_state: 'wait' | 'register' | 'registered' | '' = ''
    private end_time: number = -1;
    onShown(args: [PeakArenaConfigResult]) {
        this.updateState(args[0])
        this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER)
    }
    refState() {
        NetworkManager.request('peakarena/state', {}).then((data) => {
            this.updateState(data)
        })
    }
    updateState(result: PeakArenaConfigResult) {
        this.registerwait.active = false
        this.register.active = false
        this.registerfinished.active = false
        if (result.state === 'register') {
            if (result.hasRegistered) {
                this.registerfinished.active = true
                this.cur_state = 'registered'
            } else {
                this.register.active = true
                this.cur_state = 'register'
            }
            this.end_time = result.endTime
            this.newStar.active = result.group === PeakArenaGroup.NewStar
            this.peak.active = result.group === PeakArenaGroup.Peak
        } else if (result.state === 'wait') {
            this.registerwait.active = true
            this.cur_state = 'wait'
            this.end_time = result.endTime
            this.newStar.active = false
            this.peak.active = false
        }
    }
    updateTime() {
        if (this.cur_state === 'wait' || this.cur_state === 'register' || this.cur_state === 'registered') {
            let timeLbl = this.cur_state === 'wait' ? this.registerwaittime : (this.cur_state === 'register' ? this.registertime : this.registerfinishedtime)
            const now = GameDataManager.s_instance.getPerformTime();
            if (this.end_time > now) {
                let time = DateTool.getHHMMSS(this.end_time - now)
                timeLbl.string = `${time.hourEx}     ${time.minuteEx}     ${time.secondEx}`
            } else {
                timeLbl.string = `00     00     00`
                if (this.cur_state === 'wait') {
                    this.refState()
                }
            }
        }
    }
    onHandlerClick() {
        WindowHelper.s_instance.openWnd("EmployeeSelectedWindow", null, [
            {
                defaultUids: [],
                selectedCallback: (uids: number[]) => {
                    if (uids.length > 0) {
                        return new Promise((resolve, reject) => {
                            SaveDataHelper.s_instance.waiteSave().then(() => {
                                NetworkManager.request('peakarena/register', { uids: uids }).then(() => {
                                    ToastHelper.showTip('报名成功!!!');
                                    this.refState()
                                    resolve({ closeWindow: true })
                                })
                            })
                        })
                    }
                }
            }]);
    }
    onHide() {
    }
    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["peak"]);
    }
}