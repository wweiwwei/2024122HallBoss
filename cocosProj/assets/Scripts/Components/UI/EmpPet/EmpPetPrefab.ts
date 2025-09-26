
import { ManorStateEnum } from "../../../aaa/GEnum";
import { EmployeeExp } from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import ManorManager from "../../../DataManager/ManorManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import { BattleProperty } from "../../../Helper/Battle/BattleObject";
import ManorSkillItem from "../../../Manor/ManorSkillItem";
import ManorSkillItem2 from "../../../Manor/ManorSkillItem2";
import Loader from "../../../Utils/Loader";
import ManorItemSelect from "./ManorItemSelect";


const { ccclass, property } = cc._decorator;

@ccclass
export default class EmpPetPrefab extends BaseComp {
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) chooseName: cc.Label = null;
    @property(cc.Label) chooseLv: cc.Label = null;

    @property(cc.Prefab) ManorItemSelectPrefab: cc.Prefab = null;
    @property(cc.Node) petContent: cc.Node = null;
    @property(cc.Button) AddPet: cc.Button = null;
    @property(cc.Node) AttrCompscontent: cc.Node = null;
    @property(cc.Node) AttrComps: cc.Node[] = [];
    @property(cc.Prefab) skillPrefab: cc.Prefab = null;

    @property(cc.ProgressBar) qualificationPB: cc.ProgressBar = null;
    @property(cc.Label) qualificationLabel: cc.Label = null;

    private AttrCompsMap: BattleProperty[] = [
        BattleProperty.Attack,
        BattleProperty.Max_Life,
        BattleProperty.Crit,
        BattleProperty.Crit_Damage,
        BattleProperty.Crit_Immune,
        BattleProperty.Agility,
        BattleProperty.Hit,
    ];
    @property(cc.Node) skillComps: cc.Node[] = [];
    @property(cc.Button) handlerBtn: cc.Button = null;
    private expData: EmployeeExp = null;
    private petSP: cc.Node = null;
    private select: ManorItemSelect = null;
    init(expData: EmployeeExp) {
        this.expData = expData;
        if (!this.petSP) {
            Loader.loadRes("Manor/Prefabs/Plante_Spine", cc.Prefab, (res) => {
                if (!this.petSP) {
                    this.petSP = cc.instantiate(res);
                    this.petSP.parent = this.petContent;
                }
            });
        }
        if (!this.select) {
            let nd = cc.instantiate(this.ManorItemSelectPrefab)
            nd.parent = this.content
            nd.active = false
            this.select = nd.getComponent(ManorItemSelect)
        }
        this.updateState()
    }
    updateState() {
        this.petContent.active = !this.expData.noPet()
        this.AddPet.node.active = this.expData.noPet()
        this.handlerBtn.interactable = !this.expData.noPet()
        this.AttrComps.forEach(nd => nd.active = false)
        this.skillComps.forEach(nd => nd.active = false)
        this.chooseName.string = ""
        this.chooseLv.string = ''

        this.qualificationPB.progress = 0
        this.qualificationLabel.string = ""

        if (!this.expData.noPet()) {
            let petuid = this.expData.getPetList()[0]
            let pet = ManorManager.s_instance.getPetByUniqueId(petuid)
            let pettbl = GTable.getPetTblById(pet.id)
            this.qualificationPB.progress = pet.qualification / pet.maxQualification()
            this.qualificationLabel.string = pet.qualification.toString()
            this.chooseName.string = pettbl.Name
            this.chooseLv.string = `+${pet.getStar()}`
            this.setPet(pet.id)
            let attr = pet.getEffect()
            let skills = pet.getSkills()
            attr.forEach((value, key) => {
                let idx = this.AttrCompsMap.indexOf(key)
                if (idx > -1) {
                    this.AttrComps[idx].getChildByName("value").getComponent(cc.Label).string = `+ ${value}`
                    this.AttrComps[idx].active = true
                }
            })
            skills.forEach((id, idx) => {
                if (!this.skillComps[idx]) {
                    this.skillComps[idx] = cc.instantiate(this.skillPrefab)
                    this.skillComps[idx].parent = this.AttrCompscontent
                }
                this.skillComps[idx].active = true;
                this.skillComps[idx].getComponent(ManorSkillItem2).init(id)
            })
        }
        this.refSelect()

    }
    setPet(id: number) {
        if (this.petSP) {
            this.petSP.getComponent("Plante_Spine").setSpineEx(id, ManorStateEnum.GROWN);
        } else {
            Loader.loadRes("Manor/Prefabs/Plante_Spine", cc.Prefab, (res) => {
                if (!this.petSP) {
                    this.petSP = cc.instantiate(res);
                    this.petSP.parent = this.petContent;
                }
                this.petSP.getComponent("Plante_Spine").setSpineEx(id, ManorStateEnum.GROWN);
            });
        }
    }
    handerClick(e: cc.Event, data: string) {
        this.select.node.active = true
        this.refSelect()
    }
    refSelect() {
        if (this.select.node.active) {
            let ls = ManorManager.s_instance.getPetList().sort((a, b) => b.getAtk() - a.getAtk()).filter(pet => {
                return pet.isFree() || pet.relationUid === this.expData.uniqueId
            })
            this.select.initPetList(ls, this.expData.getPetList()[0] || -1, this.click_cb.bind(this), false)
        }
    }
    click_cb(petuid: number) {
        this.expData.setPet(petuid)
        this.updateState()
    }
    onUninstallBtn() {
        this.expData.releasePet()
        this.updateState()
    }
    showUi() {
    }

    showChoose(godIndex: number) {
    }
    hideChoose() {
    }
}