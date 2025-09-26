import BattleSelectIconItem from "../Components/UI/BattleSelectIconItem";
import KnapsackListItem from "../Components/UI/Knapsack/KnapsackListItem";
import { PetsData } from "../DataManager/ManorManager";
import BaseComp from "../Framework/UI/BaseComp";


const { ccclass, property } = cc._decorator;

@ccclass
export default class PetUpgradeOneClickItem extends BaseComp {

    @property(cc.Node) baseContainer: cc.Node = null
    @property([cc.Node]) materialContainer: cc.Node[] = []
    @property(cc.Node) resContainer: cc.Node = null
    @property(cc.Prefab) materialIconPrefab: cc.Prefab = null;
    @property(cc.Prefab) materialItemPrefab: cc.Prefab = null;
    @property(cc.Node) checkNode: cc.Node = null

    hasCheck = true
    data: {
        base: PetsData,
        material: (number | PetsData)[],
        res: PetsData,
    }

    init(upgradeData: {
        base: PetsData,
        material: (number | PetsData)[],
        res: PetsData,
    }) {
        this.data = upgradeData
        this.checkNode.active = this.hasCheck
        const baseItem = cc.instantiate(this.materialIconPrefab)
        baseItem.getComponent(BattleSelectIconItem).initPet(upgradeData.base, { detail: true })
        // baseItem.getComponent(cc.Button).enabled = false
        this.baseContainer.addChild(baseItem)
        baseItem.position = cc.v2()

        upgradeData.material.forEach((data, i) => {
            if (data instanceof PetsData) {
                const item = cc.instantiate(this.materialIconPrefab)
                item.getComponent(BattleSelectIconItem).initPet(data, { detail: true })
                // item.getComponent(cc.Button).enabled = false
                this.materialContainer[i].addChild(item)
                item.position = cc.v2()
            } else {
                const item = cc.instantiate(this.materialItemPrefab)
                item.getComponent(KnapsackListItem).init(data, 1)
                item.getComponent(KnapsackListItem).hideCount()
                item.getComponent(cc.Button).enabled = false
                this.materialContainer[i].addChild(item)
                item.position = cc.v2()
            }
        })

        const resItem = cc.instantiate(this.materialIconPrefab)
        resItem.getComponent(BattleSelectIconItem).initPet(upgradeData.res, {})
        resItem.getComponent(cc.Button).enabled = false
        this.resContainer.addChild(resItem)
        resItem.position = cc.v2()

    }

    onCheckClick() {
        this.hasCheck = !this.hasCheck
        this.checkNode.active = this.hasCheck
    }



}
