import ManorManager from "../../Scripts/DataManager/ManorManager";
import Loader from "../../Scripts/Utils/Loader";
import GameDef from "../Config/GameDef";
import ManorDecoration from "./ManorDecoration";
import PlantPrefab from "./PlantPrefab";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorMap extends cc.Component {

    @property(cc.Prefab) buildEffect: cc.Prefab = null

    buildingMap: Map<number, cc.Node> = new Map();

    init(): void {
        const map = ManorManager.s_instance.get("map")
        Object.keys(map).map(x => Number(x)).forEach(id => {
            const tbl = GTable.getPlantUnlockTblById(id)
            GAssets.load(GameDef.ManorBuildingPrefabDir + tbl.prefab, cc.Prefab, (err, res) => {
                if (!cc.isValid(this.node, true)) return;

                const node = cc.instantiate(res)
                node.getComponent(PlantPrefab)?.init(id)
                node.getComponent(ManorDecoration)?.init(id)
                this.node.addChild(node)
                // node.zIndex = tbl.zIndex
                // const centerPos = ManorManager.s_instance.leftBottomToCenter(id, map[id])
                // const pos = ManorManager.s_instance.blockPosToGamePos(centerPos)
                // node.setPosition(pos.x, pos.y)
                this.buildingMap.set(id, node)
                this.syncPos(id)
            })
            // Loader.loadManorBuildingPrefab(tbl.prefab).then(prefab => {
            //     const node = cc.instantiate(prefab)
            //     node.getComponent(PlantPrefab)?.init(id)
            //     node.getComponent(ManorDecoration)?.init(id)
            //     this.node.addChild(node)
            //     // node.zIndex = tbl.zIndex
            //     // const centerPos = ManorManager.s_instance.leftBottomToCenter(id, map[id])
            //     // const pos = ManorManager.s_instance.blockPosToGamePos(centerPos)
            //     // node.setPosition(pos.x, pos.y)
            //     this.buildingMap.set(id, node)
            //     this.syncPos(id)
            // })
        })
    }

    /** 删除节点 */
    removeNode(id: number) {
        const node = this.buildingMap.get(id)
        this.buildingMap.delete(id)
        if (node) node.destroy()
    }

    /** 获取一个建筑节点 */
    getNode(id: number): cc.Node {
        return this.buildingMap.get(id)
    }

    /** 设置一个建筑节点 */
    setNode(id: number, node: cc.Node, showBuildAnim = false) {
        node.parent = this.node
        this.buildingMap.set(id, node)
        // 校正位置
        this.syncPos(id)
        if (showBuildAnim) {
            const effectNode = cc.instantiate(this.buildEffect)
            effectNode.getComponent(cc.Animation).on(cc.Animation.EventType.FINISHED, () => {
                console.log("effect destory")
                effectNode.destroy()
            })
            node.addChild(effectNode)
        }
    }

    /** 校正节点的位置 */
    private syncPos(id: number) {
        const node = this.buildingMap.get(id)
        if (node) {
            const map = ManorManager.s_instance.get("map")
            const blockPos = map[id]
            const centerPos = ManorManager.s_instance.leftBottomToCenter(id, blockPos)
            const pos = ManorManager.s_instance.blockPosToGamePos(centerPos)
            node.setPosition(pos.x, pos.y)
            node.zIndex = 100 * (30 - blockPos.y) + (100 - blockPos.x)
        }
    }


}
