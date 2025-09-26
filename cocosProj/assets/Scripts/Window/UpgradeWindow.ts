import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { LvMissionDataHelper } from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/UpgradeWindow")
export default class UpgradeWindow extends BaseWindow {

    @property(cc.Label)
    LvName: cc.Label = null;

    @property(cc.Sprite)
    LvIcon: cc.Sprite = null;

    @property(cc.Label)
    descriptionLabel: cc.Label = null;

    @property([cc.Label])
    unlockContentLabel: cc.Label[] = [];

    onShown(args?: any[]) {
        SoundTool.playEffect(GameDef.SoundReward);
        const lv = PlayerManager.s_instance.getLevel() + 1;
        const tbl = MissionManager.s_instance.getMissionLvTbl(lv);
        this.LvName.string = tbl.LevelName;
        this.descriptionLabel.string = tbl.Txt;
        Loader.loadLvIconImg(tbl.Icon, (img: cc.SpriteFrame) => {
            this.LvIcon.spriteFrame = img;
        })

        // 新设施
        if (tbl.UnlockFacilityId[0]) {
            this.unlockContentLabel[0].node.parent.active = true;
            let facilityStr: string[] = [];
            tbl.UnlockFacilityId.forEach(id => {
                const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
                facilityStr.push(tbl.Name);
            })
            this.unlockContentLabel[0].string = facilityStr.join(MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor)
        } else {
            this.unlockContentLabel[0].node.parent.active = false;
        }
        // 新角色
        // if(tbl.UnlockEmployee[0]){
        //     this.unlockContentLabel[1].node.parent.active = true;
        //     let employeeStr:string[] = [];
        //     tbl.UnlockEmployee.forEach(id=>{
        //         const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        //         employeeStr.push(tbl.Name);
        //     })
        //     this.unlockContentLabel[1].string = employeeStr.join(MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor)
        // }else{
        //     this.unlockContentLabel[1].node.parent.active = false;
        // }
        this.unlockContentLabel[1].node.parent.active = false;

        // 解锁楼层
        if (tbl.UnlockFloor) {
            this.unlockContentLabel[2].node.parent.active = true;
            this.unlockContentLabel[2].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MissionDescription.UnlockFloorDescription, [(tbl.UnlockFloor + 1).toString()])
        } else {
            this.unlockContentLabel[2].node.parent.active = false;
        }

        // 新功能
        const unlockSystemStrs = LvMissionDataHelper.getMissionSystemUnlock(tbl.id);
        if (unlockSystemStrs.length > 0) {
            this.unlockContentLabel[3].node.parent.active = true;
            this.unlockContentLabel[3].string = unlockSystemStrs.join(MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor)
        } else {
            this.unlockContentLabel[3].node.parent.active = false;
        }

        // 菜谱等级上限
        if (tbl.FomulaLv) {
            this.unlockContentLabel[4].node.parent.active = true;
            this.unlockContentLabel[4].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MissionDescription.FormulaLvLimit, [tbl.FomulaLv.toString()]);
        } else {
            this.unlockContentLabel[4].node.parent.active = false;
        }

        // 设施等级上限
        if (tbl.FacilityLv) {
            this.unlockContentLabel[5].node.parent.active = true;
            this.unlockContentLabel[5].string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MissionDescription.FacilityLvLimit, [tbl.FacilityLv.toString()]);
        } else {
            this.unlockContentLabel[5].node.parent.active = false;
        }
    }

    onHide() {
        MissionManager.s_instance.LevelUpgrade();
    }

}
