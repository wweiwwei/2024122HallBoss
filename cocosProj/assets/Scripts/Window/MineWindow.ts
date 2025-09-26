import Miner from "../../Scripts/Components/Games/Roles/Miner";
import MineBrick from "../../Scripts/Components/UI/Mine/MineBrick";
import MineSkillRange from "../../Scripts/Components/UI/Mine/MineSkillRange";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import MineManager, { MineMapType } from "../../Scripts/DataManager/MineManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { message } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import MineMapHelper from "../../Scripts/Helper/MineMapHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import PerformanceHelper from "../../Scripts/Utils/PerformanceHelper";
import PlayerManager from "../DataManager/PlayerManager";
import WindowName from "./WindowName";

export enum MINEWINDOW_UI_STATE {
    IDLE,
    HITING_BRICK,
    BRICK_BREAKING,
    NEW_FLOOR,
    TEST_NEW_FLOOR,
    OTHER_WINDOW,
}


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MineWindow")
export default class MineWindow extends BaseWindow {

    @property(cc.Node)
    MainMapNode: cc.Node = null;

    @property(cc.Prefab)
    BrickPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    PlayerPrefab: cc.Prefab = null;

    @property(cc.Node)
    PlayerParentNode: cc.Node = null;

    @property(cc.Node)
    BgNode: cc.Node = null;

    @property(cc.Node)
    AutoVideo: cc.Node = null;

    @property(cc.Label)
    AutoLabel: cc.Label = null;

    @property([cc.Node])
    MineButtons: cc.Node[] = [];

    @property(cc.Node)
    skillDragNode: cc.Node = null;

    playerNode: cc.Node;


    autoOpen: boolean = false;
    mineClosing = false;
    isStartAccelerate: boolean = true;
    bgOffset = 0;

    private windowState: MineWindowBaseState

    onShown(args?: any[]) {
        SoundTool.playMusic(GameDef.SoundMineBgm, true);
        const mapLength = MineManager.s_instance.getMineData().currentMap.length;
        for (let i = 0; i < mapLength; i++) {
            this.setMapRow(i);
        }
        this.playerNode = cc.instantiate(this.PlayerPrefab);
        this.PlayerParentNode.addChild(this.playerNode);
        MineMapHelper.s_instance.PosFix();
        const playerPos = MineMapHelper.s_instance.getPlayerPos();
        this.playerNode.setPosition(this.getPosition(playerPos[0], playerPos[1]));
        MineMapHelper.s_instance.refReachable(false);
        this.refMineAuto();
        this.switchState(new IdleState(this))
    }

