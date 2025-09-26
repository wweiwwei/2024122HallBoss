import { ManorStateEnum } from "../../../Scripts/aaa/GEnum";
import BattleSelectIconItem from "../../../Scripts/Components/UI/BattleSelectIconItem";
import ManorItemSelect from "../../../Scripts/Components/UI/EmpPet/ManorItemSelect";
import ManorManager from "../../../Scripts/DataManager/ManorManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";
import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import GameDef from "../../Config/GameDef";
import { Item } from "../../Entity/Item";
import { MaterialTbl } from "../../tblDataManager/MaterialTbl";
import ManorSkillItem from "../ManorSkillItem";
import PetUpgradeMaterialShowItem from "../PetUpgradeMaterialShowItem";
import Plante_Spine from "../Plante_Spine";


const { ccclass, property } = cc._decorator;

@ccclass
export default class PetUpgradeWindow extends BaseWindow {

    @property(cc.Label) nameLabel: cc.Label = null
    @property(cc.Prefab) ManorItemSelectPrefab: cc.Prefab = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Node) upgradeBtn: cc.Node = null;
    @property(cc.Prefab) spinePrefab: cc.Prefab = null;
    @property(cc.Node) spineContainer: cc.Node = null;
    @property(cc.Prefab) materialEmptyPrefab: cc.Prefab = null;
    @property(cc.Prefab) materialIconPrefab: cc.Prefab = null;
    @property(cc.Node) materialContainer: cc.Node = null
    @property(cc.Label) atkLabel: cc.Label = null
    @property(cc.Label) hpLabel: cc.Label = null
    @property(cc.RichText) buffLabel: cc.RichText = null
    @property(cc.Node) skillContainer: cc.Node = null
    @property(cc.Prefab) skillPrefab: cc.Prefab = null
    @property(cc.Node) detailNode: cc.Node = null
    @property(cc.Prefab) materialItemPrefab: cc.Prefab = null
    @property(cc.Node) oneClickBtn: cc.Node = null
    @property(cc.ProgressBar) qualificationPB: cc.ProgressBar = null;
    @property(cc.Label) qualificationLabel: cc.Label = null;

    private state: "selectPet" | "selectMaterial" = "selectPet"
    private spine: Plante_Spine = null
    private chosenId: number = -1
    private chosenMaterialId: number[] = []
    private selectList: cc.Node = null
    // 万能材料
    private materialMap: Map<number, KnapsackListItem> = new Map()

    onShown(args?: any[]) {
        this.qualificationPB.progress = 0
        this.qualificationLabel.string = ""
        this.refreshBtn()
        this.setSelectList()
        this.detailNode.active = false
    }

    /** 选宠物升星 */
    setSelectList() {
        if (this.selectList) this.selectList.destroy()
        const selectList = cc.instantiate(this.ManorItemSelectPrefab)
        this.node.addChild(selectList)
        const w = selectList.getComponent(cc.Widget)
        w.isAlignTop = false
        w.bottom = 0
        const petList = ManorManager.s_instance.getPetList()
            .filter(data => !data.isMaxStar)
            .sort((a, b) => {
                const aTbl = GTable.getPetTblById(a.id)
                const bTbl = GTable.getPetTblById(b.id)
                if (aTbl.Quality != bTbl.Quality) {
                    return bTbl.Quality - aTbl.Quality
                } else {
                    return b.star - a.star
                }
            })
        const initFunc = (item: BattleSelectIconItem[]) => {
            // 增加可升级提示
            item.forEach(i => {
                const red = i.getPetData().isHasEnoughMaterial
                i.setRedTip(red)
                if (red) i.node.zIndex = -1
            })
            // item.forEach(i => i.showPetEquip())
        }
        const selectFunc = (uniqueId: number, item: BattleSelectIconItem[]) => {
            this.chosenId = uniqueId
            item.forEach(i => i.setCheckNode(i.getPetData().uniqueId === this.chosenId))
            this.refreshNameAndSpine()
            this.refreshBtn()
        }
        selectList.getComponent(ManorItemSelect).commonInit(petList, initFunc, selectFunc, false)
        this.selectList = selectList
    }

    refreshNameAndSpine() {
        // 更新spine
        if (this.chosenId === -1) return
        this.detailNode.active = true
        if (!this.spine) {
            const node = cc.instantiate(this.spinePrefab)
            const comp = node.getComponent(Plante_Spine)
            const data = ManorManager.s_instance.getPetByUniqueId(this.chosenId)
            this.spineContainer.addChild(node)
            comp.setSpineEx(data.id, ManorStateEnum.GROWN)
            this.spine = comp
        } else {
            const data = ManorManager.s_instance.getPetByUniqueId(this.chosenId)
            this.spine.setSpineEx(data.id, ManorStateEnum.GROWN)
        }
        const data = ManorManager.s_instance.getPetByUniqueId(this.chosenId)
        this.nameLabel.string = data.tbl.Name + (data.star > 0 ? `+${data.star}` : "")
        this.hpLabel.string = data.getHp().toString()
        this.atkLabel.string = data.getAtk().toString()
        this.qualificationPB.progress = data.qualification / data.maxQualification()
        this.qualificationLabel.string = data.qualification.toString()
        this.buffLabel.string = ManorManager.getManorSkillDetailText("pet", data.getSkills()[0])
        const node = cc.instantiate(this.skillPrefab)
        this.skillContainer.addChild(node)
        node.getComponent(ManorSkillItem).init("pet", data.getSkills()[0])
    }

    /** 选升星材料 */
    setSelectMaterialList() {
        this.detailNode.active = false
        if (this.selectList) this.selectList.destroy()
        const selectList = cc.instantiate(this.ManorItemSelectPrefab)
        this.node.addChild(selectList)
        const w = selectList.getComponent(cc.Widget)
        w.isAlignTop = false
        w.bottom = 0
        const data = ManorManager.s_instance.getPetByUniqueId(this.chosenId)
        const testFuncs = data.getMaterialTestFuncList()
        this.chosenMaterialId = testFuncs.map(d => -1)
        this.materialNode = testFuncs.map(d => null)
        // 初始化材料展示
        this.initMaterialShowEmpty();
        const petList = ManorManager.s_instance.getPetList()
            .filter(d => data.isCanUseAsMaterial(d))
            .sort((a, b) => {
                const aIndex = testFuncs.findIndex(t => t(a))
                const bIndex = testFuncs.findIndex(t => t(b))
                return aIndex - bIndex
            })
        const initFunc = (item: BattleSelectIconItem[]) => {
            // item.forEach(i => i.showPetEquip())
        }
        const selectFunc = (uniqueId: number, item: BattleSelectIconItem[]) => {
            if (this.chosenMaterialId.includes(uniqueId)) {
                const index = this.chosenMaterialId.indexOf(uniqueId)
                this.chosenMaterialId[index] = -1
            } else {
                const matchIndex = testFuncs.findIndex((t, i) => {
                    if (this.chosenMaterialId[i] !== -1) return false
                    const data = ManorManager.s_instance.getPetByUniqueId(uniqueId)
                    return t(data)
                })
                if (matchIndex !== -1) {
                    this.chosenMaterialId[matchIndex] = uniqueId
                }
            }
            item.forEach(i => i.setCheckNode(this.chosenMaterialId.includes(i.getPetData().uniqueId)))
            this.refresh()
        }
        const upStarTbl = GIndex.pet.petRankUpCost.get(data.id, data.star + 1)
        // 可用万能碎片
        const materialId = [
            upStarTbl.fixIdCost[1] === 0 ? data.tbl.Quality : -1,
            upStarTbl.qualityCost[1] === 0 ? upStarTbl.qualityCost[0] : -1,
            upStarTbl.qualityCost[3] === 0 ? upStarTbl.qualityCost[2] : -1
        ].map(q => q !== -1 ? GameDef.ManorPetMaterialId[q - 1] : -1)
        const mIds = Array.from(new Set(materialId)).filter(id => id !== -1)
        mIds.sort((a, b) => b - a).forEach(id => {
            const node = cc.instantiate(this.materialItemPrefab)
            const storage = Item.getStorage(id)
            if (storage <= 0) return
            const comp = node.getComponent(KnapsackListItem)
            comp.init(id, storage, false)
            this.materialMap.set(id, comp)
            comp.onItemClicked = () => {
                const hasUse = this.chosenMaterialId.map(i => -i).filter(i => i === id).length
                if (hasUse >= storage) return
                const matchIndex = this.chosenMaterialId.findIndex((mId, i) => {
                    if (mId !== -1) return false
                    if (materialId[i] === id) return true
                })
                if (matchIndex === -1) return
                this.chosenMaterialId[matchIndex] = -id
                this.refresh()
            }
            selectList.getComponent(ManorItemSelect).container.addChild(node)
        })

        // 初始化材料宠物
        selectList.getComponent(ManorItemSelect).commonInit(petList, initFunc, selectFunc, true)
        this.selectList = selectList
    }

    refresh() {
        // 更新按钮状态
        this.refreshBtn()
        // 刷新万能材料显示
        this.materialMap.forEach((comp, id) => {
            const storage = Item.getStorage(id)
            const hasUse = this.chosenMaterialId.map(i => -i).filter(i => i === id).length
            comp.init(id, storage - hasUse, false)
        })
        // 展示材料的显示状态
        this.chosenMaterialId.forEach((uId, i) => {
            if (uId === -1) {
                this.materialEmpty[i].active = true
                if (this.materialNode[i]) {
                    this.materialNode[i].destroy()
                    this.materialNode[i] = null
                }
            } else {
                this.materialEmpty[i].active = false
                if (this.materialNode[i] === null) {
                    if (uId >= 0) {
                        const node = cc.instantiate(this.materialIconPrefab)
                        const petData = ManorManager.s_instance.getPetByUniqueId(uId)
                        node.getComponent(BattleSelectIconItem).initPet(petData, { detail: true })
                        node.x = this.getMaterialX(i)
                        this.materialContainer.addChild(node)
                        this.materialNode[i] = node
                    } else {
                        const node = cc.instantiate(this.materialItemPrefab)
                        const id = -uId
                        const comp = node.getComponent(KnapsackListItem)
                        comp.init(id, 1)
                        comp.hideCount()
                        comp.onItemClicked = () => {
                            this.chosenMaterialId[i] = -1
                            this.refresh()
                        }
                        node.x = this.getMaterialX(i)
                        this.materialContainer.addChild(node)
                        this.materialNode[i] = node
                    }
                }
            }
        })
    }

    refreshBtn() {
        if (this.state === "selectPet") {
            this.upgradeBtn.getComponent(cc.Button).interactable = this.chosenId !== -1
            this.oneClickBtn.active = true
        } else if (this.state === "selectMaterial") {
            this.upgradeBtn.getComponent(cc.Button).interactable = this.isCostEnough()
            this.oneClickBtn.active = false
        }
    }

    private materialEmpty: cc.Node[] = []
    private materialNode: cc.Node[] = []    // 会被初始化为都是null的数组

    initMaterialShowEmpty() {
        const data = ManorManager.s_instance.getPetByUniqueId(this.chosenId)
        const requireTbl = GIndex.pet.petRankUpCost.get(data.id, data.star + 1)
        ArrayTool.chuncked(requireTbl.fixIdCost, 2).map(d => {
            const node = cc.instantiate(this.materialEmptyPrefab)
            node.getComponent(PetUpgradeMaterialShowItem).fixIdInit(d[0], d[1])
            // this.materialContainer.addChild(node)
            this.materialEmpty.push(node)
        })
        ArrayTool.chuncked(requireTbl.qualityCost, 2).map(d => {
            const node = cc.instantiate(this.materialEmptyPrefab)
            node.getComponent(PetUpgradeMaterialShowItem).qualityInit(d[0], d[1])
            // this.materialContainer.addChild(node)
            this.materialEmpty.push(node)
        })
        this.materialEmpty.forEach((n, i) => {
            n.x = this.getMaterialX(i)
            this.materialContainer.addChild(n)
        })
    }

    getMaterialX(i: number) {
        const total = this.materialEmpty.length
        return (-100 * (total - 1)) + i * 200
    }

    isCostEnough() {
        if (this.chosenMaterialId.some(i => i === -1)) return false
        const data = ManorManager.s_instance.getPetByUniqueId(this.chosenId)
        const costData = this.chosenMaterialId.map(id => id >= 0 ? ManorManager.s_instance.getPetByUniqueId(id) : -id)
        return data.isEnoughForUpgradeStar(costData)
    }

    onHide() {

    }

    onUpgrade() {
        if (this.state === "selectPet") {
            if (this.chosenId >= 0) {
                this.state = "selectMaterial"
                this.setSelectMaterialList()
                this.refreshBtn()
            }
        } else if (this.state === "selectMaterial") {
            if (this.isCostEnough()) {
                WindowHelper.s_instance.openWnd("PetUpgradeDetailWindow", null, [this.chosenId, this.chosenMaterialId])
            }
        }
    }

    onOneKeyUpgrade() {
        WindowHelper.s_instance.openWnd("PetOneClickWindow")
    }
}