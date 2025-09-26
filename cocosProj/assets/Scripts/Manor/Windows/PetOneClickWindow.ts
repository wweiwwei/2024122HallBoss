import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import GameDef from "../../Config/GameDef";
import ManorManager, { PetsData } from "../../DataManager/ManorManager";
import { Item } from "../../Entity/Item";
import WindowHelper from "../../Helper/WindowHelper";
import Global from "../../Utils/Global";
import TSUtil from "../../Utils/TSUtil";
import PetUpgradeOneClickItem from "../PetUpgradeOneClickItem";
const { ccclass, property } = cc._decorator;

@ccclass
export default class PetOneClickWindow extends BaseWindow {

    @property(cc.Node) container: cc.Node = null
    @property(cc.Prefab) itemPrefab: cc.Prefab = null
    @property(cc.Node) filterPanel: cc.Node = null
    @property([cc.Node]) qualityCheckNode: cc.Node[] = []

    private comps: PetUpgradeOneClickItem[] = []

    onShown(args) {
        this.refresh()
        this.filterPanel.active = false
    }

    onHide() {

    }

    refresh() {
        this.comps = []
        this.container.removeAllChildren()
        const list = this.findUpgradable()
        list.forEach(data => {
            const node = cc.instantiate(this.itemPrefab)
            const comp = node.getComponent(PetUpgradeOneClickItem)
            this.comps.push(comp)
            comp.init(data)
            this.container.addChild(node)
        })
    }

    showPanel() {
        if (this.filterPanel.active) {
            this.filterPanel.active = false
        } else {
            this.filterPanel.active = true
            this.qualityCheckNode.forEach((n, i) => n.active = Global.s_instance.petQualitySelected[i])
        }
    }

    switchCheck(e, data) {
        const i = Number(data)
        Global.s_instance.petQualitySelected[i] = !Global.s_instance.petQualitySelected[i]
        this.qualityCheckNode.forEach((n, i) => n.active = Global.s_instance.petQualitySelected[i])
        this.refresh()
    }

    findUpgradable() {
        const res: {
            base: PetsData,
            material: (number | PetsData)[],
            res: PetsData,
        }[] = []
        const petList = ManorManager.s_instance.getPetList()
        const hasUsePet = new Set<PetsData>()
        const hasUseMaterial = new Map<number, number>()
        petList.filter(p => Global.s_instance.petQualitySelected[p.tbl.Quality - 1])
            .sort((a, b) => b.tbl.Quality - a.tbl.Quality)
            .forEach(data => {
                if (hasUsePet.has(data)) return
                if (data.isMaxStar) return
                const testFunc = data.getMaterialTestFuncList()
                const upStarTbl = GIndex.pet.petRankUpCost.get(data.id, data.star + 1)
                // 可用万能碎片
                const materialId = [
                    upStarTbl.fixIdCost[1] === 0 ? data.tbl.Quality : -1,
                    upStarTbl.qualityCost[1] === 0 ? upStarTbl.qualityCost[0] : -1,
                    upStarTbl.qualityCost[3] === 0 ? upStarTbl.qualityCost[2] : -1
                ].map(q => q !== -1 ? GameDef.ManorPetMaterialId[q - 1] : -1)
                let canUpgrade = true
                const tempRes: {
                    base: PetsData,
                    material: (number | PetsData)[],
                    res: PetsData,
                } = {
                    base: data,
                    material: [],
                    res: null,
                }
                for (let i = 0; i < 3; i++) {
                    // 优先使用万能碎片
                    const mId = materialId[i]
                    if (mId > 0) {
                        const storage = Item.getStorage(mId)
                        const hasUse = hasUseMaterial.get(mId) ?? 0
                        const tempHasUse = tempRes.material.filter(i => i === mId).length
                        if (storage - hasUse - tempHasUse > 0) {
                            tempRes.material[i] = mId
                            continue;
                        }
                    }
                    // 检测是否有合适的宠物材料
                    const t = testFunc[i]
                    const m = petList.find(d => !tempRes.material.includes(d) && !hasUsePet.has(d) && t(d))
                    if (m) {
                        tempRes.material[i] = m
                    } else {
                        canUpgrade = false
                        break;
                    }
                }

                if (canUpgrade) {
                    const copyData = TSUtil.deepCopy(data)
                    copyData.upgradeStar()
                    tempRes.res = copyData
                    hasUsePet.add(data)
                    tempRes.material.forEach(e => {
                        if (e instanceof PetsData) {
                            hasUsePet.add(e)
                        } else {
                            hasUseMaterial.set(e, (hasUseMaterial.get(e) ?? 0) + 1)
                        }
                    })
                    res.push(tempRes)
                }
            })
        return res.slice(0, 30)
    }

    onConfirm() {
        const dataList = this.comps.filter(c => c.hasCheck).map(c => c.data)
        if (dataList.length === 0) return
        if (dataList.some(d => d.res.tbl.Quality >= 4)) {
            WindowHelper.s_instance.openWnd("CommonConfirm", null, ["gkey_5803", () => {
                ManorManager.s_instance.oneClickUpgrade(dataList)
            }])
        } else {
            ManorManager.s_instance.oneClickUpgrade(dataList)
        }
    }

}
