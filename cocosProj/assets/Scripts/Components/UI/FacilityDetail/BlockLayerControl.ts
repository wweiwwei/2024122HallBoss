
import BuildBlock from "../../../Manor/BuildBlock";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

let config = {
    layer: {
        height: 400,
        length: 900,
    },
    gird: {
        height: 50,
        length: 50,
    }
}
@ccclass
export default class BlockLayerControl extends BaseComp {
    @property(cc.Prefab) buildBlockPrefab: cc.Prefab = null
    @property(cc.Node) backLayer: cc.Node = null
    @property(cc.Node) frontLayer: cc.Node = null

    private backBlockMatrix: BuildBlock[][] = [];
    private frontBlockMatrix: BuildBlock[][] = [];
    initOnLoad() {
        [[this.backBlockMatrix, this.backLayer], [this.frontBlockMatrix, this.frontLayer]].forEach((item) => {
            let BlockMatrix = item[0] as BuildBlock[][]
            let BlockLayer = item[1] as cc.Node
            for (let i = 0; i < (config.layer.length / config.gird.length); i++) {
                for (let j = 0; j < config.layer.height * 2 / config.gird.height + 1; j++) {
                    if (!BlockMatrix[i]) {
                        BlockMatrix[i] = []
                    }
                    let nd = cc.instantiate(this.buildBlockPrefab)
                    nd.parent = BlockLayer
                    nd.position = cc.v2(i * config.gird.length + 25, j * config.gird.height + 25)
                    if (j === 8) {
                        nd.active = false;
                    }
                    BlockMatrix[i][j] = nd.getComponent(BuildBlock)
                }
            }
        })
        this.clearColor()
    }
    refItems() {
    }
    init() {

    }
    hideBlock() {
        this.backLayer.active = false
        this.frontLayer.active = false
    }
    showBlock() {
        this.backLayer.active = true
        this.frontLayer.active = true
    }
    syncColor(tempNodePos: { x: number, y: number }, id: number) {

    }
    syncColorEx(blockPos: [number, number], area: [number, number], adormentUid: number, conflictcheck_cb: Function) {
        this.clearColor()
        for (let i = 0; i < area[0]; i++) {
            for (let j = 0; j < area[1]; j++) {
                let blockX = i + blockPos[0]
                let blockY = j + blockPos[1]
                if (!this.backBlockMatrix[blockX]) continue;
                if (!this.backBlockMatrix[blockX][blockY]) continue;
                if (conflictcheck_cb(adormentUid, [blockX, blockY])) {
                    this.frontBlockMatrix[blockX][blockY].setColor(2)
                } else {
                    this.frontBlockMatrix[blockX][blockY].setColor(1)
                }
            }
        }
    }
    clearColor() {
        this.backBlockMatrix.forEach(r => r.forEach(b => b.setColor(0)))
        this.frontBlockMatrix.forEach(r => r.forEach(b => b.setColor('hide')))
    }
}