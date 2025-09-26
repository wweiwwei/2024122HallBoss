
import { ManorWareHouseEnum } from "../../../Scripts/aaa/GEnum";
import EventName from "../../../Scripts/Config/EventName";
import GameDef from "../../../Scripts/Config/GameDef";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import { CLICKLOCK, message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { GreenHouseUnlockTbl } from "../../../Scripts/tblDataManager/GreenHouseUnlockTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import PlayerManager from "../../DataManager/PlayerManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import ToastHelper from "../../Helper/ToastHelper";
import WindowName from "../../Window/WindowName";

import GreenHouseItem from "../GreenHouseItem";
import GreenHouseVaseItem from "../GreenHouseVaseItem";


const { ccclass, property } = cc._decorator;

@ccclass
export default class GreenHouseDialog extends BaseWindow {
    @property(cc.Node) GreenHouseNode: cc.Node = null;
    @property(cc.Node) GreenHouseContent: cc.Node = null;
    @property(cc.ScrollView) scroll: cc.ScrollView = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) ToggleNode: cc.Node = null;
    @property(cc.Node) vaseParent: cc.Node = null;
    @property(cc.Prefab) greenHouseVaseItemPrefab: cc.Prefab = null;
    @property(cc.Node) plantNode: cc.Node = null
    @property(cc.Node) petNode: cc.Node = null
    @property(cc.Node) dewNode: cc.Node = null
    @property(cc.Node) sunNode: cc.Node = null
    @property(cc.Label) dewLabel: cc.Label = null
    @property(cc.Label) sunLabel: cc.Label = null
    @property(cc.Node) blanketNode: cc.Node = null
    @property(cc.Node) sprayNode: cc.Node = null
    @property(cc.Label) blanketLabel: cc.Label = null
    @property(cc.Label) sprayLabel: cc.Label = null
    @property(cc.Node) flowerpotRoot: cc.Node = null
    @property(cc.Button) privilegeBtn: cc.Button = null
    @property(cc.Button) privilegeSetBtn: cc.Button = null
    @property(cc.Label) autoTimeLab: cc.Label = null

    @property(cc.Material) btnMaterial: cc.Material[] = [];

    private typeEnum = null
    private data = null

    onShown(args?: any[]) {
        this.autoTimeLab.string = "00:00:00"
        this.GreenHouseNode.y = -cc.winSize.height / 2 - 400
        this.refreshLabel()
        if (args[0] == 1) {
            let toggle = this.ToggleNode.children[1].getComponent(cc.Toggle);
            toggle.isChecked = true;
            this.onChangeToggle(toggle, 4);
        } else {
            let toggle = this.ToggleNode.children[0].getComponent(cc.Toggle);
            toggle.isChecked = true;
            this.onChangeToggle(toggle, 1);
        }
        this.dewNode.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.dewNode.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.dewNode.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.dewNode.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        this.sunNode.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.sunNode.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.sunNode.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.sunNode.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        this.blanketNode.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.blanketNode.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.blanketNode.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.blanketNode.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        this.sprayNode.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.sprayNode.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.sprayNode.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.sprayNode.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        this.privilegeBtn.node.on(cc.Node.EventType.TOUCH_END, this.onPrivilege, this)
        this.privilegeSetBtn.node.on(cc.Node.EventType.TOUCH_END, this.onPrivilegeSet, this)



        // //监听开启扫描是在
        // Dispatcher.addEventListener(EventName.IsHaveFlowerpot, (data) => {
        //     console.log("test- EventName.IsHaveFlowerpot =", data)
        //     this.posIsHaveGreenHouseItem(data[0], data[1])
        // }, this)


        // var vaseParent = this.flowerpotRoot.getChildByName("vaseParent")
        // for (let index = 0; index < vaseParent.children.length; index++) {
        //    this.GreenHouseItemArr = new Array();  this.GreenHouseItemArr.push(vaseParent.children[index])
        // }
        this.initBtn()
    }

    @message(EventName.ManorUpdatePriviegeBtn)
    initBtn() {
        // if (ManorManager.s_instance.isMonthCard1 || ManorManager.s_instance.isMonthCard2 && !ManorManager.s_instance.coinLackStopPrivilege) {
        if (PlayerManager.s_instance.isClearAd() && !ManorManager.s_instance.coinLackStopPrivilege) {
            this.privilegeBtn
                .getComponent(cc.Sprite)
                .setMaterial(0, this.btnMaterial[0]);
            this.privilegeSetBtn
                .getComponent(cc.Sprite)
                .setMaterial(0, this.btnMaterial[0]);
            // this.privilegeBtn.interactable = true
            // this.privilegeBtn.enableAutoGrayEffect = false
            // this.privilegeSetBtn.interactable = true
            // this.privilegeSetBtn.enableAutoGrayEffect = false
        }
        else {
            this.privilegeBtn
                .getComponent(cc.Sprite)
                .setMaterial(0, this.btnMaterial[1]);
            if (ManorManager.s_instance.coinLackStopPrivilege)
                return;
            this.privilegeSetBtn
                .getComponent(cc.Sprite)
                .setMaterial(0, this.btnMaterial[1]);
        }
    }

    onHide() {

    }

    refreshLabel() {
        this.dewLabel.string = Item.getStorage(GameDef.ManorDewId).toString()
        this.sunLabel.string = Item.getStorage(GameDef.ManorSunId).toString()
        this.blanketLabel.string = Item.getStorage(GameDef.ManorBlanketId).toString()
        this.sprayLabel.string = Item.getStorage(GameDef.ManorSprayId).toString()
    }

    private tempNode: cc.Node = null

    onTouchStart(event: cc.Event.EventTouch): void {
        this.tempNode = cc.instantiate(event.target)
        this.node.addChild(this.tempNode)
        const pos = this.node.convertToNodeSpaceAR(event.getLocation())
        this.tempNode.setPosition(pos)
    }
    onTouchMove(event: cc.Event.EventTouch): void {
        const pos = this.node.convertToNodeSpaceAR(event.getLocation())
        this.tempNode.setPosition(pos)
    }
    onTouchEnd(event: cc.Event.EventTouch): void {
        this.tempNode.destroy()
        const node = this.vaseParent.children.find(node => {
            const rect = node.getBoundingBox()
            const pos = this.vaseParent.convertToNodeSpaceAR(event.getLocation())
            return rect.contains(pos)
        })
        if (node) {
            switch (event.target.name) {
                case "dew":
                    node.getComponent(GreenHouseVaseItem).dewFunction()
                    break
                case "sun":
                    node.getComponent(GreenHouseVaseItem).sunFunction()
                    break
                case "blanket":
                    node.getComponent(GreenHouseVaseItem).blanketFunction()
                    break
                case "spray":
                    node.getComponent(GreenHouseVaseItem).sprayFunction()
                    break
                default: break
            }
        }
        this.refreshLabel()
    }

    /**
     * 展示种子页面
     */
    showSeed() {
        this.GreenHouseItemArr = new Array();
        this.vaseParent.getComponent(cc.Layout).spacingX = 60
        this.plantNode.active = true
        this.petNode.active = false
        this.typeEnum = ManorWareHouseEnum.SEED;
        const tbls: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl())
        console.log("tbls =", tbls)
        tbls.filter(t => t.type === 1).forEach((t, idx) => {
            // console.log("t.id =", t.id)
            // console.log("t =", t)
            const node = cc.instantiate(this.greenHouseVaseItemPrefab)
            node.getComponent(GreenHouseVaseItem).init(t.id)
            node.name = `GreenHouseVaseItem${idx + 1}`
            this.vaseParent.addChild(node)

            this.GreenHouseItemArr.push(node)
        })
    }

    /**
     * 展示宠物蛋页面
     */
    showPetEgg() {
        this.GreenHouseItemArr = new Array();
        this.vaseParent.getComponent(cc.Layout).spacingX = 100
        this.plantNode.active = false
        this.petNode.active = true
        this.typeEnum = ManorWareHouseEnum.PETEGGS;
        const tbls: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl())
        tbls.filter(t => t.type === 2).forEach((t, idx) => {
            const node = cc.instantiate(this.greenHouseVaseItemPrefab)
            node.getComponent(GreenHouseVaseItem).init(t.id)
            node.name = `GreenHouseVaseItem${idx + 1}`
            this.vaseParent.addChild(node)

            this.GreenHouseItemArr.push(node)
        })
    }

    onChangeToggle(toggle: cc.Toggle, data) {
        this.typeEnum = Number(data);

        this.vaseParent.removeAllChildren();
        if (this.typeEnum == ManorWareHouseEnum.SEED) {
            this.showSeed();
        } else if (this.typeEnum == ManorWareHouseEnum.PETEGGS) {
            this.showPetEgg();
        }

        this.showItems();
    }

    @CLICKLOCK(0.2)
    @message(EventName.hideGreenHouse)
    onHideGreenHouse(even) {
        if (this.GreenHouseNode.y == -cc.winSize.height / 2 - 400) return;
        Dispatcher.dispatchEvent(EventName.greenHouseItemDown)
        // 下拉
        cc.tween(this.GreenHouseNode)
            .to(0.1, { scaleY: 1.02 }, { easing: 'sineInOut' })
            .by(0.2, { y: -cc.winSize.height / 2 - 400 }, { easing: 'sineInOut' })
            .call(() => {
                // this.GreenHouseNode.opacity = 0;
            })
            .start();
    }

    private curGreenHouseId = -1

    @CLICKLOCK(0.2)
    @message(EventName.showGreenHouse)
    onShowGreenHouse(greenHouseId: number) {
        this.curGreenHouseId = greenHouseId;
        this.GreenHouseNode.scaleY = 1;
        let y = -cc.winSize.height / 2 + 300;
        if (this.GreenHouseNode.y == y) return;
        // 上拉
        cc.tween(this.GreenHouseNode)
            .call(() => {
                // this.GreenHouseNode.opacity = 255;
            })
            .to(0.2, { scaleY: 1.02, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 0.95, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 1 }, { easing: 'sineInOut' })
            .call(() => {
                this.showItems();
            })
            .start();
    }

    /**
     * 展示种子或者宠物蛋
     */
    @message(EventName.refreshGreenHouseStorage)
    showItems() {
        this.GreenHouseContent.removeAllChildren();
        this.data = ManorManager.s_instance.get("seed_petEggsStorage");
        this.framingLoad();
    }

    ruleHandle() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["greenHouse"])
    }

    private *_getItemGenerator() {
        let idx = 1;
        for (const id in this.data) {
            if (id.charAt(0) == this.typeEnum) {
                if (typeof ManorManager.s_instance.getManorValue(Number(id)) == "number" && ManorManager.s_instance.getManorValue(Number(id)) > 0) {
                    yield this._initItem({ id: Number(id), count: ManorManager.s_instance.getManorValue(Number(id)), idx: idx++ });
                }
            }
        }
    }

    private _initItem(data: { id: number, count: number, idx: number }) {
        let _fundItem = cc.instantiate(this.itemPrefab);
        _fundItem.parent = this.GreenHouseContent;
        _fundItem.getComponent(GreenHouseItem).init(data, this.typeEnum, this.curGreenHouseId);
        _fundItem.name = `GreenHouseItem${data.id}`
    }

    /**
    *  实现分帧加载
    */
    async framingLoad() {
        await this.executePreFrame(this._getItemGenerator(), 1);
    }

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

    private GreenHouseItemArr: Array<cc.Node> = null
    //一个点是否在花盆里面
    @message(EventName.IsHaveFlowerpot)
    posIsHaveGreenHouseItem(pos, id) {
        // console.log("test- posIsHaveGreenHouseItem data =", data, "  data2=", data2)
        // var pos = data[0]
        // var id = data[1]
        console.log("posIsHaveGreenHouseItem pos=", pos, "  id=", id)
        if (this.GreenHouseItemArr.length <= 0)
            return

        this.GreenHouseItemArr.forEach(element => {
            var rect = element.getBoundingBoxToWorld()
            if (rect.contains(pos)) {// 在组件内的操作
                var greenHouseId = element.getComponent(GreenHouseVaseItem).greenHouseId

                Dispatcher.dispatchEvent(EventName.showFlowerpot, [id, greenHouseId])
                console.log("在盆子里")
                return true
            } else {
                return false
            }
        });
    }

    openPrivilege() {
        WindowHelper.s_instance.openWnd("ManorPrivilegeWindow")
    }

    //特权
    onPrivilege() {
        // if ((!ManorManager.s_instance.isMonthCard1 && !ManorManager.s_instance.isMonthCard2)) {
        //     this.openPrivilege()
        //     return
        // }
        if (!PlayerManager.s_instance.isClearAd()) {
            WindowHelper.s_instance.openWnd("ClearAdsOriWindow")
            return
        }
        ManorManager.s_instance.turnOnAuto()
    }

    //设置特权种植
    onPrivilegeSet() {
        // if ((!ManorManager.s_instance.isMonthCard1 && !ManorManager.s_instance.isMonthCard2)) {
        //     this.openPrivilege()
        //     return
        // }

        if (!PlayerManager.s_instance.isClearAd()) {
            WindowHelper.s_instance.openWnd("ClearAdsOriWindow")
            return
        }
        var str = "main"
        if (this.typeEnum == 1) {
            str = "cultivateSEED"
        }
        else {
            str = "cultivatePETEGGS"
        }
        WindowHelper.s_instance.openWnd("ManorPrivilegeSwitchWindow", null, [str])
    }

    @message([EventName.ManorRefreshAutoTime])
    setPrivilegeTime(str) {
        if (ManorManager.s_instance.coinLackStopPrivilege) {
            this.autoTimeLab.string = "00:00:00";
            return
        }
        //刷新实现开启自动剩余时间计算
        // if (ManorManager.s_instance.isMonthCard1 || ManorManager.s_instance.isMonthCard2)
        if (PlayerManager.s_instance.isClearAd())
            this.autoTimeLab.string = str;
    }

}
