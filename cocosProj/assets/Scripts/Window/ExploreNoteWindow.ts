import NoteItem from "../../Scripts/Components/UI/Explore/NoteItem";
import EventName from "../../Scripts/Config/EventName";
import ExploreManager, { EventMap } from "../../Scripts/DataManager/ExploreManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import GameDataManager from "../DataManager/GameDataManager";
import UIListItem from "../Framework/UI/UIListItem";
import UIScrollList from "../Framework/UI/UIScrollList";
import ToastHelper from "../Helper/ToastHelper";
import ExploreWindow from "./ExploreWindow";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ExploreNoteWindow")
export default class ExploreNoteWindow extends BaseWindow {
    @property(cc.Node)
    containerNode: cc.Node = null;
    @property(cc.Node)
    containerNode2: cc.Node = null;

    @property(cc.Prefab)

    noteItem: cc.Prefab = null;
    @property(UIScrollList)
    uiScrollList: UIScrollList<NoteItem> = null;

    // @property(cc.Node)
    // scrollNode: cc.Node = null;
    // @property(cc.Node)
    // scrollNode2: cc.Node = null;

    @property([cc.SpriteFrame])
    btnBgIcons: cc.SpriteFrame[] = [];

    @property([cc.Sprite])
    takeNotesOrCollectBtn: cc.Sprite[] = [];

    @property([cc.Label])
    onekeyBtnLabels: cc.Label[] = [];

    private showType: number = 0;//0记录 1收集
    private listLength: number = 0;
    private noteListLength: number = 0;

    // private tagScrollNode: cc.Node = null
    // private tagContainerNode: cc.Node = null

    onTakeNotesBtn(even) {
        // if (!this.interactable && even) {
        //     // console.log("数据加载中")
        //     ToastHelper.showTip("数据加载中")
        //     return
        // }
        // this.scrollNode.active = true
        // this.scrollNode2.active = false
        this.updateBtnIcon(0);
    }
    onCollectBtn(even) {
        // if (!this.interactable && even) {
        //     // console.log("数据加载中")
        //     ToastHelper.showTip("数据加载中")
        //     return
        // }
        // this.scrollNode.active = false
        // this.scrollNode2.active = true
        this.updateBtnIcon(1);
    }

    updateBtnIcon(showType) {
        this.showType = showType;
        this.takeNotesOrCollectBtn.forEach(element => {
            element.spriteFrame = this.btnBgIcons[0];
        });
        this.onekeyBtnLabels.forEach(element => {
            element.node.active = false;
        });
        if (showType == 0) {
            this.onekeyBtnLabels[0].node.active = true;
            this.takeNotesOrCollectBtn[0].spriteFrame = this.btnBgIcons[1];
        }
        else if (showType == 1) {
            this.onekeyBtnLabels[1].node.active = true;
            this.takeNotesOrCollectBtn[1].spriteFrame = this.btnBgIcons[1];
        }
        this.refreshData()
    }

    onShown(args?: any[]) {
        // this.tagScrollNode = this.scrollNode
        // this.tagContainerNode = this.containerNode
        this.listLength = args[1];
        let data = this.getListLength()
        if (data && data.showType == 0) {
            this.onTakeNotesBtn(null)
        }
        else if (data && data.showType == 1) {
            this.onCollectBtn(null)
        }
    }

    onHide() {
        let ExploreWindowNode = cc.find("Canvas/ExploreWindow");
        if (ExploreWindowNode) {
            ExploreWindowNode.opacity = 255;
            ExploreWindowNode.getComponent(ExploreWindow).onShown(null)
            let node = ExploreWindowNode.children[0];
            if (node.name == "BlackBg") node = ExploreWindowNode.children[1];
            node.scale = 0.2;
            let scale1 = 1.1, scale = 1;
            if (cc.winSize.height / cc.winSize.width < 1.5) {
                scale1 = 0.9, scale = 0.8;
            }
            cc.tween(node)
                .to(0.12, { scale: scale1 }, { easing: 'sineInOut' })
                .to(0.16, { scale }, { easing: 'sineInOut' })
                .call(() => {
                })
                .start();
        }
    }

    @CLICKLOCK(0.5, false)
    onClickGetAllReward() {
        // if (this.interactable)
        ExploreManager.s_instance.finishAllNote2(this.showType);
        // else {
        //     ToastHelper.showTip("数据加载中")
        // }
    }

    @message(EventName.refExploreItemBtn)
    refreshData() {
        // if (this.showType == 1) {
        //     this.tagScrollNode = this.scrollNode2
        //     this.tagContainerNode = this.containerNode2
        // }
        // else {
        //     this.tagScrollNode = this.scrollNode
        //     this.tagContainerNode = this.containerNode
        // }
        this.noteListLength = 0;
        // this.tagContainerNode.children.forEach(node => {
        //     node.destroy()
        // });
        // this.tagScrollNode.getComponent(cc.ScrollView).scrollToTop(0, false)
        if (!this.getListLength()) {
            WindowHelper.s_instance.closeWnd(WindowName.ExploreNote);
            return
        }
        this.refresh();
    }