    onHide() {
        // TODO 本次挖矿收益
        this.mineClosing = true;
        SoundTool.playMusic(GameDef.SoundBgm, true);
        const datas = MineManager.s_instance.getThisMiningRewardList();

        if (datas.length) {
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                MineManager.s_instance.clearMiningRewardList();
            }, [{ reward: datas }])
        }
    }

    switchState(newState: MineWindowBaseState, force = false) {
        // 其他窗口打开的状态只有强制切换可以切
        if (this.windowState instanceof OtherWindowOpenState && !force) return
        if (this.windowState) this.windowState.endState()
        this.windowState = newState
        newState.initState()
    }

    @message([EventName.MineCloseMineCoinCongradulationWindow])
    onOtherWindowClose() {
        this.switchState(new IdleState(this), true)
    }

    @message(EventName.MineBattleWindowOpen)
    onOtherWindowOpen() {
        this.switchState(new OtherWindowOpenState(this))
    }

    @message(EventName.MineBattleWin)
    battleWin() {
        this.onOtherWindowClose();
    }

    @message(EventName.MineBattleFail)
    batteleFail() {
        if (this.autoOpen) return
        this.onOtherWindowClose();
    }

    @message(EventName.MineBlockBreak)
    BlockBreak() {
        this.switchState(new TestNewFloorState(this));
    }

    openPowerWindow() {
        this.onOtherWindowOpen();
        WindowHelper.s_instance.openWnd("MinePowerRecover", () => {
            this.onOtherWindowClose()
        });
    }

    @message(EventName.MineOpenMineCoinWindow)
    openCoinWindow(count: number) {
        this.onOtherWindowOpen();
        // WindowHelper.s_instance.openWnd("MineCoin", null, [count]);
        //直接增加金币
        PlayerManager.s_instance.addMoney(count * 10);
        ToastHelper.showGoodsReward(0, count * 10)
        Dispatcher.dispatchEvent(EventName.MineCloseMineCoinCongradulationWindow);
    }

    @message(EventName.MineOpenMineExpStoneWindow)
    openExpStoneWindow(count: number) {
        this.onOtherWindowOpen();
        WindowHelper.s_instance.openWnd("MineExpStone", null, [count]);
    }

    @message(EventName.MineAccelerateStart)
    MineAccelerateStart() {
        this.isStartAccelerate = true;
    }

    @message(EventName.MineAccelerateStop)
    MineAccelerateStop() {
        this.isStartAccelerate = false;
    }

    getTimeAcclerate(time: number) {
        return time / 100;
    }

    @message(EventName.mineBrickClick)
    ClickBrick(pos: number[]) {
        this.windowState.onClickBrick(pos)
    }

    getPosition(y: number, x: number) {
        const mapLength = MineManager.s_instance.getMineData().currentMap.length;
        y = mapLength - 1 - y;
        return cc.v2(70 + x * 140, 70 + y * 140)
    }

    @message(EventName.tryBeginAutoMine)
    nextAuto() {
        // 下一个自动动作
        // if (!MineManager.s_instance.getMineData().isAuto) return;
        if (!PlayerManager.s_instance.isClearAd()) return;
        if (!this.autoOpen) return;
        MineMapHelper.s_instance.refReachable();
        this.ClickBrick(MineMapHelper.s_instance.getNextAutoPos());
    }

    onAutoBtnClick() {
        const isAuto = PlayerManager.s_instance.isClearAd()//MineManager.s_instance.getMineData().isAuto;
        const switchAuto = () => {
            const power = MineManager.s_instance.getMineData().currentPower;
            if (power < 1) {
                this.openPowerWindow();
                return;
            }
            const isAuto = PlayerManager.s_instance.isClearAd()//MineManager.s_instance.getMineData().isAuto;
            if (isAuto) {
                this.autoOpen = !this.autoOpen;
                this.nextAuto();
            }
        }
        if (isAuto) {
            switchAuto();
        } else {
            this.onOtherWindowOpen();
            WindowHelper.s_instance.openWnd("ClearAdsOriWindow", () => {
                Dispatcher.dispatchEvent(EventName.MineCloseMineCoinCongradulationWindow);
            })
            // WindowHelper.s_instance.openWnd("MineAuto", () => {
            //     switchAuto();
            //     this.refMineAuto();
            //     this.onOtherWindowClose();
            // });
        }
        this.refMineAuto();
    }

    refMineAuto() {
        const isAuto = PlayerManager.s_instance.isClearAd()//MineManager.s_instance.getMineData().isAuto;
        if (isAuto) {
            // this.AutoVideo.active = false;
            if (this.autoOpen) {
                this.AutoLabel.string = MultilingualAllCode.GameDef.MineWindowStr.autoToClose;
            } else {
                this.AutoLabel.string = MultilingualAllCode.GameDef.MineWindowStr.autoToOpen;
            }
        } else {
            // this.AutoVideo.active = true;
            this.AutoLabel.string = MultilingualAllCode.GameDef.MineWindowStr.autoNotOpen;
        }
    }

    setMapRow(index: number, isTween = false) {
        const mapData = MineManager.s_instance.getMineData().currentMap;
        const rowData = mapData[index];
        let time1 = 0.5;
        if (this.isStartAccelerate) {
            time1 = this.getTimeAcclerate(time1);
        }
        rowData.forEach((cell, x) => {
            if (cell.mapType !== MineMapType.NULL) {
                const node = cc.instantiate(this.BrickPrefab);
                this.MainMapNode.addChild(node);
                node.getComponent(MineBrick).init([index, x]);
                const finalPos = this.getPosition(index, x)
                if (isTween) {
                    node.setPosition(cc.v2(finalPos.x, finalPos.y - 140));
                    cc.tween(node).by(time1, { y: 140 }).start();
                } else {
                    node.setPosition(finalPos);
                }
            }
        })
    }


}

abstract class MineWindowBaseState {
    ctx: MineWindow
    endState(): void { }
    initState(): void { }
    onClickBrick(pos: number[]): void { }
}

class IdleState extends MineWindowBaseState {

