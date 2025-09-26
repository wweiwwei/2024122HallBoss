import EventName from "../../../Config/EventName";
import FacilityManager from "../../../DataManager/FacilityManager";
import FormulaManager from "../../../DataManager/FormulaManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import MissionManager from "../../../DataManager/MissionManager";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import WindowName from "../../../Window/WindowName";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Comps/Make/MakeLockItem')
export default class MakeLockItem extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    tipesLbl: cc.Node = null;

    @property(cc.Node)
    container: cc.Node = null;

    @property([cc.Color])
    colors: cc.Color[] = [];

    private FormulaId: number;

    init(id: number) {
        this.FormulaId = id;
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        if (tbl) {
            Loader.loadMaterialImg(tbl.Image, (spr: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = spr;
            })

            this.container.removeAllChildren();
            if (tbl.Condition.length > 1) {
                let preTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(tbl.Condition[0]);
                let str = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MakeLockTips0, [preTbl.Name, tbl.Condition[1].toString()]);

                let lb = cc.instantiate(this.tipesLbl);
                this.container.addChild(lb);
                lb.getComponent(cc.Label).string = str;
                lb.color = (FormulaManager.s_instance.getFormulaExp(tbl.Condition[0]).level + 1) >= tbl.Condition[1] ? this.colors[1] : this.colors[0];
            }

            if (tbl.FacilityLevel[0] > 0) {
                let facility = GameDataManager.s_instance.getConfigPool().getFacilityTblById(tbl.FacilityLevel[0]);
                let lb = cc.instantiate(this.tipesLbl);
                this.container.addChild(lb);
                lb.getComponent(cc.Label).string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MakeLockTips0, [facility.Name, tbl.FacilityLevel[1].toString()]);

                lb.color = FacilityManager.s_instance.getFacilityLevel(tbl.FacilityLevel[0]) >= tbl.FacilityLevel[1] ? this.colors[1] : this.colors[0];
            }

            let missionId = MissionManager.s_instance.getFormulaUnlockMission(id);
            if (missionId > 0) {
                let lb = cc.instantiate(this.tipesLbl);
                this.container.addChild(lb);
                let tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(missionId);
                if (tbl) {
                    let strs = MissionManager.s_instance.getMissionName(missionId);
                    lb.getComponent(cc.Label).string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MakeLockTips1, [`${strs[0] + " - " + strs[1]}`])
                    lb.color = MissionManager.s_instance.isMissionComplete(missionId) ? this.colors[1] : this.colors[0];
                } else {
                    let name = GameDataManager.s_instance.getConfigPool().getMissionLvTblById(missionId).LevelName;
                    lb.getComponent(cc.Label).string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MakeLockTips2, [name]);
                    lb.color = MissionManager.s_instance.isMissionComplete(missionId) ? this.colors[1] : this.colors[0];
                }
            }
        } else {
            console.error("MakeLockItem not Find Id " + id);
        }
    }

    onClick() {
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.FormulaId);
        if (tbl.FacilityLevel[0] > 0) {
            if (FacilityManager.s_instance.getFacilityLevel(tbl.FacilityLevel[0]) < tbl.FacilityLevel[1]) {
                WindowHelper.s_instance.closeWnd(WindowName.Make, () => {
                    Dispatcher.dispatchEvent(EventName.openFacilityDetail, [tbl.FacilityLevel[0]]);
                })
            }
        }

        let missionId = MissionManager.s_instance.getFormulaUnlockMission(this.FormulaId);
        if (missionId > 0) {
            if (!MissionManager.s_instance.isMissionComplete(missionId)) {
                WindowHelper.s_instance.closeWnd(WindowName.Make, () => {
                    WindowHelper.s_instance.openWnd("Mission");
                })
            }
        }
    }
}