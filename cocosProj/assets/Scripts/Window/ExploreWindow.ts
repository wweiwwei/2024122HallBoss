import SelectEmployee from "../../Scripts/Components/Games/SelectEmployee";
import ExploreItem from "../../Scripts/Components/UI/Explore/ExploreItem";
import EventName from "../../Scripts/Config/EventName";
import ExploreManager, { EventMap } from "../../Scripts/DataManager/ExploreManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SDKManager from "../../Scripts/DataManager/SDKManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ToastHelper from "../Helper/ToastHelper";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/ExploreWindow")
export default class ExploreWindow extends BaseWindow {
    @property(cc.Prefab)
    exploreItem: cc.Prefab = null;

    @property(cc.Node)
    container: cc.Node = null;

    @property(cc.Node)
    SelectWindowContent: cc.Node = null;

    @property(cc.Node)
    BtnsContent: cc.Node = null;

    @property(cc.Node)
    FreeRefreshNode: cc.Node = null;

    @property(cc.Node)
    VideoRefreshNode: cc.Node = null;

    @property(cc.Label)
    FreeRefreshLabel: cc.Label = null;

    @property(cc.ScrollView)
    scrollView: cc.ScrollView = null;

    @property(cc.Node)
    adventureNotesBtn: cc.Node = null;

    @property([cc.SpriteFrame])
    retTagSpriteFrameList: cc.SpriteFrame[] = [];

    private selectWindow: SelectEmployee;
    onShown(args?: any[]) {
        this.showRed(true)

        this.refRefreshCount();

        this.scheduleOnce(() => {
            this.scrollEventsCallBack();
        }, 0.2)
    }

    onHide() {
    }

    @message(EventName.refExplore)
    refRefreshCount() {
        const freeRemain = ExploreManager.s_instance.getFreeRefreshTime();
        let bclear = PlayerManager.s_instance.isClearAd()
        if (freeRemain > 0) {
            this.FreeRefreshNode.active = true && !bclear;
            this.VideoRefreshNode.active = false && !bclear;
            this.FreeRefreshLabel.node.active = !bclear
            this.FreeRefreshLabel.string = freeRemain.toString()
        } else {
            this.FreeRefreshNode.active = false && !bclear;
            this.VideoRefreshNode.active = true && !bclear;
        }
    }

    onVideoRefreshCilcked() {
        let ret = ExploreManager.s_instance.hasRareExplore()
        if (ret.rare) {
            // let isClearAd = PlayerManager.s_instance.isClearAd()
            // if (isClearAd) {
            WindowHelper.s_instance.openWnd("ExploreConfirm", null, [() => { this.closeEmployeeSelect(null) }, ret.maxLv]);
        } else {
            let isClearAd = PlayerManager.s_instance.isClearAd()
            if (isClearAd) {
                ExploreManager.s_instance.refreshExplore();
                this.closeEmployeeSelect(null)
            }
            else {
                ToastHelper.showTip("gkey_6444")
            }
            // SDKManager.s_instance.showRewardVedio(() => {
            //     ExploreManager.s_instance.refreshExplore();
            //     this.closeEmployeeSelect(null)
            // }, null, "ExploreRefresh");
        }
    }

    onFreeRefreshClicked() {
        let ret = ExploreManager.s_instance.hasRareExplore()
        if (ret.rare) {
            WindowHelper.s_instance.openWnd("ExploreConfirm", null, [() => { this.closeEmployeeSelect(null) }, ret.maxLv]);
        } else {
            ExploreManager.s_instance.subFreeRefreshTime();
            ExploreManager.s_instance.refreshExplore();
            this.closeEmployeeSelect(null)
            this.refRefreshCount();
        }
    }

    @message(EventName.setExploreSelect)
    setEmployeeSelect(SelectWindow: cc.Node) {
        this.SelectWindowContent.addChild(SelectWindow);
        this.selectWindow = SelectWindow.getComponent(SelectEmployee);
    }

    @message(EventName.closeExploreSelect)
    closeEmployeeSelect(e: cc.Event) {
        if (this.selectWindow && this.selectWindow.node && this.selectWindow.node.children[0]) {
            this.selectWindow.popDown();
        }
    }
    @message(EventName.clearExploreSelect)
    clearEmployeeSelect() {
        if (this.selectWindow && this.selectWindow.node && this.selectWindow.node.children[0]) {
            this.selectWindow.closeWithoutAni();
        }
    }

    scrollEventsCallBack() {
        let viewRect = cc.rect(-this.scrollView.node.width / 2, -this.container.y - this.scrollView.node.height, this.scrollView.node.width, this.scrollView.node.height);
        for (let i = 0; i < this.container.children.length; i++) {
            const node = this.container.children[i];
            if (viewRect.intersects(node.getBoundingBox())) {
                node.opacity = 255;
            } else {
                node.opacity = 0;
            }
        }
    }

    creatorExploreItem(eventMap: EventMap, index: number) {
        if (this.container.children[index]) {
            let node = this.container.children[index]
            node.getComponent(ExploreItem).init(eventMap, index);
        }
        else {
            let node = cc.instantiate(this.exploreItem);
            node.getComponent(ExploreItem).init(eventMap, index);
            this.container.addChild(node);
        }
    }

    showRed(isShowItem: boolean = false) {
        let dataArr = ExploreManager.s_instance.getExploreEvent();
        let redDotOrExclamationPoint: number = -1;
        for (let i = 0; i < dataArr.length; ++i) {
            if (isShowItem)
                this.creatorExploreItem(dataArr[i], i)
            let info = ExploreManager.s_instance.getEventMapByIndex(i);

            if (info.noteList.length > 0) {
                if (ExploreManager.s_instance.checkRecvCondition(i)) {
                    redDotOrExclamationPoint = 1;
                }
                else {
                    if (redDotOrExclamationPoint == -1)
                        redDotOrExclamationPoint = 0;
                }
            }
        }

        let redtip: cc.Sprite = this.adventureNotesBtn.getChildByName("redTip").getComponent(cc.Sprite);
        if (redDotOrExclamationPoint == 1) {
            redtip.spriteFrame = this.retTagSpriteFrameList[0];
            this.adventureNotesBtn.opacity = 255;
        } else if (redDotOrExclamationPoint == 0) {
            redtip.spriteFrame = this.retTagSpriteFrameList[1];
            this.adventureNotesBtn.opacity = 255;
        }
        else {
            this.adventureNotesBtn.opacity = 0;
            redtip.spriteFrame = null;
        }
    }

    @message(EventName.refExploreItemBtn)
    updateAdventureNotesBtn() {
        this.showRed(false)
    }

    onNoteBtnClicked() {
        let ExploreWindow = cc.find("Canvas/ExploreWindow");
        if (ExploreWindow) {
            let node = ExploreWindow.children[0];
            if (node.name == "BlackBg") node = ExploreWindow.children[1];
            cc.tween(node)
                .to(0.16, { scale: 1.075 }, { easing: "sineInOut" })
                .to(0.12, { scale: 0 }, { easing: "sineInOut" })
                .call(() => {
                    ExploreWindow.opacity = 0;
                })
                .start();
        }

        WindowHelper.s_instance.openWnd("ExploreNote", null, [null]);
    }
}