    getListLength() {
        let jlListLength: number = 0
        let sjListLength: number = 0
        let allListLength: number = 0
        for (let index = 0; index < 6; index++) {
            let info: EventMap = ExploreManager.s_instance.getEventMapByIndex(index);
            if (!info || info.noteList.length == 0)
                continue
            info.noteList.forEach(id => {
                var tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                if (tbl.Tpye == 0) {
                    jlListLength++
                }
                else if (tbl.Tpye == 2 || tbl.Tpye == 3) {
                    sjListLength++
                }
                allListLength++
            });
        }

        let showType: number = 0
        if (allListLength == 0) {
            return null
        }
        else {
            if (sjListLength > 0) {
                showType = 1
            }
            else if (jlListLength > 0) {
                showType = 0
            }
        }
        return { showType: showType }
    }

    refresh() {
        let normalEventArr = []
        for (let index = 0; index < 6; index++) {
            let info: EventMap = ExploreManager.s_instance.getEventMapByIndex(index);
            if (!info || info.noteList.length == 0)
                continue
            let key: number = index
            info.noteList.forEach(id => {
                var tbl = GameDataManager.s_instance.getConfigPool().getEventTblById(id);
                if ((this.showType == 1 && tbl.Tpye == 0) || (this.showType == 0 && (tbl.Tpye == 2 || tbl.Tpye == 3))) { }
                else {
                    normalEventArr.push({ key: key, id: id, tbl: tbl })
                }
            });
        }
        // this.tagContainerNode.children.forEach(node => {
        //     node.destroy()
        // });

        // if (normalEventArr.length == 0) {
        //     this.interactable = true
        // }
        // else {

        this.noteListLength += normalEventArr.length
        // let parentNode = this.tagContainerNode

        // this.interactable = false
        // this.framingLoad(normalEventArr, parentNode)
        this.refItem(normalEventArr)
        this.scrollEventsCallBack();
        // }
    }

    // for (let i = 0; i < normalEventArr.length; i++) {
    //     const element = normalEventArr[i];
    //     if (!parentNode.children[i]) {

    //     }
    //     else {
    //         this.initItem(element, parentNode)
    //     }
    // }

    refItem(arr) {
        let data: { index: number, eventId: number }[] = []
        arr.forEach(element => {
            data.push({ index: element.key, eventId: element.id })
        });

        this.uiScrollList.setState(data)
    }

    // private interactable: boolean = false//是否可交互

    initItem(parentNode: cc.Node, data: any, index: number) {
        let node = cc.instantiate(this.noteItem);
        node.getComponent(NoteItem).init(data[index].key, data[index].id);
        parentNode.addChild(node);
        if (index == (data.length - 1)) {
            console.log("底部最后一个")
            // this.interactable = true
        }
    }

    private *_getItemGenerator(normalEventArr, parentNode: cc.Node) {
        for (let i = 0; i < normalEventArr.length; i++) {
            yield this.initItem(parentNode, normalEventArr, i)
        }
    }

    //     /**
    //   *  实现分帧加载
    //   */
    //     async framingLoad(arr: any, parentNode: cc.Node) {
    //         await this.executePreFrame(this._getItemGenerator(arr, parentNode), 1);
    //     }

    /**
     * 分帧执行 Generator 逻辑
     *
     * @param generator 生成器
     * @param duration 持续时间（ms）
     *          每次执行 Generator 的操作时，最长可持续执行时长。
     *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
     */
    private executePreFrame(generator: Generator, duration: number) {
        return new Promise<void>((resolve, reject) => {
            let gen = generator;
            // 创建执行函数
            let execute = () => {

                // 执行之前，先记录开始时间戳
                let startTime = new Date().getTime();

                // 然后一直从 Generator 中获取已经拆分好的代码段出来执行
                for (let iter = gen.next(); ; iter = gen.next()) {

                    // 判断是否已经执行完所有 Generator 的小代码段
                    // 如果是的话，那么就表示任务完成
                    if (iter == null || iter.done) {
                        resolve();
                        return;
                    }

                    // 每执行完一段小代码段，都检查一下是否
                    // 已经超过我们分配给本帧，这些小代码端的最大可执行时间
                    if (new Date().getTime() - startTime > duration) {

                        // 如果超过了，那么本帧就不在执行，开定时器，让下一帧再执行
                        this.scheduleOnce(() => {
                            execute();
                        });
                        return;
                    }
                }
            };

            // 运行执行函数
            execute();
        });
    }


    scrollEventsCallBack() {
        // var viewRect = cc.rect(-this.tagScrollNode.width / 2, -this.tagContainerNode.y - this.tagScrollNode.height, this.tagScrollNode.width, this.tagScrollNode.height);
        // for (let i = 0; i < this.tagContainerNode.children.length; i++) {
        //     const node = this.tagContainerNode.children[i];
        //     if (viewRect.intersects(node.getBoundingBox())) {
        //         node.opacity = 255;
        //     }
        //     else {
        //         node.opacity = 0;
        //     }
        // }
    }

}