    constructor(public ctx: MineWindow) {
        super();
    }
    initState(): void {
        MineMapHelper.s_instance.refReachable();
        if (this.ctx.mineClosing) return;
        if (!MineManager.s_instance.isBlock() && MineMapHelper.s_instance.isCanRefreshNextFloor()) {
            this.ctx.switchState(new TestNewFloorState(this.ctx))
            return
        }
        this.ctx.nextAuto()
    }
    endState(): void {

    }
    onClickBrick(pos: number[]): void {
        if (MineManager.s_instance.isBlock() && pos[0] === 5) {
            if (this.ctx.autoOpen) {
                const hasWin = MineManager.s_instance.BeginBlockBattle(true)
                if (!hasWin) {
                    ToastHelper.showTip("gkey_5814")
                    this.ctx.autoOpen = false;
                    this.ctx.refMineAuto();
                }
            } else {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mine_5);
            }
            return;
        }
        const power = MineManager.s_instance.getMineData().currentPower;
        if (power < 1) {
            this.ctx.openPowerWindow();
            this.ctx.autoOpen = false;
            this.ctx.refMineAuto();
            return;
        }

        if (MineMapHelper.s_instance.isReachable(pos)) {
            this.ctx.switchState(new HitBrickState(this.ctx, pos));
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mine_1);
        }
        return;
    }
}

class HitBrickState extends MineWindowBaseState {
    constructor(public ctx: MineWindow, public pos: number[]) {
        super();
    }
    initState(): void {
        const pos = this.pos
        const map = MineManager.s_instance.getMineData().currentMap;
        const mapData = map[pos[0]][pos[1]];
        MineMapHelper.s_instance.setPlayerPosForHit(pos);
        const playerPos = MineMapHelper.s_instance.getPlayerPos();
        const posToGo = this.ctx.getPosition(playerPos[0], playerPos[1]);
        let time1 = 0.1;
        let time2 = 0.3;
        if (this.ctx.isStartAccelerate) {
            time1 = this.ctx.getTimeAcclerate(time1);
            time2 = this.ctx.getTimeAcclerate(time2);
        }
        cc.tween(this.ctx.playerNode).to(time1, { x: posToGo.x, y: posToGo.y }).call(() => {
            this.ctx.playerNode.getComponent(Miner).playHit(playerPos[1] > pos[1]);
            this.ctx.scheduleOnce(() => {
                MineManager.s_instance.setPlayerPos(playerPos);
                const autoHasWin = MineManager.s_instance.hitBrick(pos[0], pos[1], this.ctx.autoOpen);
                if (mapData.mapType === MineMapType.UNBREAKABLE_BRICK) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Mine_2);
                    this.ctx.switchState(new TestNewFloorState(this.ctx));
                } else if (mapData.mapType === MineMapType.BATTLE) {
                    if (this.ctx.autoOpen && !autoHasWin) {
                        // 自动但没有赢，结束自动
                        console.log("自动战斗失败")
                        ToastHelper.showTip("gkey_5814")
                        this.ctx.autoOpen = false
                        this.ctx.refMineAuto();
                        this.ctx.switchState(new IdleState(this.ctx));
                        return
                    }
                    if (this.ctx.autoOpen) {
                        console.log("自动战斗胜利")
                        this.ctx.scheduleOnce(() => {
                            this.ctx.switchState(new IdleState(this.ctx))
                        }, GameDef.Mine.battleDelay)
                        return
                    }
                    this.ctx.switchState(new OtherWindowOpenState(this.ctx));
                } else {
                    this.ctx.switchState(new BrickBreakingState(this.ctx))
                }
            }, time2)
        }).start();
    }
    endState(): void {

    }
    onClickBrick(): void {

    }
}

class BrickBreakingState extends MineWindowBaseState {

    private brickToRef = 0;
    private brickRefComplete = 0;
    constructor(public ctx: MineWindow) {
        super();
    }

    initState(): void {
        Dispatcher.addEventListener(EventName.MineBrickBeginRef, this.beginRef, this)
        Dispatcher.addEventListener(EventName.MineBrickCompleteRef, this.endRef, this)
        this.ctx.scheduleOnce(this.timeout, 5)
    }

    beginRef() {
        this.brickToRef++;
    }

    endRef() {
        this.brickRefComplete++;
        if (this.brickRefComplete >= this.brickToRef) {
            this.ctx.switchState(new TestNewFloorState(this.ctx));
        }
    }

