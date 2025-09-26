import { ManorStateEnum } from "../../Scripts/aaa/GEnum";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";
import BuffHelper from "../Helper/BuffHelper";
import Plante_Spine from "./Plante_Spine";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GreenHouseVaseItem extends BaseComp {

    @property(cc.Node) vaseParent: cc.Node = null
    @property(cc.Prefab) vasePrefab: cc.Prefab = null
    @property(cc.Node) showNurtureNode: cc.Node = null;
    @property(cc.Node) harvestNode: cc.Node = null
    @property(cc.Node) btnNode: cc.Node = null
    @property(cc.Node) infoNode: cc.Node = null
    @property(cc.Node) lockNode: cc.Node = null
    @property([cc.SpriteFrame]) vaseImg: cc.SpriteFrame[] = []
    @property(cc.Sprite) vaseSp: cc.Sprite = null
    @property(cc.Node) upTip: cc.Node = null

    public greenHouseId: number = null

    // @message([EventName.ManorPriviegeRefreshGreenHouse])
    init(greenHouseId: number) {
        this.upTip.opacity = 0
        if (!this.greenHouseId)
            this.greenHouseId = greenHouseId;
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId)
        const data = greenHousData.data
        this.btnNode.active = false;
        const tbl = GTable.getGreenHouseUnlockTblById(greenHouseId)
        if (tbl.type === 1) {
            this.vaseParent.y = 100
        } else if (tbl.type === 2) {
            this.vaseParent.scale = 2
            this.vaseParent.y = 50
        }
        this.vaseSp.spriteFrame = this.vaseImg[tbl.type - 1]
        this.scheduleOnce(() => {
            // 不明原因直接执行加载异常，留到下一帧
            if (data) {
                this.vaseParent.removeAllChildren();
                let node = cc.instantiate(this.vasePrefab);
                node.parent = this.vaseParent;
                node.getComponent(Plante_Spine).setSpine(data.id, data.state);
            }
            this.refreshState()
            this.schedule(this.refreshState, 1)
        })
    }

    refreshState() {
        // console.log("GreenHouseVaseItem refreshState")
        this.infoNode.active = false;
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        this.lockNode.active = !greenHousData.hasUnlock
        if (!greenHousData.hasUnlock) return
        const data = greenHousData.data
        if (!data) { return }
        this.infoNode.active = true;
        let tbl = ManorManager.s_instance.getTblById(data.id);
        this.showNurtureNode.getChildByName("img_countdown").getChildByName("nameLabel").getComponent(cc.Label).string = tbl.Name;
        // 计算剩余时间
        let startTime = data.startTime;
        let surplusTime = GameDataManager.s_instance.getPerformIntSecond() - startTime;
        if (surplusTime >= Math.round(tbl.GrowthTime * BuffHelper.getManorTime())) {
            // 到达下个阶段
            // time 
            this.showNurtureNode.getChildByName("img_countdown").getChildByName("timeLabel").getComponent(cc.Label).string = MultilingualAllCode.Manor.gatherable;
            this.showNurtureNode.getChildByName("img_countdown").getChildByName("img_chest_ProgressBg").active = false;
            data.state = ManorStateEnum.YOUNG;
            this.vaseParent.children[0].getComponent(Plante_Spine).setSpine(data.id, data.state);
            if (!this.harvestNode.active) {
                this.scheduleOnce(() => {
                    Dispatcher.dispatchEvent(EventName.SeedGrowth)
                })
            }
            this.harvestNode.active = true;
        } else {
            // 时间还没有到下个阶段
            // time 
            this.showNurtureNode.getChildByName("img_countdown").getChildByName("timeLabel").getComponent(cc.Label).string = DateTool.formatColonToDDHHMMSS(Math.round(tbl.GrowthTime * BuffHelper.getManorTime()) - surplusTime);
            this.showNurtureNode.getChildByName("img_countdown").getChildByName("img_chest_ProgressBg").getComponent(cc.ProgressBar).progress = surplusTime / Math.round(tbl.GrowthTime * BuffHelper.getManorTime());
            this.showNurtureNode.getChildByName("img_countdown").getChildByName("img_chest_ProgressBg").active = true;
            this.harvestNode.active = false;
        }
    }

    // getState(YOUNGCallback: Function) {
    //     const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
    //     if (!greenHousData.hasUnlock) return
    //     const data = greenHousData.data
    //     if (!data) {
    //         //没有种
    //         return
    //     }

    //     let tbl = ManorManager.s_instance.getTblById(data.id);
    //     // 计算剩余时间
    //     let startTime = data.startTime;
    //     let surplusTime = GameDataManager.s_instance.getPerformIntSecond() - startTime;
    //     if (surplusTime >= Math.round(tbl.GrowthTime * BuffHelper.getManorTime())) {
    //         data.state = ManorStateEnum.YOUNG;
    //         Dispatcher.dispatchEvent(EventName.showFlowerpot, [, this.greenHouseId]);
    //         YOUNGCallback()
    //     }
    // }


    @CLICKLOCK(0.2)
    onClickBtn() {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.hasUnlock) {
            ManorManager.s_instance.unlockGreenHouse(this.greenHouseId).then(() => {
                this.refreshState()
            })
            return
        }
        if (!greenHousData.data) {
            Dispatcher.dispatchEvent(EventName.showGreenHouse, [this.greenHouseId])
            return
        } else {
            this.startCulture();
        }
    }

    // clickBtn() {
    //     this.onClickBtn()
    // }

    /**
     * 开始培育
     */
    startCulture() {
        // console.log("testData this.greenHouseId, this.tempSeedId =", this.greenHouseId, "   ", this.tempSeedId)
        const hasAdd = ManorManager.s_instance.setGreenHousePlant(this.greenHouseId, this.tempSeedId)
        if (hasAdd) {
            this.btnNode.active = false;
            this.infoNode.active = true;
            this.refreshState();
            // Dispatcher.dispatchEvent(EventName.hideGreenHouse)
            Dispatcher.dispatchEvent(EventName.refreshGreenHouseStorage)//种子刷新列表
        }

    }

    /**
     * 收获按钮方法
     */
    getHarvest() {
        Dispatcher.dispatchEvent(EventName.hideGreenHouse)
        const greenHouseData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        let tbl = ManorManager.s_instance.getTblById(greenHouseData.data.id);
        // name 
        this.showNurtureNode.getChildByName("img_countdown").getChildByName("nameLabel").getComponent(cc.Label).string = tbl.Name;
        // 计算剩余时间
        let startTime = greenHouseData.data.startTime;
        let surplusTime = GameDataManager.s_instance.getPerformIntSecond() - startTime;
        if (surplusTime >= Math.round(tbl.GrowthTime * BuffHelper.getManorTime())) {
            console.log("成熟阶段了");
            let weight: number[] = tbl.QualityWeight;
            // 求出当前使用了阳光和露水次数的总和
            let count = greenHouseData.data.useConsumeCount[0] + greenHouseData.data.useConsumeCount[1];

            // 计算出当前的权重
            for (let i = 0; i < count; i++) {
                weight.forEach((v, n) => {
                    v += tbl.addQualityWeight[n];
                })
            }
            console.log("tbl", tbl.PlantSeedlingId, weight);
            // 相加权重
            let getId = ArrayTool.randomByWeight(tbl.PlantSeedlingId, weight);
            ManorManager.s_instance.harvestGreenHouse(this.greenHouseId)
            ManorManager.s_instance.setManorValue(getId, 1);
            this.vaseParent.removeAllChildren();
            this.btnNode.active = false;
            this.infoNode.active = false;
            this.harvestNode.active = false;
            Dispatcher.dispatchEvent(EventName.refreshGreenHouseStorage)
            WindowHelper.s_instance.openWnd("ManorCongratulationsWindow", null, [{ type: "manorBase", id: getId, count: 1 }]);
        }
    }

    /**
     * 设置动画
     */
    setVaseAnim(str: string = "touch") {
        const greenHouseData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (greenHouseData.data && this.vaseParent.children[0]) {
            this.vaseParent.children[0].getComponent(Plante_Spine).playAnim(str, true);
        }
    }
    private tempSeedId: number

    @message(EventName.showFlowerpot)
    showFlowerpot(id: number, greenHouseId: number, isRenovate: boolean = false) {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.hasUnlock) {
            return
        }
        if (this.greenHouseId !== greenHouseId) return
        const greenHosueData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (greenHosueData.data) return
        this.btnNode.active = true
        this.vaseParent.removeAllChildren();
        this.tempSeedId = id
        let node = cc.instantiate(this.vasePrefab);
        node.parent = this.vaseParent;
        node.getComponent(Plante_Spine).setSpine(id, ManorStateEnum.SEED);

        // const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        // if (!greenHousData.hasUnlock) {
        //     return
        // }
        // // 
        // if (isRenovate) {
        //     if (!greenHousData.data) {
        //         this.vaseParent.removeAllChildren();
        //         this.btnNode.active = false;
        //         this.infoNode.active = false;
        //         this.harvestNode.active = false;
        //         return
        //     }
        //     if (this.greenHouseId != greenHouseId) return
        //     this.vaseParent.removeAllChildren();
        //     this.btnNode.active = false;
        //     this.infoNode.active = false;
        //     this.harvestNode.active = false;
        //     let node = cc.instantiate(this.vasePrefab);
        //     node.parent = this.vaseParent;
        //     node.getComponent(Plante_Spine).setSpine(id, ManorStateEnum.SEED);
        //     return
        // }
        // if (greenHousData.data) return
        // // if (isRenovate)
        // //     if (this.greenHouseId != greenHouseId) return
        // // const greenHosueData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        // this.btnNode.active = true
        // this.vaseParent.removeAllChildren();
        // this.tempSeedId = id
        // let node = cc.instantiate(this.vasePrefab);
        // node.parent = this.vaseParent;
        // node.getComponent(Plante_Spine).setSpine(id, ManorStateEnum.SEED);
    }

    @message(EventName.AutoShowFlowerpot)
    autoShowFlowerpot(id: number, greenHouseId: number, isRenovate: boolean = false) {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.hasUnlock) {
            return
        }
        if (isRenovate == true) {
            console.log("isRenovate")
            if (!greenHousData.data) {
                this.vaseParent.removeAllChildren();
                this.btnNode.active = false;
                this.infoNode.active = false;
                this.harvestNode.active = false;
                return
            }
            if (this.greenHouseId != greenHouseId) return
            this.vaseParent.removeAllChildren();
            this.btnNode.active = false;
            this.infoNode.active = false;
            this.harvestNode.active = false;
            let node = cc.instantiate(this.vasePrefab);
            node.parent = this.vaseParent;
            node.getComponent(Plante_Spine).setSpine(id, ManorStateEnum.SEED);
            return
        }
    }

    @message(EventName.greenHouseItemDown)
    GreenHouseDown(data) {
        console.log("GreenHouseDown =", data)
        const greenHosueData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (greenHosueData.data) return
        if (data)
            this.btnNode.active = false
        this.vaseParent.removeAllChildren();
    }

    /**
     * 点击太阳按钮
     * @returns 
     */
    sunFunction() {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.data) return;
        if (greenHousData.data.state !== ManorStateEnum.SEED) return
        let tbl = ManorManager.s_instance.getTblById(greenHousData.data.id);
        const text = MultilingualAllCode.Manor.greenHouse.sun
        if (greenHousData.data.useConsumeCount[0] < tbl.ConsumeCout[0]) {
            // 可以增加
            let _consume_id = GameDef.ManorSunId;
            let _consume_num = tbl.Consume[0];
            if (KnapsackManager.s_instance.subGoods(_consume_id, _consume_num)) {
                greenHousData.data.useConsumeCount[0] += 1;
                ToastHelper.showTip(text.t1)
                this.showUpTip()
            } else {
                ToastHelper.showTip(text.t2)
            }
        } else {
            ToastHelper.showTip(text.t3)
        }
    }

    /**
     * 点击露水按钮
     * @returns 
     */
    dewFunction() {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.data) return;
        if (greenHousData.data.state !== ManorStateEnum.SEED) return
        let tbl = ManorManager.s_instance.getTblById(greenHousData.data.id);
        const text = MultilingualAllCode.Manor.greenHouse.dew
        if (greenHousData.data.useConsumeCount[1] < tbl.ConsumeCout[1]) {
            // 可以增加
            let _consume_id = GameDef.ManorDewId;
            let _consume_num = tbl.Consume[1];
            if (KnapsackManager.s_instance.subGoods(_consume_id, _consume_num)) {
                greenHousData.data.useConsumeCount[1] += 1;
                ToastHelper.showTip(text.t1)
                this.showUpTip()
            } else {
                ToastHelper.showTip(text.t2)
            }
        } else {
            ToastHelper.showTip(text.t3)
        }
    }


    /**
     * 点击围巾
     * @returns 
     */
    blanketFunction() {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.data) return;
        if (greenHousData.data.state !== ManorStateEnum.SEED) return
        let tbl = ManorManager.s_instance.getTblById(greenHousData.data.id);
        const text = MultilingualAllCode.Manor.greenHouse.blanket
        if (greenHousData.data.useConsumeCount[0] < tbl.ConsumeCout[0]) {
            // 可以增加
            let _consume_id = GameDef.ManorBlanketId;
            let _consume_num = tbl.Consume[0];
            if (KnapsackManager.s_instance.subGoods(_consume_id, _consume_num)) {
                greenHousData.data.useConsumeCount[0] += 1;
                ToastHelper.showTip(text.t1)
                this.showUpTip()
            } else {
                ToastHelper.showTip(text.t2)
            }
        } else {
            ToastHelper.showTip(text.t3)
        }
    }

    /**
    * 点击喷雾
    * @returns 
    */
    sprayFunction() {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(this.greenHouseId)
        if (!greenHousData.data) return;
        if (greenHousData.data.state !== ManorStateEnum.SEED) return
        let tbl = ManorManager.s_instance.getTblById(greenHousData.data.id);
        const text = MultilingualAllCode.Manor.greenHouse.spray
        if (greenHousData.data.useConsumeCount[1] < tbl.ConsumeCout[1]) {
            // 可以增加
            let _consume_id = GameDef.ManorSprayId;
            let _consume_num = tbl.Consume[1];
            if (KnapsackManager.s_instance.subGoods(_consume_id, _consume_num)) {
                greenHousData.data.useConsumeCount[1] += 1;
                ToastHelper.showTip(text.t1)
                this.showUpTip()
            } else {
                ToastHelper.showTip(text.t2)
            }
        } else {
            ToastHelper.showTip(text.t3)
        }
    }

    showUpTip() {
        cc.Tween.stopAllByTarget(this.upTip)
        this.upTip.opacity = 255
        this.upTip.y = 270
        cc.tween(this.upTip).by(1, { opacity: -255, y: 50 }).start()
    }



}
