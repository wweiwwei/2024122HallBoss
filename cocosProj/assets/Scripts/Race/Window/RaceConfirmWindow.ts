import BaseWindow from "../../Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RaceConfirmWindow")
export default class RaceConfirmWindow extends BaseWindow {
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Label) header: cc.Label = null;
    @property(cc.Label) text: cc.Label = null;
    @property(cc.Node) PlayerContent: cc.Node = null;

    @property(cc.Button) cancelBtn: cc.Button = null;
    @property(cc.Button) confirmBtn: cc.Button = null;

    private cb_cancel: Function = null;
    private cb_confirm: Function = null;
    onShown(args: [options?: { title?: string, header?: string, text?: string, cb_cancel?: Function, cb_confirm?: Function }]) {
        if (args && args[0]) {
            let options = args[0]
            this.cb_cancel = options.cb_cancel
            this.cb_confirm = options.cb_confirm
            this.title.string = options.title || ''
            this.header.string = options.header || ''
            this.text.string = options.text || ''
        }
    }
    onHide() {
    }
    onCancelBtnClick() {
        if (this.cb_cancel) {
            this.cb_cancel()
        }
        this.onCloseBtnClicked(null, 'RaceConfirmWindow')
    }
    onConfirmBtnClick() {
        if (this.cb_confirm) {
            this.cb_confirm()
        }
        this.onCloseBtnClicked(null, 'RaceConfirmWindow')
    }
}