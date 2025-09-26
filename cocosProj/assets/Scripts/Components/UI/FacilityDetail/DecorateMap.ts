import FacilityManager from "../../../DataManager/FacilityManager";
import ManorManager from "../../../DataManager/ManorManager";
import Decorate from "./Decorate";
import FacilityDecorationTemplate from "./FacilityDecorationTemplate";


const { ccclass, property } = cc._decorator;

@ccclass
export default class DecorateMap extends cc.Component {

    @property(cc.Prefab) buildEffect: cc.Prefab = null;
    @property(cc.Prefab) decoratePrefab: cc.Prefab = null;

    buildingMap: Map<number, cc.Node> = new Map();
    private facilityid: number = -1;
    private decorateCtx: Decorate = null;
    init(fid: number, ctx: Decorate): void {
        this.facilityid = fid
        this.decorateCtx = ctx
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        let map: { [id: number]: { x: number, y: number } } = {}
        Object.keys(ador.adornments).forEach((key) => {
            map[Number(key)] = { x: ador.adornments[Number(key)][0], y: ador.adornments[Number(key)][1] }
        })

        Object.keys(map).map(x => Number(x)).forEach(adormentUid => {//目前全是花
            let data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
            // const tbl = GTable.getManorMakeFormulaTblById(data.id)
            const node = cc.instantiate(this.decoratePrefab)
            node.getComponent(FacilityDecorationTemplate).init(data.uniqueId)
            node.parent = this.node
            this.buildingMap.set(data.uniqueId, node)
            this.syncPos(data.uniqueId)
        })
    }

    /** 删除节点 */
    removeNode(uid: number) {
        const node = this.buildingMap.get(uid)
        this.buildingMap.delete(uid)
        if (node) node.destroy()
    }

    /** 获取一个建筑节点 */
    getNode(uid: number): cc.Node {
        return this.buildingMap.get(uid)
    }

    /** 设置一个建筑节点 */
    setNode(uid: number, blockPos: [number, number], node?: cc.Node, showBuildAnim = false) {
        let nd = node
        if (!nd) {
            nd = cc.instantiate(this.decoratePrefab)
            nd.getComponent(FacilityDecorationTemplate).init(uid)
        }
        nd.parent = this.node
        this.buildingMap.set(uid, nd)
        // 校正位置
        this.syncPos(uid)
    }
    changeNodePos(uid: number, blockPos: [number, number], node: cc.Node, showBuildAnim = false) {

    }
    /**归还节点 */
    returnNode(uid: number, node: cc.Node) {
        node.parent = this.node
        this.buildingMap.set(uid, node)//这行多余?
        // 校正位置
        this.syncPos(uid)
    }
    /** 校正节点的位置 */
    private syncPos(adormentUid: number) {
        const node = this.buildingMap.get(adormentUid)
        let ador = FacilityManager.s_instance.getfacilityAdormentById(this.facilityid)
        let pos = ador.adornments[adormentUid]
        let data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
        let tbl = GTable.getManorMakeFormulaTblById(data.id)//该装饰占用格子数
        let centerPos = this.decorateCtx.blockPosToCenterPos(pos, [tbl.area[0], tbl.area[1]])
        node.setPosition(centerPos)
    }
}
