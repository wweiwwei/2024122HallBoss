import EventName from "../../Config/EventName";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class Tip extends BaseComp {
    @property(cc.RichText)
    text: cc.RichText = null;

    initOnLoad() {
        this.node.getComponent(cc.Animation).on("stop", () => {
            this.node.destroy();
        })
    }

    setData(text: string) {
        this.text.string = "<outline color=black width=3>" + text + "</outline>";
    }

    @message(EventName.closeExchangeWnd)
    onBtnClick() {
        if (this.node) {
            this.node.destroy();
        }
    }
}