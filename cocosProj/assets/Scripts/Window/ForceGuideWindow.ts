import EventName from "../../Scripts/Config/EventName";
import ForceGuideManager from "../../Scripts/DataManager/ForceGuideManager";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ForceGuideManorManager from "../DataManager/ForceGuideManorManager";
import { ForceGuideTbl } from "../tblDataManager/ForceGuideTbl";
import { ManorForceGuideTbl } from "../tblDataManager/ManorForceGuideTbl";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ForceGuideWindow")
export default class ForceGuideWindow extends BaseWindow {

    @property(cc.Node)
    MaskNode: cc.Node = null;

    @property(cc.Node)
    PointNode: cc.Node = null;

    @property(cc.Node)
    TipNode: cc.Node = null;

    @property(cc.Label)
    tipLabel: cc.Label = null;

    // @property(cc.Graphics)
    // graphic:cc.Graphics = null;
    private timer = 0;
    private closing = false;

    onShown(args?: any[]) {
        this.node.zIndex = 100;
        this.refForceGuide();
        this.PointNode.active = false;
        this.TipNode.active = false;
        this.MaskNode.active = false;
    }

    protected start(): void {
        let tbl: ForceGuideTbl | ManorForceGuideTbl = null
        tbl = ForceGuideManager.s_instance.getGuideTbl();
        if (WindowHelper.s_instance.isNowScene('MainScene')) {
            tbl = ForceGuideManager.s_instance.getGuideTbl();
        } else if (WindowHelper.s_instance.isNowScene('Manor')) {
            tbl = ForceGuideManorManager.s_instance.getGuideTbl();
        }
        if (tbl && tbl.SpecialDeal && tbl.SpecialDeal === "ClickEvent") {
            this.node.on(cc.Node.EventType.TOUCH_END, () => {
                Dispatcher.dispatchEvent(EventName.forceGuideAreaClick);
            }, this);
        }
    }

    onHide() {

    }

    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc()
        }
    }

    popDown(closeFunc: Function) {
        if (closeFunc) closeFunc();
    }

    @message(EventName.refForceGuide)
    refForceGuide() {

    }

    update(dt) {
        if (this.closing) return;
        if (WindowHelper.s_instance.isNowScene('MainScene')) {
            this.updateMainScene(dt)
        } else if (WindowHelper.s_instance.isNowScene('Manor')) {
            this.updateManor(dt)
        }
    }
    updateMainScene(dt: number) {
        if (!ForceGuideManager.s_instance.isGuiding()) {
            this.closing = true;
            WindowHelper.s_instance.closeWnd(WindowName.ForceGuide);
            return;
        }
        const tbl = ForceGuideManager.s_instance.getGuideTbl();
        const node = ForceGuideManager.s_instance.getFocusNode();
        if (!node || !node.active) return;
        const hide = tbl.HideGuide;
        const dialogue = cc.find("Canvas/DialogWindow");
        const normalWait = tbl.SpecialDeal === "WaitOnlyGuideWindowCanOpen" && !WindowHelper.s_instance.isOnlyForceGuideWindow();
        const specialWait = tbl.SpecialDeal === "WaitMakeWindowCanOpen" && !WindowHelper.s_instance.isOnlyForceGuideWindowAndMakeWindow();
        if (hide || dialogue || normalWait || specialWait) {
            this.PointNode.active = false;
            this.TipNode.active = false;
            this.MaskNode.active = false;
            return;
        }
        this.timer += dt;
        if (this.timer > 0.1) {
            this.PointNode.active = true;
            this.TipNode.active = true;
            this.MaskNode.active = true;
        }
        this.tipLabel.string = tbl.tip;
        const worldPos = node.convertToWorldSpaceAR(cc.v2());
        this.MaskNode.setPosition(this.node.convertToNodeSpaceAR(worldPos));
        this.MaskNode.x += tbl.xOffset;
        this.MaskNode.y += tbl.yOffset;
        this.MaskNode.width = node.width + 50;
        this.MaskNode.height = node.height + 50;
        this.PointNode.x = this.MaskNode.x + this.MaskNode.width / 2 - 30;
        this.PointNode.y = this.MaskNode.y + 40;
        if (tbl.TipInBottom) {
            this.TipNode.x = this.MaskNode.x + 240;
            this.TipNode.y = this.MaskNode.y - this.MaskNode.height - 280;
        } else {
            this.TipNode.x = this.MaskNode.x + 240;
            this.TipNode.y = this.MaskNode.y + this.MaskNode.height + 40;
        }
        if (this.MaskNode.x > 0) {
            this.TipNode.x = this.MaskNode.x + 240 - this.MaskNode.x;
        }
    }
    updateManor(dt: number) {
        if (!ForceGuideManorManager.s_instance.isGuiding()) {
            this.closing = true;
            WindowHelper.s_instance.closeWnd(WindowName.ForceGuide);
            return;
        }
        const tbl = ForceGuideManorManager.s_instance.getGuideTbl();
        const node = ForceGuideManorManager.s_instance.getFocusNode();
        if (!node || !node.active) return;
        const hide = tbl.HideGuide;
        const dialogue = cc.find("Canvas/DialogWindow");
        if (hide || dialogue) {
            this.PointNode.active = false;
            this.TipNode.active = false;
            this.MaskNode.active = false;
            return;
        }
        this.timer += dt;
        if (this.timer > 0.1) {
            this.PointNode.active = true;
            this.TipNode.active = true;
            this.MaskNode.active = true;
        }
        this.tipLabel.string = tbl.tip;
        const worldPos = node.convertToWorldSpaceAR(cc.v2());
        this.MaskNode.setPosition(this.node.convertToNodeSpaceAR(worldPos));
        this.MaskNode.x += tbl.xOffset;
        this.MaskNode.y += tbl.yOffset;
        this.MaskNode.width = node.width + 50;
        this.MaskNode.height = node.height + 50;
        this.PointNode.x = this.MaskNode.x + this.MaskNode.width / 2 - 30;
        this.PointNode.y = this.MaskNode.y + 40;
        if (tbl.TipInBottom) {
            this.TipNode.x = this.MaskNode.x + 240;
            this.TipNode.y = this.MaskNode.y - this.MaskNode.height - 280;
        } else {
            this.TipNode.x = this.MaskNode.x + 240;
            this.TipNode.y = this.MaskNode.y + this.MaskNode.height + 40;
        }
        if (this.MaskNode.x > 0) {
            this.TipNode.x = this.MaskNode.x + 240 - this.MaskNode.x;
        }
    }
    releaseOnDestroy() {
        this.unscheduleAllCallbacks();
    }

}