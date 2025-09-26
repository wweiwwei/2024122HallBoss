import BattleSelectIconItem from "../../../Scripts/Components/UI/BattleSelectIconItem";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import TSUtil from "../../../Scripts/Utils/TSUtil";
import { PetSeedlingTbl } from "../../tblDataManager/PetSeedlingTbl";
import ArrayTool from "../../Utils/ArrayTool";
import WindowName from "../../Window/WindowName";
import ManorSkillItem from "../ManorSkillItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PetUpgradeDetailWindow extends BaseWindow {

    @property(cc.Label) titleLabel: cc.Label = null
    @property([cc.Label]) nameLabel: cc.Label[] = []
    @property([cc.Label]) atkLabel: cc.Label[] = []
    @property([cc.Label]) hpLabel: cc.Label[] = []
    @property([cc.Node]) iconContainer: cc.Node[] = []
    @property(cc.Prefab) iconPrefab: cc.Prefab = null
    @property([cc.Node]) skillItemContainer: cc.Node[] = []
    @property(cc.Prefab) skillItemPrefab: cc.Prefab = null

    private uId: number
    private costId: number[]

    onShown(args?: [number, number[]]) {
        const [uId, costId] = args
        this.costId = costId
        this.uId = uId
        const data = ManorManager.s_instance.getPetByUniqueId(this.uId)
        // 拷贝并获取一个下一星级的data
        const copyData = TSUtil.deepCopy(data)
        copyData.upgradeStar()
        const tbl = GTable.getPetTblById(data.id)
        const qualityColor = Item.getQualityColor(data.id)
        // this.titleLabel.string = tbl.Name + (data.star > 0 ? `+${data.star}` : "")
        // this.titleLabel.node.color = qualityColor
        const comps = [0, 1].map(i => {
            return {
                nameLabel: this.nameLabel[i],
                atkLabel: this.atkLabel[i],
                hpLabel: this.hpLabel[i],
                iconContainer: this.iconContainer[i],
                skillContainer: this.skillItemContainer[i],
            }
        })
        comps.forEach((comp, i) => {
            const d = i === 0 ? data : copyData
            comp.nameLabel.node.color = qualityColor
            comp.nameLabel.string = tbl.Name + (d.star > 0 ? `+${d.star}` : "")
            const starTbl = GIndex.pet.petRankUpCost.get(copyData.id, copyData.star)
            const petSeedlingTbl = (ArrayTool.ObjectToArray(GTable.getAllPetSeedlingTbl()) as PetSeedlingTbl[]).find(t => t.MadeUpArticlesID === d.id)
            let qPercent = (d.qualification - petSeedlingTbl.Aptitudes[0]) / (petSeedlingTbl.Aptitudes[1] + 90 - petSeedlingTbl.Aptitudes[0])
            if (qPercent < 0) qPercent = 0
            if (qPercent > 1) qPercent = 1
            qPercent *= 2
            comp.atkLabel.string = i === 0 ? d.getAtk().toString() : `${data.getAtk() + Math.floor(starTbl.atk[0] * (1 + qPercent))}-${data.getAtk() + starTbl.atk[1]}`
            comp.hpLabel.string = i === 0 ? d.getHp().toString() : `${data.getHp() + Math.floor(starTbl.hp[0] * (1 + qPercent))}-${data.getHp() + starTbl.hp[1]}`
            const icon = cc.instantiate(this.iconPrefab)
            icon.getComponent(BattleSelectIconItem).initPet(d, { detail: true })
            comp.iconContainer.addChild(icon)
            icon.x = 0
            icon.y = 0
            const skill = cc.instantiate(this.skillItemPrefab)
            skill.getComponent(ManorSkillItem).init("pet", d.getSkills()[0])
            comp.skillContainer.addChild(skill)
        })
    }

    onHide() {

    }

    @CLICKLOCK(1)
    onConfirm() {
        ManorManager.s_instance.upgradePetStar(this.uId, this.costId)
    }

    onCancel() {
        WindowHelper.s_instance.closeWnd(WindowName.PetUpgradeDetailWindow)
    }
}
