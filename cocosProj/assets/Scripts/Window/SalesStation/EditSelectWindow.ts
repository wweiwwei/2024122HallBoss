import SoundTool from "../../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";

const { ccclass, menu, property } = cc._decorator
@ccclass
@menu("Window/SalesStation/EditSelectWindow")
export default class EditSelectWindow extends BaseWindow {
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Animation) finishAnim: cc.Animation = null;

    /**
     * @param args args[0]:id args[1]:占地面积 args[2]:是否移动
     */
    private callback: Function = null;
    onShown(args: [callback: Function]) {
        this.callback = args[0]
        this.finishAnim.on(cc.Animation.EventType.FINISHED, () => {
            SoundTool.resumeMusic();
        })
    }
    onHide() {
    }

    onHandlerBtnClicked(_: never, data: string) {
        this.onCloseBtnClicked(null, 'EditSelectWindow')
        if (this.callback && data) {
            this.callback(data)
        }
    }
}