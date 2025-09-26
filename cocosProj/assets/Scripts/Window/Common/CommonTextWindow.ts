import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonTextWindow extends BaseWindow {

    @property(cc.Label)
    titleLabel: cc.Label = null

    @property(cc.Label)
    textLabel: cc.Label = null

    @property(cc.RichText)
    textRichText: cc.RichText = null

    private data: CommonTextWindowData;

    onShown(args: [CommonTextWindowData]) {
        this.data = args[0];
        this.titleLabel.string = this.data.title
        if (this.data.labelType === "Label") {
            this.textLabel.string = this.data.text
        } else if (this.data.labelType === "RichText") {
            this.textRichText.string = this.data.text
        }
    }

    onHide() {

    }

}

export type CommonTextWindowData = {
    title: string,
    text: string,
    labelType: "Label" | "RichText"
}
