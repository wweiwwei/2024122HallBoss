import { ManorPlantType, ManorStateEnum, ManorVegetativeState, ManorWareHouseEnum } from "../../Scripts/aaa/GEnum";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import ManorManager, { Cropland, ManorPlant } from "../../Scripts/DataManager/ManorManager";
import { Item } from "../../Scripts/Entity/Item";
import { message } from "../../Scripts/Framework/Decorator";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BuffHelper from "../Helper/BuffHelper";
import NodeHelper from "../Utils/NodeHelper";
import ProbabilityTool from "../Utils/ProbabilityTool";
import Plante_Spine from "./Plante_Spine";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PlantPrefab extends BaseComp {
    @property(cc.Node) addPlantAnim: cc.Node = null;
    @property(cc.Node) Vegetative: cc.Node = null;
    @property(cc.Node) deinsectization: cc.Node = null;
    @property(cc.Node) Hoagland: cc.Node = null;
    @property(cc.Node) watering: cc.Node = null;
    @property(cc.SpriteFrame) plantSf: cc.SpriteFrame[] = [];
    @property(cc.Sprite) plantSp: cc.Sprite = null;
    // @property(cc.Node) unlock: cc.Node = null;
    @property(cc.Label) timeLabel: cc.Label = null;
    @property(cc.Node) gougou: cc.Node = null;
    @property([cc.SpriteFrame]) vegetativeImg: cc.SpriteFrame[] = []
    @property(cc.Node) emptyNode = null
    @property(cc.Material) breathMaterial: cc.Material = null;

    private data: Cropland = null;
    private id: number = -1;
    private plante_Anim: cc.Node = null;
    private tbl = null;
    private plantType: ManorPlantType = null;

    private allSp: cc.Sprite[] = []

    init(id: number) {
        this.id = id
        const tbl = GTable.getPlantUnlockTblById(id)
        this.deinsectization.children[0].getComponent(cc.Sprite).spriteFrame = this.vegetativeImg[0 + (tbl.Type - 1) * 3]
        this.Hoagland.children[0].getComponent(cc.Sprite).spriteFrame = this.vegetativeImg[1 + (tbl.Type - 1) * 3]
        this.watering.children[0].getComponent(cc.Sprite).spriteFrame = this.vegetativeImg[2 + (tbl.Type - 1) * 3]
        this.plantType = tbl.Type;
        this.plantSp.spriteFrame = this.plantSf[0];
        if (this.plantType == ManorPlantType.PET) {
            this.plantSp.spriteFrame = this.plantSf[1];
            this.emptyNode.y = 20;
        }
        this.data = ManorManager.s_instance.getLandData(this.id);
        // console.log("this.data:", this.data);
        if (this.data.manorData) {
            this.tbl = ManorManager.s_instance.getTblById(this.data.manorData.id);
        }

        // this.unlock.active = !this.data.isunlock;
        this.VegetativeState();
        this.updataPlant(-1, "init");
        this.schedule(this.scheduleFunction, 1);
        this.scheduleFunction()
        NodeHelper.TraverseAllChild(this.node, n => {
            const sp = n.getComponent(cc.Sprite)
            if (sp) {
                this.allSp.push(sp)
            }
        })
    }

    private breath = false

    @message(EventName.ManorShowBreath)
    startBreath(typeEnum: ManorWareHouseEnum) {
        if (this.data.manorData) return
        if (typeEnum === ManorWareHouseEnum.SEEDLINGS && this.plantType === ManorPlantType.PLANT
            || typeEnum === ManorWareHouseEnum.YOUNG && this.plantType === ManorPlantType.PET) {
            if (this.breath) return
            this.allSp.forEach(sp => {
                sp.setMaterial(0, this.breathMaterial)
            })
            this.breath = true
        } else {
            this.stopBreath()
        }
    }

    @message(EventName.ManorStopBreath)
    stopBreath() {
        if (!this.breath) return
        this.allSp.forEach(sp => {
            sp.setMaterial(0, GlobalResource.getNormalMaterial())
        })
        this.breath = false
    }

    getPlantData() {
        return this.data.manorData || null;
    }

    setPlantData(id: number) {
        this.tbl = ManorManager.s_instance.getTblById(id);
        console.log("id:", id, this.data);
        let _plantData = new ManorPlant();
        _plantData.landId = this.id; // 归属田的id
        _plantData.id = id; // id
        _plantData.state = ManorStateEnum.YOUNG; // 状态
        _plantData.startTime = GameDataManager.s_instance.getPerformIntSecond();// 种植时间
        _plantData.qualification = 0; // 初始化资质
        _plantData.qualificationTime = GameDataManager.s_instance.getPerformIntSecond();
        this.data.manorData = _plantData;
        this.updataPlant(-1, "setPlantData");
        this.saveData();
        Dispatcher.dispatchEvent(EventName.ManorPlant, [id])
        this.stopBreath()
    }

    @message([EventName.updateManorLand])
    updataPlant(landId: number = -1, string: string = "test") {
        if (landId > -1 && landId != this.id)
            return
        // console.log("string =", string)
        if (this.data.manorData) {
            this.isUpState();
            // 原因不明，下一帧执行显示才正常
            this.scheduleOnce(() => {
                var manorData: any = ManorManager.s_instance.getLandData(this.id).manorData
                if (!manorData) {
                    console.log("scheduleFunction !manorData")
                    return
                }
                Loader.loadRes("Manor/Prefabs/Plante_Spine", cc.Prefab, (res) => {
                    if (this.addPlantAnim.children.length > 0)
                        return
                    this.plante_Anim = cc.instantiate(res);
                    this.plante_Anim.name = "Plante_Spine-plante_Anim"
                    this.plante_Anim.parent = this.addPlantAnim;
                    this.plante_Anim.getComponent(Plante_Spine).setSpine(manorData.id, manorData.state);

                });
            })
            this.emptyNode.active = false
        } else {
            // 还原
            this.emptyNode.active = true
            this.addPlantAnim.removeAllChildren();
            this.VegetativeState();
            this.gougou.active = false;
            this.timeLabel.node.active = false;
        }
    }

    // 计算资质
    countQuality() {
        if (!this.data.manorData) return
        if (this.data.manorData.state === ManorStateEnum.GROWN) return
        if (this.data.manorData.vegetativeState.length > 0) {
            // let subQualification = 0; // 要扣的资质
            // for (let i = 0; i < this.data.manorData.vegetativeState.length; i++) {
            //     let state = this.data.manorData.vegetativeState[i];
            //     if (state.type == ManorVegetativeState.PEST) {
            //         // 害虫
            //         subQualification += 10;
            //     } else if (state.type == ManorVegetativeState.HYDROPENIA) {
            //         // 缺水
            //         subQualification += 5;
            //     } else if (state.type == ManorVegetativeState.HYPOALIMENTATION) {
            //         // 营养
            //         subQualification += 5;
            //     }
            // }
            // this.data.manorData.qualification += subQualification;
            // console.log(`田地异常状态资质结算，扣除资质：${subQualification}，最终结果：${this.data.manorData.qualification}`)
            this.data.manorData.vegetativeState = []; // 结算后清空异常情况状态
            this.VegetativeState()
            this.saveData();
        }
    }

    // 是否够时间添加异常状态
    isAddVegetativeState() {
        // 当前vagetativeState
        if (!this.data.manorData) return
        if (this.data.manorData.state === ManorStateEnum.GROWN) return
        let vagetativeState = this.data.manorData.vegetativeState;
        let nowTime = GameDataManager.s_instance.getPerformIntSecond();
        // 如果当前无状态 则拿下种时间
        let lastTime = this.data.manorData.vegetativeStateUpTime == 0 ? this.data.manorData.startTime : this.data.manorData.vegetativeStateUpTime;
        let thirtyMin = DateTool.OneMinute * 5; // 30分钟
        let addState = Math.floor((nowTime - lastTime) / thirtyMin); // 等到应该添加的
        this.data.manorData.vegetativeStateUpTime = GameDataManager.s_instance.getPerformIntSecond();
        while (addState > 0) {
            if (this.data.manorData.vegetativeStateCount.every(x => x === 3)) break;
            addState--;
            if (!ProbabilityTool.isHappend(0.3)) continue;
            let pool: number[] = []
            for (let i = 0; i < this.data.manorData.vegetativeStateCount.length; i++) {
                if (this.data.manorData.vegetativeStateCount[i] < 3) pool.push(i + 1)
            }
            const random = ArrayTool.getRandomElement(pool)
            this.data.manorData.vegetativeStateCount[random - 1]++;
            let newVagetativeState = {
                type: random,
                time: GameDataManager.s_instance.getPerformIntSecond()
            }
            this.data.manorData.vegetativeState.push(newVagetativeState);
        }

        this.VegetativeState();
        this.saveData();
    }

    // 是否够时间升级阶段
    isUpState() {
        if (this.tbl == null) return;

        // 判断时间
        let startTime = this.data.manorData.startTime;
        let nowTime = GameDataManager.s_instance.getPerformIntSecond();
        let remian = nowTime - startTime;
        this.isAddVegetativeState();
        if (Math.round(this.tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime()) <= remian) {
            this.countQuality(); // 异常状态计算
            this.data.manorData.state = ManorStateEnum.GROWN;
        } else if (Math.round(this.tbl.GrowthTime[ManorStateEnum.YOUNG - 1] * BuffHelper.getManorTime()) <= remian) {
            this.data.manorData.state = ManorStateEnum.GORWTH;
        } else {
            this.data.manorData.state = ManorStateEnum.YOUNG;
        }

        if (this.data.manorData.state == ManorStateEnum.GORWTH) {
            this.timeLabel.node.active = false;
            this.gougou.active = true;
        } else {
            let showTime = Math.round(this.tbl.GrowthTime[1] * BuffHelper.getManorTime()) - remian;

            this.timeLabel.node.active = showTime > 0;
            // 展示
            this.timeLabel.string = DateTool.formatColonToDDHHMMSS(showTime);
            this.gougou.active = false;
        }
    }

    scheduleFunction() {
        if (!this.data.manorData) {
            if (this.addPlantAnim.children.length > 0) {
                this.emptyNode.active = true
                this.gougou.active = false;
                this.timeLabel.node.active = false;
                this.addPlantAnim.removeAllChildren();
                this.VegetativeState();
            }
            return
        }
        // console.log("scheduleFunction this.data.manorData.startTime 1=", this.data.manorData.startTime)
        // console.log("scheduleFunction this.startTime 2=", ManorManager.s_instance.getLandData(this.id).manorData.startTime)
        // if (ManorManager.s_instance.getLandData(this.id).manorData.startTime != this.data.manorData.startTime) {
        //     console.log("test- scheduleFunction 进来一次")
        //     this.data = ManorManager.s_instance.getLandData(this.id);
        //     // this.updataPlant()
        //     this.tbl = ManorManager.s_instance.getTblById(this.data.manorData.id);
        // }
        this.data = ManorManager.s_instance.getLandData(this.id);
        // 判断时间
        this.tbl = ManorManager.s_instance.getTblById(this.data.manorData.id);
        let startTime = this.data.manorData.startTime;
        let nowTime = GameDataManager.s_instance.getPerformIntSecond();
        let remian = nowTime - startTime;
        this.isUpState()

        this.plante_Anim?.getComponent(Plante_Spine)?.setSpine(this.data.manorData.id, this.data.manorData.state);

        this.isAddVegetativeState();
        // this.countQuality();

        if (this.data.manorData.state == ManorStateEnum.GROWN) {
            this.timeLabel.node.active = false;
            this.gougou.active = true;
        } else {
            let showTime = Math.round(this.tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime()) - remian;
            // let showTime = Math.round(this.tbl.GrowthTime[1] * BuffHelper.getManorTime()) - remian;

            this.timeLabel.node.active = showTime > 0;
            // 展示
            this.timeLabel.string = DateTool.formatColonToDDHHMMSS(showTime);
            this.gougou.active = false;
        }
    }

    /**
     * 更新田快的异常
     */
    VegetativeState() {
        // 正常状态 没有异常
        this.Vegetative.active = false;
        this.deinsectization.active = false;// 除虫
        this.watering.active = false;// 浇水
        this.Hoagland.active = false;// 营养不良
        if (!this.data.manorData || this.data.manorData.state == ManorStateEnum.GROWN) return;
        let _state = this.data.manorData.vegetativeState;

        if (_state.length == 0) return;

        // 获取当前一个状态 (因为排序完了则不需要额外排序 自己获取第1个即可)
        this.Vegetative.active = true;
        switch (_state[0].type) {
            case ManorVegetativeState.PEST:
                this.deinsectization.active = true;// 除虫
                break;
            case ManorVegetativeState.HYDROPENIA:
                this.watering.active = true;// 浇水
                break;
            case ManorVegetativeState.HYPOALIMENTATION:
                this.Hoagland.active = true;// 营养不良
                break;
        }
    }

    /**
     * 除虫
     */
    pestHandle() {
        console.log("pestHandle");
        if (!this.data.manorData) return;
        const costList = this.plantType == ManorPlantType.PLANT ? GameDef.ManorPlantCostId : GameDef.ManorPetCostId
        const cost = new Item(costList[0], 1)
        if (Item.subItem([cost])) {
            this.data.manorData.vegetativeState.shift()
            this.VegetativeState();
            let str = this.plantType == ManorPlantType.PLANT ? MultilingualAllCode.Manor.plant0 : MultilingualAllCode.Manor.pet0;
            this.data.manorData.qualification -= 10;
            ToastHelper.showTip(str);
        } else {
            ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack)
        }
    }

    /**
     * 浇水
     */
    hydropeniaHandle() {
        console.log("hydropenia");
        if (!this.data.manorData) return;
        const costList = this.plantType == ManorPlantType.PLANT ? GameDef.ManorPlantCostId : GameDef.ManorPetCostId
        const cost = new Item(costList[2], 1)
        if (Item.subItem([cost])) {
            this.data.manorData.vegetativeState.shift()
            this.VegetativeState();
            let str = this.plantType == ManorPlantType.PLANT ? MultilingualAllCode.Manor.plant2 : MultilingualAllCode.Manor.pet2;
            this.data.manorData.qualification -= 10;
            ToastHelper.showTip(str);
        } else {
            ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack)
        }
    }

    /**
     * 营养不良
     */
    hypoalimentataionHandle() {
        console.log("hypoalimentataion");
        if (!this.data.manorData) return;
        const costList = this.plantType == ManorPlantType.PLANT ? GameDef.ManorPlantCostId : GameDef.ManorPetCostId
        const cost = new Item(costList[1], 1)
        if (Item.subItem([cost])) {
            this.data.manorData.vegetativeState.shift()
            this.VegetativeState();
            let str = this.plantType == ManorPlantType.PLANT ? MultilingualAllCode.Manor.plant1 : MultilingualAllCode.Manor.pet1;
            this.data.manorData.qualification -= 10;
            ToastHelper.showTip(str);
        } else {
            ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack)
        }
    }

    // removingVegetative(state: ManorVegetativeState) {
    //     let data = this.data.manorData.vegetativeState;
    //     let removed = [];
    //     for (let i = 0; i < data.length; i++) {
    //         let _vegetative = data[i];
    //         if (_vegetative.type != state) {
    //             removed.push(_vegetative);
    //         }
    //     }
    //     this.data.manorData.vegetativeState = removed;
    //     this.saveData();
    // }

    // 点击
    onClick() {
        if (!this.data.manorData) {
            const tbl = GTable.getPlantUnlockTblById(this.data.id)
            ManorUI.onWarehouseClick(null, tbl.Type === 1 ? 2 : 3, true);
            ManorUI.showAddPlantTip()
        } else {
            // 1、判断当前是否可以领取
            // 看下是不是可以领取了
            if (this.data.manorData.state == ManorStateEnum.GROWN) {
                const item = ManorManager.s_instance.harvestLand(this.data.id)
                WindowHelper.s_instance.openWnd("ManorCongratulationsWindow", null, [item])
                this.updataPlant(-1, "click");
            } else {
                // 2、若不能领取则播动画
                if (this.plante_Anim) {
                    this.plante_Anim.getComponent(Plante_Spine).playAnim("touch", true);
                }
            }
            if (this.data.manorData)
                console.log("test- 该植物种下时间=", this.data.manorData.startTime)
            console.log("test- 该植物生成时间= ", Math.round(this.tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime()))
        }
    }

    saveData() {
        ManorManager.s_instance.setLandData(this.id, this.data);
    }

}
