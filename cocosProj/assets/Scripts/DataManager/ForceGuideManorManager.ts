import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import DialogueHelper from "../Helper/DialogueHelper";
import WindowHelper from "../Helper/WindowHelper";
import ArrayTool from "../Utils/ArrayTool";
import GameDataManager from "./GameDataManager";
import PlayerManager from "./PlayerManager";
import SDKManager from "./SDKManager";
import { ManorForceGuideTbl } from "../tblDataManager/ManorForceGuideTbl";
import PropertyManager from "./PropertyManager";
import ManorManager from "./ManorManager";

export default class ForceGuideManorManager extends BaseMgr {
    private static _instance: ForceGuideManorManager;
    protected id = "ForceGuideManor";
    protected localDataKey = GameDef.ForceGuideManorData;

    public static get s_instance(): ForceGuideManorManager {
        if (!ForceGuideManorManager._instance) {
            ForceGuideManorManager._instance = new ForceGuideManorManager();
        }
        return ForceGuideManorManager._instance;
    }
    private readonly guideIdSequence: number[] = [];//任务id序列
    constructor() {
        super();
        this.guideData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
        let guideId: number = 11001;
        this.guideIdSequence.push(guideId)
        while (guideId !== -1) {
            guideId = GameDataManager.s_instance.getConfigPool().getManorForceGuideTblById(guideId).next
            this.guideIdSequence.push(guideId)
        }
    }
    static release() {
        this._instance = null;

    }
    initData() {
        this.forceGuideTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllManorForceGuideTbl());
        if (!this.guideData || (GameDef.SystemInclude.isResetManorAndguide && GameDef.isBrowserTest)) {
            this.guideData = new GuideData();
        }
        const lv = PlayerManager.s_instance.getLevel()
        // 为未开启庄园的玩家重置引导
        if (lv < 5 && GameDef.SystemInclude.ForceGuide) this.guideData = new GuideData();
        // 如果已经大于等于5级，且是之前达到等级的，跳过引导
        if (ManorManager.s_instance.getPetList().length > 0 ||
            (lv >= 5 && !(PropertyManager.s_instance.get("playerReachLevelStamp")[5] > GameDef.SystemInclude.ManorForceGuideBeginStamp))) {
            this.guideData.curGuideId = -1
        }
        if (this.guideData.curGuideId !== -1) {//某些引导处于二级界面，此时玩家重启应用无法继续引导，在此回退
            // let tbl = GameDataManager.s_instance.getConfigPool().getManorForceGuideTblById(this.guideData.curGuideId);
            // if (tbl && !isNaN(tbl.back)) {
            //     this.guideData.curGuideId = tbl.back
            // }
            // 直接重置所有引导和整个庄园数据
            this.guideData = new GuideData();
            ManorManager.s_instance.resetManor()
        }
        if (this.needGuiding()) {
            this.forceGuideTbls.forEach(tbl => {
                if (tbl.TriggerCondition[0] === '3') {
                    Dispatcher.addEventListener(tbl.TriggerCondition[1], () => {
                        this.checkShowGuide('3', tbl.TriggerCondition[1]);
                    }, this)
                }
                if (tbl.GuideEnd[0] === "4") {
                    Dispatcher.addEventListener(tbl.GuideEnd[1], () => {
                        this.checkGuideEnd('4', tbl.GuideEnd[1]);
                    }, this)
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
    private forceGuideTbls: ManorForceGuideTbl[];
    getGuideTbl() {
        return GameDataManager.s_instance.getConfigPool().getManorForceGuideTblById(this.guideData.curGuideId);
    }
    checkGuideEnd(type: string, id: string) {
        if (!this.isGuiding()) return;
        if (!cc.find("Canvas/ForceGuideWindow")) return;
        const tbl = this.getGuideTbl();
        if ((tbl.GuideEnd[0] === type && tbl.GuideEnd[1] === id)) {
            this.guideData.curGuideId = tbl.next;
            SDKManager.s_instance.onEvent("Guide", { index: this.guideData.curGuideId.toString() });
            if (tbl.CloseGuideWindow) {
                WindowHelper.s_instance.closeWnd(WindowName.ForceGuide);
            }
            this.checkShowGuide(`1`, `0`);
            DialogueHelper.s_instance.forceGuideEnd(tbl.id);
            if (tbl.SpecialDeal === 'ManorGuideEnd') {
                Dispatcher.dispatchEvent(EventName.ManorGuideEnd)
            }
        }
    }
    /**
     * 
     * @param type 
     * @param id 
     * @param initGameCheck 以重进的方式进入引导则不判断条件
     * @returns 
     */
    checkShowGuide(type: string, id: string, initGameCheck = false) {
        if (!this.isGuiding()) return;
        if (this.isGuideCanComplete()) return;
        const tbl = this.getGuideTbl();
        if ((initGameCheck) || (tbl.TriggerCondition[0] === type && tbl.TriggerCondition[1] === id)) {
            // if (tbl.SpecialDeal === "OpenMissionWindow") {
            //     if (!cc.find("Canvas/MissionWindow")) {
            //         WindowHelper.s_instance.openWnd("Mission");
            //     }
            // } else if (tbl.SpecialDeal === "FirstStep") {
            //     if (!cc.find("Canvas/MissionWindow")) {
            //         WindowHelper.s_instance.openWnd("Mission");
            //     }
            // }
            if (cc.find("ForceGuideWindow")) {
                Dispatcher.dispatchEvent(EventName.refForceGuide);
            } else {
                WindowHelper.s_instance.openWnd("ForceGuide");
            }
        }
    }
    needGuiding() {
        return GameDef.SystemInclude.ManorForceGuide && PropertyManager.s_instance.get("playerReachLevelStamp")[5] > GameDef.SystemInclude.ManorForceGuideBeginStamp && (this.guideData.curGuideId !== -1)
    }
    isGuiding() {
        return GameDef.SystemInclude.ManorForceGuide && PropertyManager.s_instance.get("playerReachLevelStamp")[5] > GameDef.SystemInclude.ManorForceGuideBeginStamp && (this.guideData.curGuideId !== -1) && WindowHelper.s_instance.isNowScene('Manor');
    }
    isGuideCanComplete() {//结束状态检查
        if (!this.isGuiding()) return true;
        return false;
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
        if (!GameDef.SystemInclude.ManorForceGuide || !(PropertyManager.s_instance.get("playerReachLevelStamp")[5] > GameDef.SystemInclude.ManorForceGuideBeginStamp)) return false
        const tbl = this.getGuideTbl();
        if (tbl && tbl.UnBlock === 1) {
            return false;
        }
        return this.isGuiding() && !tbl.pending;
    }
    isForceWait() {
        const tbl = this.getGuideTbl();
        return this.isGuiding() && tbl && tbl.SpecialDeal === "ForceWait";
    }
}

class GuideData {
    public curGuideId: number;
    constructor() {
        if (!GameDef.SystemInclude.ManorForceGuide) {
            this.curGuideId = -1;
        } else {
            this.curGuideId = 11001;
        }
    }
}
