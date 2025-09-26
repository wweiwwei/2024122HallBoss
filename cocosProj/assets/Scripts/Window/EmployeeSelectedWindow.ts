import BattleSelect from "../../Scripts/Components/UI/BattleSelect";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager, { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { CLICKLOCK, Debounce, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleObject from "../../Scripts/Helper/Battle/BattleObject";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RacePreviewIcon from "../../Scripts/Race/Components/RacePreviewIcon";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import Global from "../../Scripts/Utils/Global";
import Loader from "../../Scripts/Utils/Loader";
import EventName from "../Config/EventName";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployeeSelectedWindow")
export default class EmployeeSelectedWindow extends BaseWindow {

    @property(sp.Skeleton) curtainSpine: sp.Skeleton = null;
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Label) negotiationLabel: cc.Label = null;
    @property(cc.Sprite) icon: cc.Sprite = null;
    @property(cc.Label) staffCount: cc.Label = null;
    @property(cc.Node) itemsContainer: cc.Node = null;
    @property(cc.Label) titleName: cc.Label = null;
    @property(BattleSelect) battleSelect: BattleSelect = null;
    @property(cc.Label) staffLimit: cc.Label = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) itemNode: cc.Node = null;
    @property(cc.Label) employeeTip: cc.Label = null;

    public offset1 = 0; //开启窗口
    public offset2 = 0.1; //跳转到战斗合上窗帘
    public offset3 = 1.65; //跳转到战斗打开窗帘
    public offset4 = 0; //关闭窗口

    public iconId: number;
    public teamName: string;
    public enemys: BattleObject[];
    public rewards: { id: number, count: number }[];
    public selectedCallback: Function;
    public normalCloseCb: Function;
    public selectLimit: number;
    public showAni: boolean;
    private defaultUids: number[] = [];
    private employeeListMap: Map<number, EmployeeExp> = new Map();

    onShown(args?: [{ defaultUids?: number[], selectedCallback?: Function, limit?: number, normalCloseCb?: Function, showAni?: boolean, employeeTip?: string }]) {
        console.log("EmployeeSelectedWindow onShown")
        // this.racePreviewIconIndex = this.itemsContainer.children.length
        this.defaultUids = args[0].defaultUids || []
        this.selectLimit = args[0].limit || FacilityManager.s_instance.getDormitoryCapacity()
        this.selectedCallback = args[0].selectedCallback
        this.normalCloseCb = args[0].normalCloseCb
        this.showAni = args[0].showAni === undefined ? true : args[0].showAni
        this.battleSelect.init(this.selectLimit, this.defaultUids, this.selectedChangeCallBack.bind(this));

        const employeeList = EmployeeManager.s_instance.getEmployeeList();
        console.log("employeeList =", employeeList)

        employeeList.forEach(item => {
            this.employeeListMap.set(item.getUniqueId(), item);
        })
        console.log("employeeListMap =", this.employeeListMap)
        this.staffLimit.string = this.selectLimit.toString()
        if (args[0].employeeTip) { this.employeeTip.string = args[0].employeeTip }
        this.refSelf()
    }

    onHide() {

    }
    refSelf() {
        console.log("refSelf")
        this.titleName.string = Global.s_instance.avatar.playerName;
        const tbl2: EmployeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(Global.s_instance.avatar.playerIcon);
        Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
            this.icon.spriteFrame = img;
        })
        this.selectedChangeCallBack("refSelf func")
    }
    @CLICKLOCK(3)
    onBeginBattleClicked() {
        let selected: number[] = this.battleSelect.getSelectedList()
        if (selected.length === 0) {
            ToastHelper.showTip("不能为空!!!");
            return;
        }
        if (this.selectedCallback) {
            (this.selectedCallback(selected) as Promise<{ closeWindow?: boolean }>)?.then((options) => {
                if (options.closeWindow) {
                    this.normalClose()
                }
            })
        }
    }

    @message([EventName.RacePreviewIconMoveNode])
    nodeMove(data) {
        // console.log("EventName.RacePreviewIconMoveNode =", data)
        this.itemsContainer.parent.parent.getComponent(cc.ScrollView).enabled = data[0]
        this.itemsContainer.getComponent(cc.Layout).enabled = data[0]
    }

    @message([EventName.RacePreviewIconUpdateData])
    updataData(index1, index2) {
        console.log("test- updataData")
        // console.log("index1 =", index1, "  index2", index2)
        // for (let i = 0; i < 3; i++) {
        //     const element = this.employeeListMap.get(this.battleSelect.getSelectedList()[i]).getBattleObject();
        //     console.log("test element=", element)
        // }
        // console.log("index1, index2 =", this.employeeListMap.get(this.battleSelect.getSelectedList()[index1]).getBattleObject(), "   ", this.employeeListMap.get(this.battleSelect.getSelectedList()[index2]).getBattleObject())

        function swapArr(arr, index1, index2) {
            arr[index1] = arr.splice(index2, 1, arr[index1])[0];
            return arr;
        }
        // console.log("this.battleSelect.getSelectedList() 1=", JSON.parse(JSON.stringify(this.battleSelect.getSelectedList())))
        let list: number[] = this.battleSelect.getSelectedList()
        var list2 = swapArr(list, index1, index2)
        this.battleSelect.setSelectedList(list2)
        // var rpi1 = this.itemsContainer.children[index1].getComponent(RacePreviewIcon)
        // var rpi2 = this.itemsContainer.children[index2].getComponent(RacePreviewIcon)

        // var itemData1 = rpi1.getItemData()
        // var itemData2 = rpi2.getItemData()
        // rpi1.updataItem(itemData2.pos, itemData2.index)
        // rpi2.updataItem(itemData1.pos, itemData1.index)

        // console.log("this.battleSelect.getSelectedList() 2=", JSON.parse(JSON.stringify(this.battleSelect.getSelectedList())))
        // console.log("list2 =", JSON.parse(JSON.stringify(list2)))

        // var comp = this.itemsContainer.children[index1].getComponent(RacePreviewIcon)
        // var comp2 = this.itemsContainer.children[index2].getComponent(RacePreviewIcon)
        // console.log("this.employeeListMap.get(list2[index1]) =", this.employeeListMap.get(list2[index1]))
        // var obj1 = this.employeeListMap.get(list2[index1]).getBattleObject()
        // var obj2 = this.employeeListMap.get(list2[index2]).getBattleObject()

        // console.log("obj1 =", obj1)
        // console.log("obj2 =", obj2)
        // comp.init(obj1)
        // comp2.init(obj2)

        // for (let idx in list) {
        //     let id = list[idx];
        //     console.log(idx, " list[idx]; =", list[idx])
        //     var a = this.itemsContainer.children[idx].getComponent(RacePreviewIcon)
        //     a.init(this.employeeListMap.get(id).getBattleObject())
        // }

        // 
        this.selectedChangeCallBack();
        // this.nodeMove([true])
    }

    normalClose() {
        if (this.showAni) {
            this.curtainSpine.animation = "Close_Window";
            this.scheduleOnce(() => {
                SoundTool.playEffect(GameDef.SoundCloseCurtain);
            }, this.offset4);
            let node = this.node.getChildByName("Content");
            cc.tween(node)
                .to(0.16, { scale: 1.075 }, { easing: 'sineInOut' })
                .to(0.12, { scale: 0 }, { easing: 'sineInOut' })
                .call(() => { this.onHide() })
                .start();
            this.curtainSpine.setCompleteListener(() => {
                this.curtainSpine.node.active = false;
                WindowHelper.s_instance.closeWnd(WindowName.EmployeeSelectedWindow);
                if (this.normalCloseCb) this.normalCloseCb();
            })
        } else {
            WindowHelper.s_instance.closeWnd(WindowName.EmployeeSelectedWindow);
            if (this.normalCloseCb) this.normalCloseCb();
        }
    }

    // private racePreviewIconIndex = 0
    @Debounce(0.5)
    selectedChangeCallBack(test = "test") {
        console.log("selectedChangeCallBack test=", test)
        let list: number[] = this.battleSelect.getSelectedList()
        let totalNegociation = 0;
        this.itemsContainer.children.forEach(item => {
            item.opacity = 0
        })
        let self = this
        // function* getGenerator() {
        console.log("list =", list)
        for (let idx in list) {
            let id = list[idx];
            console.log("list[idx] =", idx)
            var node: cc.Node = null
            if (!self.itemsContainer.children[parseInt(idx)]) {
                node = cc.instantiate(self.itemNode)
                node.active = true
                node.name = idx + "_RacePreviewIcon"
                node.parent = self.itemsContainer
                node.zIndex = parseInt(idx)

                // node.active = true;
                var rpi: RacePreviewIcon = node.getComponent(RacePreviewIcon)
                rpi.index = parseInt(idx)
                // rpi.saveInitPos()
                // console.log("node.Pos", node.position)
                // node.active = false;
            }

            if (!node)
                node = self.itemsContainer.children[parseInt(idx)]
            let comp = node.getComponent(RacePreviewIcon)

            comp.init(self.employeeListMap.get(id).getBattleObject())
            totalNegociation += self.employeeListMap.get(id).getBattlePoint()
            node.opacity = 255;
            // yield;
        }
        self.negotiationLabel.string = String(totalNegociation)
        self.staffCount.string = String(list.length)
        // }
        // this._frameLoad(getGenerator(), 3);
    }

    onAutoFillupBtnClicked() {
        this.battleSelect.autoFillup()
    }

}
