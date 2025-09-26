import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import TalentEffectManager from "../../../DataManager/TalentEffectManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import { NewTalentEffectTbl } from "../../../tblDataManager/NewTalentEffectTbl";
import { TalentEffectTbl } from "../../../tblDataManager/TalentEffectTbl";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, property, menu } = cc._decorator;

const TalentNameToInfo = {
    attack: { Title: "gkey_3706", iconsrc: "img_talenteffect_icon1" },
    life: { Title: "gkey_5310", iconsrc: "img_talenteffect_icon2" },
};

@ccclass
@menu('Comps/Mission/TalentListItem')
export default class NewTalentListItem extends BaseComp {

    @property(cc.Node) detailedInfoNode: cc.Node = null;
    @property(cc.Animation) upgradeAnimation: Animation = null
    @property(cc.Sprite) bgSp: cc.Sprite = null
    @property(cc.Material) normalMaterial: cc.Material = null;
    @property(cc.Material) greyMaterial: cc.Material = null;//灰色
    @property(cc.Node) arrowNode: cc.Node = null

    private tbl: any = null
    private talentId: number = 0

    @message(EventName.RefreshTaltentItem2)
    RefresItem() {
        const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(this.talentId);
        if (isUpdate) {
            this.bgSp.setMaterial(0, this.normalMaterial);
        }
        else {
            this.bgSp.setMaterial(0, this.greyMaterial);
        }
    }

    init(id: number) {
        this.talentId = id;
        const tbl = GameDataManager.s_instance.getConfigPool().getNewTalentEffectTblById(this.talentId) //GameDataManager.s_instance.getConfigPool().getMissionTblById(this.talentId);
        this.tbl = tbl
        const row = tbl.Grid[0];
        const col = tbl.Grid[1];
        this.node.y = -GameDef.missionTree.height * (row - 1) - GameDef.missionTree.top;
        this.node.x = GameDef.missionTree.width * (col - 3);
        this.node.zIndex = this.node.y - 0.1 * this.node.x;

        Loader.loadTalentImg(tbl.Icon, (img: cc.SpriteFrame) => {
            this.bgSp.spriteFrame = img;
        })
        this.RefresItem()

        let skillpointCost = TalentEffectManager.s_instance.getRemainTalentPoint()

        const preArr = tbl.Pre.filter((id) => {
            const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(id)
            return isUpdate == true
        })

        let isUpdate2 = TalentEffectManager.s_instance.getTalentDataByIsUpdate(this.tbl.id)
        if (!isUpdate2 && skillpointCost >= this.tbl.SkillpointCost && (preArr.length == this.tbl.Pre.length || isNaN(this.tbl.Pre[0]))) {
            this.arrowNode.active = true
        }
        else {
            this.arrowNode.active = false
        }

    }

    private openDetailedInfo: boolean = false
    @CLICKLOCK(0.2)
    onDetailedInfo() {
        this.openDetailedInfo = !this.openDetailedInfo
        //显示详细
        Dispatcher.dispatchEvent(EventName.ShowUpdateTaltentNode, [this.tbl, this.node, this.openDetailedInfo])
    }

    @message(EventName.TaltentDetailedInfo)
    setOpenDetailData() {
        this.openDetailedInfo = false
    }

    updateSuccess() {
        this.upgradeAnimation.play();
    }

    onUpdateBtn() {
        //升级
        TalentEffectManager.s_instance.newUpgradeTalent(this.tbl.id, () => {
            this.upgradeAnimation.play();
        })
    }

    @message(EventName.RefreshTaltentItem)
    refreshTaltentItem(id: number) {
        let skillpointCost = TalentEffectManager.s_instance.getRemainTalentPoint()
        const preArr = this.tbl.Pre.filter((id) => {
            const isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(id)
            return isUpdate == true
        })
        let isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(this.tbl.id)
        if (!isUpdate && skillpointCost >= this.tbl.SkillpointCost && (preArr.length == this.tbl.Pre.length || isNaN(this.tbl.Pre[0]))) {
            this.arrowNode.active = true
        }
        else {
            this.arrowNode.active = false
        }
        if (id != this.tbl.id)
            return
        const isUpdate2 = TalentEffectManager.s_instance.getTalentDataByIsUpdate(this.talentId);
        if (isUpdate2) {
            this.bgSp.setMaterial(0, this.normalMaterial);
        }
        else {
            this.bgSp.setMaterial(0, this.greyMaterial);
        }
    }
}
