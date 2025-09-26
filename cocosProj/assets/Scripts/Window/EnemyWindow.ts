import EnemyListItem from "../../Scripts/Components/UI/EnemyListItem";
import EventName from "../../Scripts/Config/EventName";
import EnemyManager from "../../Scripts/DataManager/EnemyManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import PlayerManager from "../DataManager/PlayerManager";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/EnemyWindow")
export default class EnemyWindow extends BaseWindow {
    @property(cc.Prefab)
    EnemyListItemPrefab: cc.Prefab = null;

    @property(cc.Label)
    countdown: cc.Label = null;

    @property(cc.Label)
    ChallengeLimit: cc.Label = null;

    @property(cc.Button)
    addBtn: cc.Button = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Node)
    clickBtn: cc.Node = null;

    private addItem: number[] = [];
    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }

    onShown(args?: any[]) {
        this.init();
        this.schedule(() => {
            this.refTime();
        }, 1);
        if (EnemyManager.s_instance.getEnemyInfo()) {
            this.framingLoad();
        }
    }

    onRefreshBtn() {
        //todo 弹出二级窗体
        WindowHelper.s_instance.openWnd("CommonConfirm", null, [
            "gkey_6234",
            () => {
                if (!PlayerManager.s_instance.subDiamond(100)) {
                    return
                }
                EnemyManager.s_instance.triggerReset()
            },
            null,
            MultilingualAllCode.Global.common_tip.confirm,
            MultilingualAllCode.Global.common_tip.cancel,
            // { id: 0, count: 100, imgName: "diamond_0" },
        ]);
    }

    refTime() {
        EnemyManager.s_instance.checkNextDay();

        let nextRefreshTime = EnemyManager.s_instance.getNextRefreshTime();
        if (!nextRefreshTime) {
            EnemyManager.s_instance.resetNextRefreshTime();
        }
        let curDateNow = GameDataManager.s_instance.getPerformTime();
        let countTime = nextRefreshTime - curDateNow;

        if (countTime <= 0) {
            this.clickBtn.active = true;
            EnemyManager.s_instance.resetNextRefreshTime();
            WindowHelper.s_instance.closeWnd(WindowName.EnemyAddTimes);
            WindowHelper.s_instance.closeWnd(WindowName.CommonConfirm);
            return;
        }

        if (countTime <= 10 * 1000) {
            WindowHelper.s_instance.closeWnd(WindowName.EnemyAddTimes);
            WindowHelper.s_instance.closeWnd(WindowName.CommonConfirm);
        }
        this.countdown.string = LanguageTool.paramAppend(MultilingualAllCode.EnemyWindow.text1, [DateTool.formatMillisecondTohhmmss(countTime)]);
    }


    init() {
        //活动剩余时间
        this.refTime();
        this.updateInfo();
    }


    @message([EventName.updateEnemy])
    updateInfo() {
        //是否可以购买次数
        let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
        let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();
        let buyLimit = EnemyManager.s_instance.getBuyLimit();
        if (buyLimit > 0) {
            this.addBtn.interactable = true;
            this.addBtn.getComponent(cc.Sprite).setMaterial(0, normalMaterial);
        } else {
            this.addBtn.interactable = false;
            this.addBtn.getComponent(cc.Sprite).setMaterial(0, greyMaterial);
        }

        //剩余次数
        let chalengeLimit = EnemyManager.s_instance.getChallengeLimit();
        this.ChallengeLimit.string = LanguageTool.paramAppend(MultilingualAllCode.EnemyWindow.text2, [chalengeLimit.toString()]);
    }

    onHide() {

    }

    /**
    *  实现分帧加载
    */
    @message([EventName.updateEnemyTwo])
    updateContent() {
        WindowHelper.s_instance.closeWnd(WindowName.EnemyAddTimes);
        WindowHelper.s_instance.closeWnd(WindowName.CommonConfirm);
        this.contentNode.removeAllChildren();
        this.addItem = [];
        this.framingLoad();
        this.init();
        this.clickBtn.active = false;
    }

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

    _initItem(index) {
        if (this.addItem[index]) return;
        if (!this.addItem[index]) {
            this.addItem[index] = index;
        }
        const item = cc.instantiate(this.EnemyListItemPrefab);
        item.getComponent(EnemyListItem).init(index);
        this.contentNode.addChild(item);
    }

    private * _getItemGenerator() {
        this.contentNode.removeAllChildren();
        this.addItem = [];
        let playerList = EnemyManager.s_instance.getPlayerList();
        for (let i = 0; i < playerList.length; ++i) {
            yield this._initItem(playerList[i].rank);
        }
    }

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.EnemyWindow);
    }

    onEnemyShopClicked() {
        WindowHelper.s_instance.openWnd("MaterialShop", null, [3]);
    }

    onAddTimesClicked() {
        WindowHelper.s_instance.openWnd("EnemyAddTimes");
    }
    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["enemyBattle"]);
    }
}