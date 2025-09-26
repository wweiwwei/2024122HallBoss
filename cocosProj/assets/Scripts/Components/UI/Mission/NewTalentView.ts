import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import MissionManager from "../../../DataManager/MissionManager";
import NodePoolManager from "../../../DataManager/NodePoolManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import TalentEffectManager from "../../../DataManager/TalentEffectManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ArrayTool from "../../../Utils/ArrayTool";
import { MissionTbl } from "../../../tblDataManager/MissionTbl";
import { NewTalentEffectTbl } from "../../../tblDataManager/NewTalentEffectTbl";
import MissionIcon from "./MissionIcon";
import NewTalentListItem from "./NewTalentListItem";
import TalentListItem from "./TalentListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewTalentView extends BaseComp {

    @property(cc.Node)
    MainContentNode: cc.Node = null;

    @property(cc.Prefab)
    MissionIconPrefab: cc.Prefab = null;

    @property(cc.Graphics)
    treeLineGraphic: cc.Graphics = null;

    @property(cc.Node)
    IconContent: cc.Node = null;

    @property(cc.Node)
    scrollNode: cc.Node = null

    @property(cc.Label)
    remainTicket: cc.Label = null

    private currentTreeDepth: number;
    private currentTreeNode: Map<number, cc.Node[]>;
    private nameInited: Set<number> = new Set();
    private missionTree: Map<number, NewTalentEffectTbl[]>;

    @CLICKLOCK(0.2)
    omRefreshBtn() {
        TalentEffectManager.s_instance.RefreshTalent()
    }

    start() {
        this.DrawLine()
        this.initTree()
        this.currentTreeNode = new Map();
        this.refTree()

        this.scrollNode.on("scrolling", this.refTree, this);
    }

    @message(EventName.RefreshTaltentItem2)
    initRoot() {
        this.DrawLine()
        this.initTree()
        this.refTree()
    }

    initTree() {
        this.missionTree = TalentEffectManager.s_instance.getTalentTreeMap();
        let tbls: NewTalentEffectTbl[] = Object.values(GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl())

        let grid = 0
        let currentTreeRow = 0
        let maxTreeRow = (tbls[tbls.length - 1].Grid[0])
        for (let index = 0; index < tbls.length; index++) {
            const tbl: NewTalentEffectTbl = tbls[index];
            if (grid == tbl.Grid[0])
                continue

            let isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(tbl.id)

            if (!isUpdate) {
                const tbl2: NewTalentEffectTbl = tbls[index - 1];
                if (tbl2) {
                    grid = tbl2.Grid[0]
                    currentTreeRow = grid - 1
                }
                else {
                    grid = tbl.Grid[0]
                    currentTreeRow = grid - 1
                }
                break
            }
        }

        this.MainContentNode.height = maxTreeRow * GameDef.talentTree.height + GameDef.talentTree.bottom;

        this.MainContentNode.y = currentTreeRow * GameDef.talentTree.height + 440;
    }

    onHide() {
        const pool = NodePoolManager.s_instance.getTalentIconNodePool();
        this.currentTreeNode.forEach((nodeList) => {
            nodeList.forEach((node) => {
                pool.put(node);
            });
        });
    }

    drawColor(preId) {
        let isUpdate = TalentEffectManager.s_instance.getTalentDataByIsUpdate(preId)
        let color = new cc.Color()
        if (isUpdate) {
            color.fromHEX("#FFB43A")
            this.treeLineGraphic.strokeColor = color
        }
        else {
            color.fromHEX("#694628")
            this.treeLineGraphic.strokeColor = color
        }
    }

    @message(EventName.RefreshTaltentItem)
    DrawLine() {
        this.treeLineGraphic.clear()
        const tbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl()
        );

        tbls.forEach((Currenttbl: NewTalentEffectTbl, index: number) => {
            const thisRow = Currenttbl.Grid[0];
            const thiscol = Currenttbl.Grid[1];
            Currenttbl.Pre.forEach((preId) => {
                if (preId) {
                    const Pretbl = GameDataManager.s_instance
                        .getConfigPool()
                        .getNewTalentEffectTblById(preId);

                    if (!Pretbl) {
                        console.error("can not find" + preId);
                        return;
                    }

                    const row = Pretbl.Grid[0];
                    const col = Pretbl.Grid[1];
                    const currentY =
                        -GameDef.talentTree.height * (thisRow - 1) -
                        GameDef.talentTree.top;
                    const currentX = GameDef.talentTree.width * (thiscol - 3);
                    this.treeLineGraphic.lineWidth = 20;
                    this.treeLineGraphic.moveTo(currentX, currentY);
                    const yOffset =
                        currentY - (row - thisRow) * GameDef.talentTree.height;
                    const xOffset =
                        currentX + (col - thiscol) * GameDef.talentTree.width;
                    const distance = Math.round(thisRow - row);
                    if (distance === 0) {
                        this.drawColor(Currenttbl.Pre[0])
                        this.treeLineGraphic.lineTo(xOffset, yOffset);
                    } else {
                        this.drawColor(preId)
                        const middleY =
                            ((2 * distance - 1) / (2 * distance)) *
                            GameDef.talentTree.height +
                            currentY -
                            20;
                        const r = 20;
                        if (thiscol === col) {
                            this.treeLineGraphic.lineTo(currentX, middleY);
                            this.treeLineGraphic.lineTo(xOffset, middleY);
                            this.treeLineGraphic.lineTo(xOffset, yOffset);
                        } else if (thiscol > col) {
                            // this.drawColor()
                            // 前置在左边
                            this.treeLineGraphic.lineTo(currentX, middleY - r);
                            this.treeLineGraphic.arc(
                                currentX - r,
                                middleY - r,
                                r,
                                0,
                                0.5 * Math.PI,
                                true
                            );
                            this.treeLineGraphic.lineTo(xOffset + r, middleY);
                            this.treeLineGraphic.arc(
                                xOffset + r,
                                middleY + r,
                                r,
                                -0.5 * Math.PI,
                                -1 * Math.PI,
                                false
                            );
                            this.treeLineGraphic.lineTo(xOffset, yOffset);
                        } else if (thiscol < col) {
                            // 前置在右边
                            this.treeLineGraphic.lineTo(currentX, middleY - r);
                            this.treeLineGraphic.arc(
                                currentX + r,
                                middleY - r,
                                r,
                                Math.PI,
                                0.5 * Math.PI,
                                false
                            );
                            this.treeLineGraphic.lineTo(xOffset - r, middleY);
                            this.treeLineGraphic.arc(
                                xOffset - r,
                                middleY + r,
                                r,
                                -0.5 * Math.PI,
                                0,
                                true
                            );
                            this.treeLineGraphic.lineTo(xOffset, yOffset);
                        }
                        // this.treeLineGraphic.stroke();
                    }
                    this.treeLineGraphic.stroke();
                }
            });
        });
    }

    // @message(EventName.RefreshTaltentItem3)
    refTree() {
        Dispatcher.dispatchEvent(EventName.ShowUpdateTaltentNode, [null, null, false])
        Dispatcher.dispatchEvent(EventName.TaltentDetailedInfo)
        const y = this.MainContentNode.y;
        const depth = Math.round((y - 800) / GameDef.talentTree.height);
        if (this.currentTreeDepth === depth) return;
        this.currentTreeDepth = depth;
        const pool = NodePoolManager.s_instance.getTalentIconNodePool();
        // 回收视区外节点
        this.currentTreeNode.forEach((nodeList, deep) => {
            if (deep < depth || deep > depth + 6) {
                nodeList.forEach((node) => {
                    // node.getComponent(MissionIcon).RemoveAndCollect();
                    pool.put(node);
                });
                this.currentTreeNode.delete(deep);
            }
        });
        // console.log("depth =", depth)
        // 添加视区内节点
        for (let i = depth; i < depth + 7; i++) {
            const refNodeList: cc.Node[] = [];
            // console.log("test- i=", i)
            if (!this.currentTreeNode.get(i)) {
                const list = [];
                const Tbls = this.missionTree.get(i);
                // console.log("tbl =", Tbls)
                if (Tbls) {
                    Tbls.forEach((tbl) => {
                        let node: cc.Node;
                        node = pool.get();
                        if (!node) {
                            // console.log("missionIcon nodePool need expand");
                            node = cc.instantiate(this.MissionIconPrefab);
                        }
                        node.name = tbl.id.toString();
                        this.IconContent.addChild(node);
                        // console.log("node=", node)
                        node.getComponent(NewTalentListItem).init(tbl.id);

                        this.nameInited.add(tbl.id);
                        list.push(node);
                        refNodeList.push(node);
                    });
                    this.currentTreeNode.set(i, list);
                }
            }
            refNodeList.forEach((node) => (node.active = true));
        }
    }


}
