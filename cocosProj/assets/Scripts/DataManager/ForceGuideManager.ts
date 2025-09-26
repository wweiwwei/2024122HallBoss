import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import DialogueHelper from "../Helper/DialogueHelper";
import WindowHelper from "../Helper/WindowHelper";
import { ForceGuideTbl } from "../tblDataManager/ForceGuideTbl";
import ArrayTool from "../Utils/ArrayTool";
import Global from "../Utils/Global";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import MissionManager from "./MissionManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";
import SDKManager from "./SDKManager";

export default class ForceGuideManager extends BaseMgr {
    private static _instance: ForceGuideManager;
    protected id = "ForceGuide";
    protected localDataKey = GameDef.ForceGuideData;

    public static get s_instance(): ForceGuideManager {
        if (!ForceGuideManager._instance) {
            ForceGuideManager._instance = new ForceGuideManager();
        }
        return ForceGuideManager._instance;
    }
    private rowIndexMap = [1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019];
    private readonly guideIdSequence: number[] = [];//任务id序列
    constructor() {
        super();
        this.guideData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
        let guideId: number = 1001;
        this.guideIdSequence.push(guideId)
        while (guideId !== -1) {
            guideId = GameDataManager.s_instance.getConfigPool().getForceGuideTblById(guideId).next
            this.guideIdSequence.push(guideId)
        }
    }
    static release() {
        this._instance = null;
    }
    initData() {
        this.forceGuideTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllForceGuideTbl());
        if (!this.guideData) {
            this.guideData = new GuideData();
        }
        if (!this.guideData.curGuideId) {//原引导进度记录方式改变
            if (this.rowIndexMap[this.guideData.index]) {
                this.guideData.curGuideId = this.rowIndexMap[this.guideData.index]
            } else {
                this.guideData.curGuideId = -1
            }
        }
        if (this.guideData.curGuideId !== -1) {//某些引导处于二级界面，此时玩家重启应用无法继续引导，在此初始化中回退
            let tbl = GameDataManager.s_instance.getConfigPool().getForceGuideTblById(this.guideData.curGuideId);
            if (tbl && !isNaN(tbl.back)) {
                this.guideData.curGuideId = tbl.back
            }
        }
        let isCheckFacilityLv = false;
        if (this.isGuiding()) {
            this.forceGuideTbls.forEach(tbl => {
                if (tbl.TriggerCondition[0] === '3') {
                    Dispatcher.addEventListener(tbl.TriggerCondition[1], () => {
                        this.checkShowGuide('3', tbl.TriggerCondition[1]);
                    }, this)
                }
                if (tbl.TriggerCondition[0] === '4') {
                    Dispatcher.addEventListener(EventName.updateFacilitySucc, (id: number) => {
                        this.checkShowGuide('4', String(id));
                    }, this)
                }
                if (tbl.GuideEnd[0] === "4") {
                    Dispatcher.addEventListener(tbl.GuideEnd[1], () => {
                        this.checkGuideEnd('4', tbl.GuideEnd[1]);
                    }, this)
                }
                if (tbl.GuideEnd[0] === '7') {
                    Dispatcher.addEventListener(EventName.updateFacilitySucc, (id: number) => {
                        this.checkGuideEnd('7', String(id));
                    }, this)
                }
                if (tbl.GuideEnd[0] === '8' && !isCheckFacilityLv) {//不断检查建筑等级
                    setInterval(() => {
                        this.checkGuideEnd('8', '');
                    }, 1500)
                    isCheckFacilityLv = true;
                }
            })
        }
    }

    getData() {
        return this.guideData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.guideData);
    }

    private guideData: GuideData;
    private forceGuideTbls: ForceGuideTbl[];

    getGuideTbl() {
        return GameDataManager.s_instance.getConfigPool().getForceGuideTblById(this.guideData.curGuideId);
    }

    checkGuideEnd(type: string, id: string) {
        console.log("checkGuideEnd type=", type, "  id =", id)
        if (!this.isGuiding()) return;
        console.log("!this.isGuiding() =", !this.isGuiding())
        if (!cc.find("Canvas/ForceGuideWindow")) return;
        const tbl = this.getGuideTbl();

        let isEndType8 = false
        if (tbl.GuideEnd[0] === type && type === '8') {//这个不靠事件触发，而是不断检查，这个特殊处理
            let facilityState = tbl.GuideEnd[1].split('_')
            if (FacilityManager.s_instance.getFacilityLevel(Number(facilityState[0])) >= Number(facilityState[1])) {
                isEndType8 = true;
            }
        }
        console.log("this.guideData.curGuideId =", this.guideData.curGuideId)
        if ((tbl.GuideEnd[0] === type && tbl.GuideEnd[1] === id) || (tbl.GuideEnd[0] === type && type === '8' && isEndType8)) {
            this.guideData.curGuideId = tbl.next;
            SDKManager.s_instance.onEvent("Guide", { index: this.guideData.curGuideId.toString() });
            if (tbl.CloseGuideWindow) {
                WindowHelper.s_instance.closeWnd(WindowName.ForceGuide);
            }
            if (tbl.SpecialDeal === "CloseMissionWindow") {
                WindowHelper.s_instance.closeWnd(WindowName.Mission);
            } else if (tbl.SpecialDeal === "CloseMakeWindow") {
                WindowHelper.s_instance.closeWnd(WindowName.Make);
            } else if (tbl.SpecialDeal === "FirstStep") {
                WindowHelper.s_instance.closeWnd(WindowName.Mission);
            } else if (tbl.SpecialDeal === "CloseAllWindow") {
                WindowHelper.s_instance.closeAllWnd();
            }
            this.checkShowGuide(`1`, `0`);
            DialogueHelper.s_instance.forceGuideEnd(tbl.id);
        }
    }

    checkShowGuide(type: string, id: string, initGameCheck = false) {
        if (!this.isGuiding()) return;
        if (!this.isGuideCanComplete()) return;
        if (PropertyManager.s_instance.get("isOpenNewMiniGame") && !Global.s_instance.serverData.newUser) {
            GAssets.load("miniGame/minigame", cc.Prefab, (err, prefab: cc.Prefab) => {
                if (err) {
                    console.log("小游戏加载报错");
                    return;
                }
                let mini = cc.instantiate(prefab);
                mini.getComponent("LoadCtr").guideSkipData(type, id, initGameCheck);
                cc.find("Canvas").addChild(mini);
            });
        } else {
            const tbl = this.getGuideTbl();
            if ((initGameCheck && !PlayerManager.s_instance.isFirstGame) || (tbl.TriggerCondition[0] === type && tbl.TriggerCondition[1] === id)) {
                if (tbl.SpecialDeal === "OpenMissionWindow") {
                    if (!cc.find("Canvas/MissionWindow")) {
                        WindowHelper.s_instance.openWnd("Mission");
                    }
                } else if (tbl.SpecialDeal === "FirstStep") {
                    if (!cc.find("Canvas/MissionWindow")) {
                        WindowHelper.s_instance.openWnd("Mission");
                    }
                }
                if (cc.find("ForceGuideWindow")) {
                    Dispatcher.dispatchEvent(EventName.refForceGuide);
                } else {
                    WindowHelper.s_instance.openWnd("ForceGuide");
                    if (id === "1031") {
                        WindowHelper.s_instance.closeWnd("ForceGuide");
                    }
                }
            }
        }
    }

    guideSkip(type: string, id: string, initGameCheck = false) {
        console.log(type, id, initGameCheck);

        const tbl = this.getGuideTbl();
        if ((initGameCheck && !PlayerManager.s_instance.isFirstGame) || (tbl.TriggerCondition[0] === type && tbl.TriggerCondition[1] === id)) {
            if (tbl.SpecialDeal === "OpenMissionWindow") {
                if (!cc.find("Canvas/MissionWindow")) {
                    WindowHelper.s_instance.openWnd("Mission");
                }
            } else if (tbl.SpecialDeal === "FirstStep") {
                if (!cc.find("Canvas/MissionWindow")) {
                    WindowHelper.s_instance.openWnd("Mission");
                }
            }
            if (cc.find("ForceGuideWindow")) {
                Dispatcher.dispatchEvent(EventName.refForceGuide);
            } else {
                WindowHelper.s_instance.openWnd("ForceGuide");
            }
        }
    }

    isGuiding() {
        return !(this.guideData.curGuideId === -1);
    }

    isGuideCanComplete() {
        if (!this.isGuiding()) return false;
        const isOverLevel = PlayerManager.s_instance.getLevel() > 0;
        if (isOverLevel) {
            this.guideData.curGuideId = -1;
            this.saveData();
            return false;
        }
        const tbl = this.getGuideTbl();
        if (tbl.GuideEnd[0] === '1') {
            if (MissionManager.s_instance.isMissionComplete(Number(tbl.GuideEnd[1]))) {
                this.guideData.curGuideId = -1;
                this.saveData();
                return false;
            }
            return !MissionManager.s_instance.isMissionComplete(Number(tbl.GuideEnd[1]));
        } else if (tbl.GuideEnd[0] === '2') {
            if (FacilityManager.s_instance.getFacilityLevel(Number(tbl.GuideEnd[1])) > 0) {
                this.guideData.curGuideId = -1;
                this.saveData();
                return false;
            }
            return FacilityManager.s_instance.getFacilityLevel(Number(tbl.GuideEnd[1])) < 1;
        }
        return true;
    }

    getFocusNode() {
        const tbl = this.getGuideTbl();
        if (!tbl) {
            return null;
        }
        return cc.find(tbl.Node);
    }

    isNeedAjustView() {
        return this.isGuiding();
    }

    needBlock() {
        const tbl = this.getGuideTbl();
        if (tbl && tbl.UnBlock === 1) {
            return false;
        }
        else if (tbl && tbl.SpecialDeal === "WaitMakeWindowCanOpen") {
            return WindowHelper.s_instance.isOnlyForceGuideWindowAndMakeWindow();
        } else if (tbl && tbl.SpecialDeal === "WaitOnlyGuideWindowCanOpen") {
            return WindowHelper.s_instance.isOnlyForceGuideWindow();
        }
        return this.isGuiding() && !tbl.pending;
    }

    isShowAchievementMissionWeakGuide() {
        const tbl = this.getGuideTbl();
        return this.guideIdSequence.indexOf(this.guideData.curGuideId) > this.guideIdSequence.indexOf(1012) && (tbl.pending || tbl.HideGuide);
    }

    isForceWait() {
        const tbl = this.getGuideTbl();
        return this.isGuiding() && tbl && tbl.SpecialDeal === "ForceWait";
    }

}

class GuideData {
    public index: number;//弃用
    public curGuideId: number;
    constructor() {
        if (GameDef.Debug.btVersion || !GameDef.SystemInclude.ForceGuide) {
            this.curGuideId = -1;
        } else {
            this.curGuideId = 1001;
        }
    }
}
