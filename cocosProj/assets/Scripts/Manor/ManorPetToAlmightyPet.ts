import { ManorItem } from "../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../Config/EventName";
import ManorManager, { PetsData } from "../DataManager/ManorManager";
import { Item } from "../Entity/Item";
import { CLICKLOCK } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BaseComp from "../Framework/UI/BaseComp";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import Global from "../Utils/Global";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorPetToAlmightyPet extends BaseComp {
    @property([cc.Node]) qualityCheckNode: cc.Node[] = []
    @property(cc.Node) windowNode: cc.Node = null

    protected start(): void {
        this.qualityCheckNode.forEach((n, i) => n.active = Global.s_instance.petToAlmightyPet[i])
    }

    @CLICKLOCK(0.5)
    onZhuanHuanBtn() {
        this.windowNode.active = true
    }

    @CLICKLOCK(0.5)
    onQuXiao() {
        this.windowNode.active = false
    }

    @CLICKLOCK(0.5)
    onQueRen() {
        this.node.active = false
        this.windowNode.active = false
        this.petToAlmightyPet()
    }

    @CLICKLOCK(0.5)
    onClose() {
        this.node.active = false
    }

    switchCheck(e, data) {
        const i = Number(data)
        Global.s_instance.petToAlmightyPet[i] = !Global.s_instance.petToAlmightyPet[i]
        this.qualityCheckNode.forEach((n, i) => n.active = Global.s_instance.petToAlmightyPet[i])
    }

    /**转换 */
    petToAlmightyPet() {
        let ptetList = ManorManager.s_instance.getPetList();
        let petToAlmightyPetArr: Array<Item> = new Array()
        let petToAlmightyPetMap: Map<number, number> = new Map()
        let almightyPetArr = [30103, 30104, 30105, 30106, 30107]

        Object.keys(ptetList)
            .map(id => Number(id))
            .forEach(id => {
                let uniqueId = ptetList[id].uniqueId
                const petsData: PetsData = ManorManager.s_instance.getPetByUniqueId(uniqueId)
                // const tbl = ManorManager.s_instance.getTblById(petsData.id);
                if (!petsData || petsData.star > 0 || !petsData.isFree()) {

                }
                else {
                    let quality = Item.getQuality(petsData.id)//品质
                    quality = quality >= 0 ? quality : 0
                    if (Global.s_instance.petToAlmightyPet[quality]) {//转换已经选择的品质
                        if (!petToAlmightyPetMap.get(almightyPetArr[quality])) {
                            petToAlmightyPetMap.set(almightyPetArr[quality], 0)
                        }
                        petToAlmightyPetMap.set(almightyPetArr[quality], petToAlmightyPetMap.get(almightyPetArr[quality]) + 1)
                        ManorManager.s_instance.setPetNull(uniqueId)
                    }
                }
                //扣除
            })
        // console.log("petToAlmightyPetMap =", petToAlmightyPetMap)
        // return
        petToAlmightyPetMap.forEach((num, key) => {
            // console.log("num=", num, "   key=", key)
            petToAlmightyPetArr.push(new Item(key, num))
        });
        if (petToAlmightyPetArr.length > 0) {
            // console.log("petToAlmightyPetArr =", petToAlmightyPetArr)
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                this.scheduleOnce(() => {
                    Dispatcher.dispatchEvent(EventName.updatePetList)
                }, 1)

            }, [{ reward: petToAlmightyPetArr }]);

        }
        else {
            ToastHelper.showTip("没有可转换宠物！")
        }
    }

}
