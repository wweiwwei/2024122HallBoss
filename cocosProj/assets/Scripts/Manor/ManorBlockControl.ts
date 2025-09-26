import GameDef from "../../Scripts/Config/GameDef";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import BuildBlock from "./BuildBlock";

const { ccclass, property } = cc._decorator;

// 建造网格
@ccclass
export default class ManorBlockControl extends cc.Component {

    @property(cc.Prefab)
    block: cc.Prefab = null

    @property(cc.Node)
    backLayer: cc.Node = null

    @property(cc.Node)
    frontLayer: cc.Node = null

    private frontBlockMatrix: BuildBlock[][] = []
    private backBlockMatrix: BuildBlock[][] = []

    init(): void {
        this.backLayer.width = GameDef.ManorBlock.horizontal * GameDef.ManorBlock.width
        this.backLayer.height = GameDef.ManorBlock.vertical * GameDef.ManorBlock.height
        this.frontLayer.width = GameDef.ManorBlock.horizontal * GameDef.ManorBlock.width
        this.frontLayer.height = GameDef.ManorBlock.vertical * GameDef.ManorBlock.height
        for (let i = 0; i < GameDef.ManorBlock.vertical; i++) {
            this.frontBlockMatrix.push([])
            for (let j = 0; j < GameDef.ManorBlock.horizontal; j++) {
                const node = cc.instantiate(this.block)
                this.frontBlockMatrix[i].push(node.getComponent(BuildBlock))
                this.frontLayer.addChild(node)
            }
            this.backBlockMatrix.push([])
            for (let j = 0; j < GameDef.ManorBlock.horizontal; j++) {
                const node = cc.instantiate(this.block)
                this.backBlockMatrix[i].push(node.getComponent(BuildBlock))
                this.backLayer.addChild(node)
            }
        }
        this.frontBlockMatrix.reverse()
        this.backBlockMatrix.reverse()
    }

    hideBlock() {
        this.backLayer.active = false
        this.frontLayer.active = false
    }

    showBlock() {
        this.backLayer.active = true
        this.frontLayer.active = true
    }

    /** 
     * @param tempNodePos 节点的本地坐标，不需要转成格子坐标 
     * @param id 节点的id
     */
    syncColor(tempNodePos: { x: number, y: number }, id: number) {
        this.clearColor()
        const map = ManorManager.s_instance.mapMatrix
        const tbl = GTable.getPlantUnlockTblById(id)
        const width = tbl.area[0]
        const height = tbl.area[1]
        const centerPos = ManorManager.s_instance.gamePosToBlockPos(tempNodePos)
        const leftBottomPos = ManorManager.s_instance.centerToLeftBottom(id, centerPos)
        for (let y = leftBottomPos.y; y < leftBottomPos.y + height; y++) {
            for (let x = leftBottomPos.x; x < leftBottomPos.x + width; x++) {
                if (!map[y]) continue
                if (!map[y][x]) continue
                const mapId = map[y][x]
                if (mapId === -1 || mapId === id) {
                    this.backBlockMatrix[y][x].setColor("hide")
                    this.frontBlockMatrix[y][x].setColor(1)
                } else {
                    this.backBlockMatrix[y][x].setColor("hide")
                    this.frontBlockMatrix[y][x].setColor(2)
                }
            }
        }
    }

    /** 重置颜色 */
    clearColor() {
        this.frontBlockMatrix.forEach(r => r.forEach(b => b.setColor("hide")))
        this.backBlockMatrix.forEach(r => r.forEach(b => b.setColor(0)))
    }



}
