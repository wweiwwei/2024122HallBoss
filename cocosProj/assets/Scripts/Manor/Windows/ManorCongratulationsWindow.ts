import { ManorItem } from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import { Item } from "../../../Scripts/Entity/Item";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../../Scripts/Utils/Loader";
import ManorSkillItem from "../ManorSkillItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorCongratulationsWindow extends BaseWindow {
    @property(cc.Sprite) iconSprite: cc.Sprite = null;
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Label) titleLabel: cc.Label = null;
    @property(cc.Label) countLabel: cc.Label = null;

    @property(cc.Node) buffNode: cc.Node = null;
    @property(cc.Label) buffLabel: cc.Label = null;

    @property(cc.Label) hpLabel: cc.Label = null
    @property(cc.Label) atkLabel: cc.Label = null
    @property(cc.Node) skillContainer: cc.Node = null
    @property(cc.Prefab) skillPrefab: cc.Prefab = null
    @property(cc.RichText) buffLabelEx: cc.RichText = null
    onShown(args?: [ManorItem]) {
        const data = args[0]
        const id = (() => {
            if (data.type === "manorBase") {
                return data.id
            } else if (data.type === "manorBouquet") {
                return data.data.id
            } else if (data.type === "manorPet") {
                return data.data.id // 其实应该不会走这个分支
            }
        })()
        const tbl = ManorManager.s_instance.getTblById(id);
        if (data.type === "manorBase") {
            this.nameLabel.string = tbl.Name + `x${data.count}`;
        } else if (data.type === "manorBouquet") {
            this.nameLabel.string = tbl.Name;
        } else if (data.type === "manorPet") {
            this.nameLabel.string = tbl.Name; // 其实应该不会走这个分支
        }
        if (data.type === "manorBase") {
            let pet = ManorManager.s_instance.getPetByUniqueId(data.id)
            if (pet) {
                this.buffNode.active = true;
                this.hpLabel.string = pet.getHp().toString()
                this.atkLabel.string = pet.getAtk().toString()
                const node = cc.instantiate(this.skillPrefab)
                this.skillContainer.addChild(node)
                node.getComponent(ManorSkillItem).init("pet", pet.getSkills()[0])
                this.buffLabelEx.string = ManorManager.getManorSkillDetailText("pet", pet.getSkills()[0])
            } else {
                this.buffNode.active = false;
            }
        } else if (data.type === "manorPet") {
            this.buffNode.active = true;
            let pet = data.data
            this.hpLabel.string = pet.getHp().toString()
            this.atkLabel.string = pet.getAtk().toString()
            const node = cc.instantiate(this.skillPrefab)
            this.skillContainer.addChild(node)
            node.getComponent(ManorSkillItem).init("pet", pet.getSkills()[0])
            this.buffLabelEx.string = ManorManager.getManorSkillDetailText("pet", pet.getSkills()[0])
        } else {
            this.buffNode.active = false;
        }

        Loader.loadCommonById(id, (res) => {
            this.iconSprite.spriteFrame = res;
        })
        this.nameLabel.node.color = Item.getQualityColor(id);
    }

    onHide() {

    }


}
