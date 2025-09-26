import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/SalesStation/SalesStationHangupInfoWindow")
export default class SalesStationHangupInfoWindow extends BaseWindow {

    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) title: cc.Label = null;
    @property(cc.RichText) text: cc.RichText = null;

    onShown(args?: [{ text: string, title?: string }]) {
        if (args[0]?.title) {
            console.log("args[0]?.title =", args[0]?.title)
            this.title.string = args[0]?.title
        }
        if (args[0]?.text) {
            this.text.string = args[0]?.text
            console.log("args[0]?.text =", args[0]?.text)
        }
    }
    onHide() {
    }
    initOnLoad(): void {
    }
}