    timeout() {
        this.ctx.switchState(new TestNewFloorState(this.ctx));
    }
    onClickBrick(): void {

    }
    endState(): void {
        Dispatcher.removeEventListener(EventName.MineBrickBeginRef, this.beginRef, this)
        Dispatcher.removeEventListener(EventName.MineBrickCompleteRef, this.endRef, this)
        this.ctx.unschedule(this.timeout)
    }
}

class TestNewFloorState extends MineWindowBaseState {
    constructor(public ctx: MineWindow) {
        super();
    }
    private floorChangeCount = 0;

    initState(): void {
        this.ctx.scheduleOnce(() => {
            MineMapHelper.s_instance.refReachable();
            this.testOpenNextFloor()
        })
    }

    private testOpenNextFloor() {
        if (this.ctx.mineClosing) return;
        if (!MineManager.s_instance.isBlock() && MineMapHelper.s_instance.isCanRefreshNextFloor()) {
            const IsIndexChange = MineManager.s_instance.nextFloor();
            this.floorChangeCount++;
            if (IsIndexChange) {
                this.ctx.MainMapNode.children.forEach(BrickNode => {
                    BrickNode.getComponent(MineBrick).rowIndexChange();
                })
                MineMapHelper.s_instance.moveUpPlayer();
            }
            // this.setState(MINEWINDOW_UI_STATE.NEW_FLOOR);
            const mapData = MineManager.s_instance.getMineData().currentMap;
            const rowData = mapData[mapData.length - 1];
            rowData.forEach((cell, x) => {
                if (cell.mapType !== MineMapType.NULL) {
                    const node = cc.instantiate(this.ctx.BrickPrefab);
                    this.ctx.MainMapNode.addChild(node);
                    node.getComponent(MineBrick).init([mapData.length - 1, x]);
                    const finalPos = this.ctx.getPosition(mapData.length - 1 + this.floorChangeCount, x)
                    node.setPosition(finalPos);
                }
            })
            MineMapHelper.s_instance.refReachable();
            this.testOpenNextFloor();
        } else {
            this.showRowChange();
        }
    }

    showRowChange() {
        if (this.floorChangeCount === 0) {
            this.ctx.switchState(new IdleState(this.ctx));
        } else {
            let time1 = 0.5;
            let time2 = 0.05;
            if (this.ctx.isStartAccelerate) {
                time1 = this.ctx.getTimeAcclerate(time1);
                time2 = this.ctx.getTimeAcclerate(time2);
            }

            this.BackgroundRollUp(time1);

            this.ctx.MainMapNode.children.forEach(BrickNode => {
                cc.tween(BrickNode).by(time1, { y: 140 * this.floorChangeCount }).start();
            })
            cc.tween(this.ctx.playerNode).by(time1, { y: 140 * this.floorChangeCount }).call(() => {
                this.ctx.scheduleOnce(
                    () => {
                        MineMapHelper.s_instance.refReachable();
                        Dispatcher.dispatchEvent(EventName.refMineFloor);
                        if (MineMapHelper.s_instance.IsNeedAjustPlayerPos()) {
                            MineMapHelper.s_instance.PlayerPosAjust();
                            const playerPos = MineMapHelper.s_instance.getPlayerPos();
                            const posToGo = this.ctx.getPosition(playerPos[0], playerPos[1]);
                            cc.tween(this.ctx.playerNode).to(0.1, { x: posToGo.x, y: posToGo.y }).call(() => {
                                this.ctx.switchState(new IdleState(this.ctx));
                            }).start();
                        } else {
                            this.ctx.switchState(new IdleState(this.ctx));
                        }
                    }
                    , time2);
            }).start();
            this.floorChangeCount = 0;
        }

    }


    BackgroundRollUp(time1: number) {
        this.ctx.bgOffset += 140 * this.floorChangeCount;
        cc.tween(this.ctx.BgNode).by(time1, { y: 140 * this.floorChangeCount }).call(() => {
            if (this.ctx.bgOffset >= 840) {
                this.ctx.bgOffset = 0;
                this.ctx.BgNode.y = 0;
            }
        }).start();
    }
    onClickBrick(): void {

    }
    endState(): void {

    }

}

class OtherWindowOpenState extends MineWindowBaseState {
    constructor(public ctx: MineWindow) {
        super();
    }
    initState(): void {
    }

    onClickBrick(): void {

    }
    endState(): void {

    }
}