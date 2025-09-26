import BattleMan from "../../Scripts/Components/Games/Roles/BattleMan";
import BattleList from "../../Scripts/Components/UI/Negotiation/BattleList";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { message, Debounce } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleBuffStrBuilder from "../../Scripts/Helper/Battle/BattleBuffStrBuilder";
import { BattleProcessor } from "../../Scripts/Helper/Battle/BattleProcessor";
import { ReplayInfoType } from "../../Scripts/Helper/Battle/BattleReplay";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/NegotiationWindow")
export default class NegotiationWindow extends BaseWindow {

    @property(cc.Node) StartEffectNode: cc.Node = null;
    @property(cc.Node) BattleEffectNode: cc.Node = null;
    @property(cc.Node) leftRoleContainer: cc.Node = null;
    @property(cc.Node) rightRoleContainer: cc.Node = null;
    @property(BattleList) leftBattleList: BattleList = null;
    @property(BattleList) rightBattleList: BattleList = null;
    @property(cc.Prefab) BattleManPrefab: cc.Prefab = null;
    @property(cc.Node) speedUpCheckNode: cc.Node = null;

    @property(cc.Button) buffBtn: cc.Button = null;
    @property(cc.Node) buffNode: cc.Node = null;
    @property(cc.RichText) buffText: cc.RichText = null;

    private playerRole: BattleMan;
    private enemyRole: BattleMan;
    private processor: BattleProcessor;
    private skillBuffInfoList: BattleBuffStrBuilder[] = [];
    onShown(args?: any[]) {
        this.processor = args[0];
        this.BattleEffectNode.active = false;
        this.scheduleOnce(() => {
            this.init();
        }, 0.5);
        //准备战斗界面衔接到战斗界面时并非完美衔接，玩家有可能在此期间操作功能按钮。这里处理一下重复打开准备战斗页面的问题
        WindowHelper.s_instance.closeWnd(WindowName.CommonReadyFight);
        WindowHelper.s_instance.closeWnd(WindowName.ReadyFight);
        WindowHelper.s_instance.closeWnd(WindowName.MineReadyFight);
        WindowHelper.s_instance.closeWnd(WindowName.ChallengeReadyFightWindow);
    }

    init() {
        // this.speedUpCheckNode.active = BattleHelper.s_instance.getTimeScale() === 8;
        this.BattleEffectNode.active = false;
        this.leftBattleList.init(true, this.processor.battleStaff.attackStaff);
        this.rightBattleList.init(false, this.processor.battleStaff.defendStaff);
        this.StartEffectNode.active = true;
        SoundTool.playEffect(GameDef.SoundBattleReady);
        this.StartEffectNode.getComponent(cc.Animation).on("stop", () => {
            SoundTool.playMusic(GameDef.SoundFight);
            this.StartEffectNode.active = false;
            const leftRole = cc.instantiate(this.BattleManPrefab);
            const rightRole = cc.instantiate(this.BattleManPrefab);
            this.leftRoleContainer.addChild(leftRole);
            this.rightRoleContainer.addChild(rightRole);
            this.playerRole = leftRole.getComponent(BattleMan);
            this.enemyRole = rightRole.getComponent(BattleMan);
            this.playerRole.init(true);
            this.enemyRole.init(false);
            this.processor.init(true);
            this.processor.beforeBattle();
            this.nextRound();
        })
    }

    private leftReady = false;
    private rightReady = false;

    ready(isLeft: boolean) {
        if (isLeft) {
            this.leftReady = true;
        } else {
            this.rightReady = true;
        }
        if (this.leftReady && this.rightReady) {
            this.leftReady = false;
            this.rightReady = false;
            this.nextRound();
        }
    }

    nextRound() {
        this.BattleEffectNode.active = false;
        while (this.processor.replayerInfoList.length === 0) {
            this.processor.nextRound();
        }
        // console.log(this.processor.replayerInfoList.map(s => s));
        const info = this.processor.replayerInfoList.shift();
        if (info.type === ReplayInfoType.Battle_End) {
            this.EndBattle();
            return;
        }
        if (info.type === ReplayInfoType.Attack_Quit) {
            this.leftBattleList.subIcon();
        } else if (info.type === ReplayInfoType.Defend_Quit) {
            this.rightBattleList.subIcon();
        }
        if (info.type === ReplayInfoType.Attack_Damage || info.type == ReplayInfoType.Defend_Damage) {
            this.BattleEffectNode.active = true;
        }
        this.playerRole.replay(info, () => this.ready(true));
        this.enemyRole.replay(info, () => this.ready(false));
    }

    private isEnd = false;

    EndBattle() {
        if (this.isEnd) return;
        this.isEnd = true;
        if (this.playerRole) {
            this.playerRole.stop();
        }
        if (this.enemyRole) {
            this.enemyRole.stop();
        }
        BattleHelper.s_instance.MapSettlement();
    }

    onHide() {

    }

    onSkipClicked() {
        this.EndBattle();
    }
    onToggleDisplayBuff(event: cc.Event, data: string) {
        if (this.skillBuffInfoList.length === 0) {
            ToastHelper.showTip(LanguageTool.setLabelString(MultilingualAllCode.NegotiationWindow.text1))
            this.buffNode.active = false
            return
        }
        this.buffNode.active = !this.buffNode.active
    }
    @message([EventName.sendBattleSkillBuffEffect])
    updateBuffTextInfo(param: BattleBuffStrBuilder) {
        this.skillBuffInfoList.push(param)
        this.updateBuffText()
    }
    @Debounce(0.5)
    updateBuffText() {
        let buffStrList: string[] = [];
        this.skillBuffInfoList.forEach(item => {
            let str = item.getEffectStr();
            if (str !== '') {
                buffStrList.push(LanguageTool.setLabelString(str))
            }
        })
        this.buffText.string = LanguageTool.setLabelString(buffStrList.join('\n'));
    }
    // onSpeedChangeClick() {
    //     if (this.speedUpCheckNode.active) {
    //         BattleHelper.s_instance.setTimeScale(1);
    //     } else {
    //         BattleHelper.s_instance.setTimeScale(8);
    //     }
    //     this.speedUpCheckNode.active = !this.speedUpCheckNode.active;
    // }

}

