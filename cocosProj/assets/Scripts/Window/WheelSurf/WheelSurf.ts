import EventName from "../../../Scripts/Config/EventName";
import GameDef from "../../../Scripts/Config/GameDef";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../../Scripts/DataManager/KnapsackManager";
import NetworkManager from "../../../Scripts/DataManager/NetworkManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import WheelSurfManager from "../../../Scripts/DataManager/WheelSurfManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { LuckySpinTbl } from "../../../Scripts/tblDataManager/LuckySpinTbl";
import { MaterialTbl } from "../../../Scripts/tblDataManager/MaterialTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import DateTool from "../../../Scripts/Utils/DateTool";
import SkinManager from "../../DataManager/SkinManager";
import SineWave from "./SineWave";
import WheelSurfItem from "./WheelSurfItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WheelSurf extends BaseWindow {
    @property(cc.Prefab) wheelSurfItem: cc.Prefab = null;
    @property(cc.Label) luckyValue: cc.Label = null;
    @property(cc.Node) WheelSurfItemParent: cc.Node = null;
    @property(SineWave) SineWaveNode: SineWave = null;
    @property(cc.Node) MarkNode: cc.Node = null;
    @property(cc.Node) guangHuan: cc.Node = null;
    @property(cc.Animation) ligthAnim: cc.Animation = null;
    @property(cc.Animation) blueAnim: cc.Animation = null;
    @property(cc.Label) pinkDiamondCount: cc.Label = null;
    @property(cc.Label) juanCount: cc.Label = null;
    @property(cc.Node) oneNode: cc.Node[] = [];
    @property(cc.Node) runLigthNode: cc.Node = null;
    @property(cc.Label) runLigthLabel: cc.Label[] = [];
    @property(cc.Node) breatheNode: cc.Node = null;

    private LuckySpinData: LuckySpinTbl[] = [];
    private weight: number[] = [];
    private luckyResultArr: number[] = [];
    private Arr_Node: cc.Node[] = [];
    private index: number = 0;
    private loopCount: number;
    private circleCount: number;
    private delayTime: number;
    private count: number;

    private isGetCristal: boolean = false;
    private oldIndex: number = 0;
    private isOne: boolean = false; // 是否点击了单抽
    private isFive: boolean = false; // 是否点击了五连抽
    private luckyFiveResultArr: number[] = [];
    private pinkTb1: MaterialTbl = null;
    private juanTb1: MaterialTbl = null;
    private history: any = [];
    private showCount: number = -1;

    onShown(args?: any[]) {
        this.LuckySpinData = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllLuckySpinTbl());
        this.pinkTb1 = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()).filter(i => i.id == 30079)[0];
        this.juanTb1 = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()).filter(i => i.id == 30078)[0];

        // let items = SkinManager.s_instance.getAllGlobalSkinItems();
        // if (items.filter(i => i.id == 30111).length >= 1) {
        //     this.weight[0] = (this.LuckySpinData[this.LuckySpinData.length - 1].weight);
        //     this.LuckySpinData[0] = this.LuckySpinData[this.LuckySpinData.length - 1]
        // }
        // console.log(this.LuckySpinData);
        // for (let i = 0; i < this.LuckySpinData.length; i++) {

        // for (let i = 0; i < 8; i++) {
        //     this.addWheelSurfItem(i, this.LuckySpinData[i]);
        // }
        this.refreshWheelSurfItem()
        this.oneNode[0].active = WheelSurfManager.s_instance.get("luckySpinFree") == "0";
        this.oneNode[1].active = WheelSurfManager.s_instance.get("luckySpinFree") != "0";

        this.updateLucky();
        this.refreshData();
        this.updateCount();

        NetworkManager.request("luckyRolling/crystalHistory", {}).then((res) => {
            if (res.errCode == 0) {
                console.log("crystalHistory:", res);
                this.history = res.history;
                console.log(this.history);
                this.showRunLight();
            }
        });
        this.breatheAnim();


    }

    onHide() {

    }

    @message(EventName.refStorage)
    updateCount() {
        this.pinkDiamondCount.string = KnapsackManager.s_instance.getGoodsById(this.pinkTb1.id).toString();
        this.juanCount.string = KnapsackManager.s_instance.getGoodsById(this.juanTb1.id).toString();
    }

    /**
    * 初始化数据 
    */
    refreshData() {
        this.oldIndex = 0;
        this.index = 0;         //当前光环在哪个奖品上
        this.guangHuan.position = this.Arr_Node[this.index].position;//初始化光环位置
        this.guangHuan.angle = this.Arr_Node[this.index].angle;//初始化光环位置
        this.delayTime = 0.02;   //开始的时候延迟调用的时间(最小时间间隔)
        this.loopCount = 0;     //循环次数
        this.circleCount = 3;   //前面循环的圈数（效果圈，只为效果，和奖品无关）
        this.MarkNode.active = false;       //遮罩隐藏
    }

    /**
     * 实例化奖励节点
     * @param index 
     */
    addWheelSurfItem(index: number, data: LuckySpinTbl) {
        let item = cc.instantiate(this.wheelSurfItem);
        item.parent = this.WheelSurfItemParent;
        item.getComponent(WheelSurfItem).init(data);
        item.angle = -45 * index;
        this.weight.push(data.weight);
        this.luckyResultArr.push(index);
        this.Arr_Node.push(item);
    }

    /**
     * 打开幸运商店
     */
    @CLICKLOCK(0.5)
    openLuckyShop() {
        WindowHelper.s_instance.openWnd("MaterialShop", null, [5]);
    }

    /**
     * 一次抽取
     */
    @CLICKLOCK(0.5)
    async onClickSingleSampling() {
        let isTure = false;
        if (WheelSurfManager.s_instance.get("luckySpinFree") == "0") {
            isTure = true;
            WheelSurfManager.s_instance.set("luckySpinFree", "1");
        } else {
            isTure = KnapsackManager.s_instance.subGoods(this.juanTb1.id, 1);
        }

        if (isTure) {
            this.isOne = true;
            this.MarkNode.active = true;
            this.guangHuan.active = true;
            this.circleCount = 2;
            this.loopCount = 0;
            this.delayTime = 0.02;
            await this.getFullServiceLuckyVoint(1);

            let luckyResult = ArrayTool.randomByWeight(this.luckyResultArr, this.weight);
            let data = WheelSurfManager.s_instance.get("luckyData");
            let _luckyData_luckyCount = WheelSurfManager.s_instance.getValue(data.luckyCount.key, data.luckyCount.num);
            // 是否
            if (this.isGetCristal || _luckyData_luckyCount == GameDef.MAX_WheelSurfLuckyValue) {
                data.luckyCount = WheelSurfManager.s_instance.setValue(0);
                WheelSurfManager.s_instance.set("luckyData", data);
                luckyResult = 0;
                this.updateLucky();
                NetworkManager.request("luckyRolling/reportCrystal", {});
            }
            if (this.index == 0) {
                this.oldIndex = 0;
            } else {
                this.oldIndex = this.LuckySpinData.length - this.index;
            }

            await new Promise<void>(res => {
                this.repetition(luckyResult, () => {
                    this.isOne = false;
                    //隐藏遮罩 
                    this.MarkNode.active = false;
                    let award = [];
                    if (this.LuckySpinData[luckyResult].reward[0] == 0) {
                        award.push({ id: this.LuckySpinData[luckyResult].reward[0], count: this.LuckySpinData[luckyResult].reward[1] * PlayerManager.s_instance.getLevel() });
                    } else {
                        award.push({ id: this.LuckySpinData[luckyResult].reward[0], count: this.LuckySpinData[luckyResult].reward[1] });
                    }
                    WindowHelper.s_instance.openWnd("Congratulation", () => {
                        let data = award.find((info) => { return info.id == 30111 })
                        if (data) {
                            this.skinAddGlobalSkin(data.id)
                            this.refreshWheelSurfItem(true)
                        }
                    }, [{ reward: award, skipCombine: true }]);
                    this.oneNode[0].active = WheelSurfManager.s_instance.get("luckySpinFree") == "0";
                    this.oneNode[1].active = WheelSurfManager.s_instance.get("luckySpinFree") != "0";
                    this.breatheAnim();
                    res();
                });
            });
        } else {
            // 打开弹窗
            if (KnapsackManager.s_instance.getGoodsById(this.pinkTb1.id) >= GameDef.costPinkToLuckySpin.one) {

                let str = LanguageTool.paramAppend(MultilingualAllCode.WheelSurf.text1, [
                    `${GameDef.costPinkToLuckySpin.one}${this.pinkTb1.Name}`,
                    "1",
                    `${this.juanTb1.Name}?`
                ])

                WindowHelper.s_instance.openWnd("CommonConfirm", null, [str, () => {
                    if (KnapsackManager.s_instance.subGoods(this.pinkTb1.id, GameDef.costPinkToLuckySpin.one)) {
                        KnapsackManager.s_instance.addGoods(this.juanTb1.id, 1);
                        this.onClickSingleSampling();
                    }
                }, null]);
            } else {
                ToastHelper.showTip(this.pinkTb1.Name + MultilingualAllCode.Global.toasttip.lacktip);
                WindowHelper.s_instance.openWnd("CommonConfirm", null, [`${MultilingualAllCode.WheelSurf.text2}`, () => {
                    this.jumpDimShop();
                }, null]);
            }
        }
    }

    skinAddGlobalSkin(skinId: number) {
        let items = SkinManager.s_instance.getAllGlobalSkinItems();
        if (items.filter(i => i.id == skinId).length <= 0) {
            items.push({ id: skinId });
            SkinManager.s_instance.setAllGlobalSkinItems(items);
        }
    }

    refreshWheelSurfItem(isdestroy: boolean = false) {
        // return
        let items = SkinManager.s_instance.getAllGlobalSkinItems();
        if (items.filter(i => i.id == 30111).length >= 1) {
            // this.LuckySpinData[0] = this.LuckySpinData[this.LuckySpinData.length - 1]
            this.LuckySpinData[0].reward[0] = 30075
            this.LuckySpinData[0].reward[1] = 1
        }

        this.Arr_Node.forEach(element => {
            element.destroy()
        });
        this.Arr_Node = []
        // }
        for (let i = 0; i < 8; i++) {
            this.addWheelSurfItem(i, this.LuckySpinData[i]);
        }
    }

    /**
     * 五次抽取
     */
    @CLICKLOCK(0.5)
    async onClickFiveSampling() {
        let isTure = KnapsackManager.s_instance.subGoods(this.juanTb1.id, 5);
        if (isTure) {
            this.luckyFiveResultArr = [];
            for (let i = 0; i < 5; i++) {
                await this.getFullServiceLuckyVoint(1);
                let luckyResult = ArrayTool.randomByWeight(this.luckyResultArr, this.weight);
                let data = WheelSurfManager.s_instance.get("luckyData");
                let _luckyData_luckyCount = WheelSurfManager.s_instance.getValue(data.luckyCount.key, data.luckyCount.num);
                // 是否
                if ((this.isGetCristal || _luckyData_luckyCount == GameDef.MAX_WheelSurfLuckyValue) && this.luckyFiveResultArr.indexOf(0) == -1) {
                    data.luckyCount = WheelSurfManager.s_instance.setValue(0);
                    WheelSurfManager.s_instance.set("luckyData", data);
                    luckyResult = 0;
                    NetworkManager.request("luckyRolling/reportCrystal", {});
                }
                this.luckyFiveResultArr.push(luckyResult);
            }

            if (this.index == 0) {
                this.oldIndex = 0;
            } else {
                this.oldIndex = this.LuckySpinData.length - this.index;
            }

            this.isFive = true;
            this.MarkNode.active = true;
            this.guangHuan.active = true;
            this.circleCount = 2;
            this.loopCount = 0;
            this.delayTime = 0.02;

            this.updateLucky();
            console.log("this.luckyFiveResultArr:", this.luckyFiveResultArr);
            this.repetitionFive(this.luckyFiveResultArr);
        } else {
            // 打开弹窗
            if (KnapsackManager.s_instance.getGoodsById(this.pinkTb1.id) >= GameDef.costPinkToLuckySpin.five) {
                let str = LanguageTool.paramAppend(MultilingualAllCode.WheelSurf.text1, [
                    `${GameDef.costPinkToLuckySpin.five}${this.pinkTb1.Name}`,
                    "5",
                    `${this.juanTb1.Name}?`
                ])
                WindowHelper.s_instance.openWnd("CommonConfirm", null, [str, () => {
                    if (KnapsackManager.s_instance.subGoods(this.pinkTb1.id, GameDef.costPinkToLuckySpin.five)) {
                        KnapsackManager.s_instance.addGoods(this.juanTb1.id, 5);
                        this.onClickFiveSampling();
                    }
                }, null]);
            } else {
                ToastHelper.showTip(this.pinkTb1.Name + MultilingualAllCode.Global.toasttip.lacktip);
                WindowHelper.s_instance.openWnd("CommonConfirm", null, [`${MultilingualAllCode.WheelSurf.text2}`, () => {
                    this.jumpDimShop();
                }, null]);
            }
        }
    }

    /**
     * 遮罩
     */
    @CLICKLOCK(1)
    onClickMark() {
        // 加速
        if (this.isOne) return;
        if (this.isFive) {
            this.isFive = false;
            let award = [];
            for (let i = 0; i < this.luckyFiveResultArr.length; i++) {
                let luckyResult = this.LuckySpinData[this.luckyFiveResultArr[i]];
                if (luckyResult.reward[0] == 0) {
                    award.push({ id: luckyResult.reward[0], count: luckyResult.reward[1] * PlayerManager.s_instance.getLevel() });
                } else {
                    award.push({ id: luckyResult.reward[0], count: luckyResult.reward[1] });
                }
            }
            this.breatheAnim();
            // icon 不能合在一起
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: award, skipCombine: true }]);
            this.MarkNode.active = false;
        }
    }

    async getFullServiceLuckyVoint(count: number) {
        this.reportFullServiceLuckyVoint(count);
        //  上传当前幸运值到服务器
        await NetworkManager.request("luckyRolling/roll", { lucky: count }).then((res) => {
            if (res.errCode == 0) {
                this.isGetCristal = res.cristal;
            } else {
                this.isGetCristal = false;
            }
        });
    }

    /**
     * 上传全服幸运值
     * @param count 上报抽取数值
     */
    async reportFullServiceLuckyVoint(count: number) {
        // 这个是加密后 最终还是以加密为准
        let data = WheelSurfManager.s_instance.get("luckyData");
        let _luckyData_luckyCount = WheelSurfManager.s_instance.getValue(data.luckyCount.key, data.luckyCount.num);
        _luckyData_luckyCount += count;
        data.luckyCount = WheelSurfManager.s_instance.setValue(_luckyData_luckyCount);

        // 这个值是本地记录
        if (count == 1) {
            let _luckyData_oneClickCount = WheelSurfManager.s_instance.getValue(data.oneClickCount.key, data.oneClickCount.num);
            _luckyData_oneClickCount += count;
            data.oneClickCount = WheelSurfManager.s_instance.setValue(_luckyData_oneClickCount);
        } else if (count == 5) {
            let _luckyData_fiveClickCount = WheelSurfManager.s_instance.getValue(data.fiveClickCount.key, data.fiveClickCount.num);
            _luckyData_fiveClickCount += count;
            data.fiveClickCount = WheelSurfManager.s_instance.setValue(_luckyData_fiveClickCount);
        }
        WheelSurfManager.s_instance.set("luckyData", data);
        this.updateLucky();
    }

    /**
     * 抽奖的前端效果展示
     * @param {*} luckyResult 抽奖结果
     */
    repetition(luckyResult: number, callback?: Function) {
        this.ligthAnim.getAnimationState("WheelSurf_Anim").speed = 4;
        this.blueAnim.getAnimationState("WheelSurf_Lucky_Anim").speed = 4;
        this.scheduleOnce(() => {
            if (!this.MarkNode.active) return;
            this.index++;
            //循环到最后一个值之后从0开始
            if (this.index >= this.Arr_Node.length) {
                this.index = 0;
            }
            if (this.oldIndex == 0) {
                // //空转三圈，大于三圈之后开始增加间隔时间达到减速的效果
                // if (this.loopCount >= this.Arr_Node.length * this.circleCount) {
                //     //加速度，为最大时间间隔➗空转之外需要运行的间隔（空转之外需要运行的间隔是一圈➕抽奖的结果）
                //     this.delayTime += this.delayTime_max / (luckyResult + this.Arr_Node.length);
                // }
                //当前运行次数++
                this.loopCount++;
                //总的运行次数 = 空转三圈 + 一圈缓冲 + 抽奖结果

                this.count = this.Arr_Node.length * this.circleCount + luckyResult;
            } else {
                this.oldIndex--;
            }

            //判断是不是运行完了
            if (this.loopCount > this.count) {
                cc.tween(this.guangHuan)
                    .repeat(3,
                        cc.tween().to(0.08, { opacity: 0 })
                            .to(0.08, { opacity: 255 })
                    )
                    .call(() => {
                        this.ligthAnim.getAnimationState("WheelSurf_Anim").speed = 1;
                        this.blueAnim.getAnimationState("WheelSurf_Lucky_Anim").speed = 1;
                        if (callback) callback();
                    })
                    .start()
                return;
            } else {
                //切换光环位置
                this.guangHuan.position = this.Arr_Node[this.index].position;
                this.guangHuan.angle = this.Arr_Node[this.index].angle;
                //重新调用本方法（因为schedule不能动态修改运行间隔时间）
                this.repetition(luckyResult, callback);
            }
        }, this.delayTime);  //执行次数为0，实际执行次数为1
    }

    circleProperty(luckyResult: number) {
        this.loopCount = 0;
        this.delayTime = 0.01;
        this.circleCount = 0;
        if (this.index == 0) {
            this.oldIndex = 0;
        } else {
            this.oldIndex = this.Arr_Node.length - this.index;
        }
        // TODO
        // if (luckyResult + 1 > this.index) {
        //     // 当前位置 小于 奖励的位置 
        //     console.log("当前奖励小于现在的位置");
        //     this.oldIndex = 0;
        // } else if (luckyResult + 1 == this.index) {
        //     // 下一个奖励等于现在
        //     console.log("当前奖励等于现在的位置");
        // } else {
        //     console.log("当前奖励大于现在的位置");
        //     // 当前位置 大于 奖励的位置
        // }
    }

    /**
    * 五连抽奖的前端效果展示
    * @param {*} luckyResultArr 抽奖结果
    */
    async repetitionFive(luckyResultArr: number[]) {
        return await new Promise<void>(res => {
            let luckyResult = luckyResultArr[0];
            this.repetition(luckyResult, res);
        })
            .then(async () => {
                return await new Promise<void>(res => {
                    let luckyResult = luckyResultArr[1];
                    this.circleProperty(luckyResult);
                    this.repetition(luckyResult, res);
                })
            })
            .then(async () => {
                return await new Promise<void>(res => {
                    let luckyResult = luckyResultArr[2];
                    this.circleProperty(luckyResult);
                    this.repetition(luckyResult, res);
                })
            })
            .then(() => {
                return new Promise<void>(res => {
                    let luckyResult = luckyResultArr[3];
                    this.circleProperty(luckyResult);
                    this.repetition(luckyResult, res);
                })
            })
            .then(() => {
                return new Promise<void>(res => {
                    let luckyResult = luckyResultArr[4];
                    this.circleProperty(luckyResult);
                    this.repetition(luckyResult, res);
                })
            })
            .then(() => {
                let award = [];
                for (let i = 0; i < this.luckyFiveResultArr.length; i++) {
                    let luckyResult = this.LuckySpinData[this.luckyFiveResultArr[i]];
                    if (luckyResult.reward[0] == 0) {
                        award.push({ id: luckyResult.reward[0], count: luckyResult.reward[1] * PlayerManager.s_instance.getLevel() });
                    } else {
                        award.push({ id: luckyResult.reward[0], count: luckyResult.reward[1] });
                    }
                }
                this.ligthAnim.getAnimationState("WheelSurf_Anim").speed = 1;
                this.blueAnim.getAnimationState("WheelSurf_Lucky_Anim").speed = 1;
                this.isFive = false;
                //隐藏遮罩 
                this.MarkNode.active = false;
                //隐藏遮罩 
                this.MarkNode.active = false;
                // icon 不能合在一起
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                    console.log("award =", award)
                    let data = award.find((info) => { return info.id == 30111 })
                    if (data) {
                        this.skinAddGlobalSkin(data.id)
                        this.refreshWheelSurfItem(true)
                    }
                }, [{ reward: award, skipCombine: true }]);
                this.breatheAnim();
            })
    }

    /**
     * 更新幸运值展示
     */
    updateLucky() {
        let data = WheelSurfManager.s_instance.get("luckyData");
        let _luckyData_luckyCount = WheelSurfManager.s_instance.getValue(data.luckyCount.key, data.luckyCount.num);
        this.luckyValue.string = `${_luckyData_luckyCount}`;

        this.SineWaveNode.height = (1 / 109) * _luckyData_luckyCount;
    }

    /**跳转商城 */
    jumpDimShop() {
        WindowHelper.s_instance.openWnd("ChargeOrigin", null, [{ shopType: 'normal', defaultPage: 2 }]);
    }

    private random = 2;
    /**跑马灯 */
    showRunLight() {
        if (this.history.length == 0) {
            this.runLigthNode.active = false;
            return;
        }

        this.runLigthLabel[0].string = this.getString();
        this.runLigthLabel[1].string = this.getString();
        this.moveRunLight(this.runLigthLabel[0]);
        this.moveRunLight(this.runLigthLabel[1]);
    }

    moveRunLight(nodeLabel: cc.Label) {
        cc.tween(nodeLabel.node)
            .delay(this.random)
            // .by(1, { y: 0 })
            .by(1, { y: 60 })
            .call(() => {
                if (nodeLabel.node.y == 60) {
                    nodeLabel.node.y = -60;
                    nodeLabel.string = this.getString();
                }
                this.moveRunLight(nodeLabel);
            })
            .start();
    }

    getString() {
        this.showCount++;
        console.log("showCount:", this.showCount);
        if (this.showCount >= this.history.length) {
            this.showCount = 0;
        }
        let str = this.replaceText(this.history[this.showCount]);
        return str;
    }

    replaceText(data) {
        //2022-1-2 19:22:33 恭喜哈哈哈系哈哈 获得 荣耀水晶
        let id = this.LuckySpinData[0].reward[0];
        let tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMaterialTbl()).filter(i => i.id == id)[0];
        return LanguageTool.paramAppend(MultilingualAllCode.WheelSurf.text3, [
            DateTool.formatDate(data.time),
            data.playerName,
            tbl ? tbl.Name : ""
        ]);
    }

    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["WheelSurf"]);
    }

    // 呼吸
    breatheAnim() {
        let count = KnapsackManager.s_instance.getGoodsById(30947);
        if (count > 0) {
            cc.tween(this.breatheNode)
                .repeatForever(cc.tween()
                    .to(.5, { scale: 0.9 })
                    .to(.5, { scale: 1 }))
                .start()
        } else {
            cc.Tween.stopAllByTarget(this.breatheNode);
        }
    }
}
