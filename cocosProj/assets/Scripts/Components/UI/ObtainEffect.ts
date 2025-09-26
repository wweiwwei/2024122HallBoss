import GameDataManager from "../../DataManager/GameDataManager";
import ToastHelper from "../../Helper/ToastHelper";
import BezierHelper from "../../Utils/BezierHelper";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";

const { ccclass, property } = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class ObtainEffect extends cc.Component {
    @property([cc.SpriteFrame])
    rewardSprs: cc.SpriteFrame[] = [];

    init(originWorldPos: cc.Vec2, type: number, count?: number, finalWorldPososition?: cc.Vec2, cb?: Function) {
        // type，0是金币，1是钻石，2是奖杯，此外为物品ID
        let originPos = this.node.convertToNodeSpaceAR(originWorldPos);
        let sprFrame = this.rewardSprs[type];
        let finalNode: string;
        let finalWorldPos: cc.Vec2;
        let name: string;
        if (finalWorldPososition) {
            finalWorldPos = finalWorldPososition;
        } else {
            switch (type) {
                case 0:
                    finalNode = "Canvas/MainUI/Top/Coin/icon";
                    name = MultilingualAllCode.GameDef.Coin;
                    break;
                case 1:
                    finalNode = "Canvas/MainUI/Top/Diamond/icon";
                    name = MultilingualAllCode.GameDef.Diamond;
                    break;
                case 2:
                    finalNode = "Canvas/MainUI/Top/Level/IconMargin/IconMargin/throphy";
                    name = MultilingualAllCode.GameDef.Trophy;
                    break;
                default:
                    finalNode = "Canvas/MainUI/Left/content/Knapsack";
                    break;
            }
            finalWorldPos = cc.find(finalNode).convertToWorldSpaceAR(cc.v2());
        }
        let finalPos = this.node.convertToNodeSpaceAR(finalWorldPos);

        let node = new cc.Node();
        let spr = node.addComponent(cc.Sprite);
        if (type < 10) {
            spr.spriteFrame = sprFrame;
        } else {
            const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(type);
            name = tbl.Name;
            Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
                spr.spriteFrame = img;
                // spr.node.scale = 100 / img.getRect().height;
            })
        }
        node.parent = this.node;

        let comp = node.addComponent(FlyComp);
        let midPos = cc.v2(originPos.x + 5 * 50 + (originWorldPos.x < finalWorldPos.x ? -175 : 175),
            originPos.y - Math.random() * 300 + (originWorldPos.y < finalWorldPos.y ? -400 : 400));
        comp.init(originPos, midPos, finalPos);
        if (!finalWorldPososition) {
            this.scheduleOnce(() => {
                const destinationNode = cc.find(finalNode);
                cc.tween(destinationNode)
                    .to(0.2, { scale: 1.2 })
                    .to(0.2, { scale: 1 })
                    .start();
            }, 0.95)
        }

        this.scheduleOnce(() => {
            if (cb) {
                cb();
            }
            let name = "";
            if (type === 0) {
                name = MultilingualAllCode.GameDef.Coin;
            } else if (type === 1) {
                name = MultilingualAllCode.GameDef.Diamond;
            } else if (type === 2) {
                name = MultilingualAllCode.GameDef.Trophy;
            } else {
                const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(type);
                name = tbl.Name;
            }
            if (count > 0) {
                ToastHelper.showToast(`${name}+${numToString.s_instance.getNumString(count)}`, finalWorldPos);
            }

            // NodePoolManager.s_instance.ObtainEffectNodePool.put(this.node);
            this.node.destroy();
        }, 1.02);
    }

}

class FlyComp extends cc.Component {
    private p0: cc.Vec2;
    private p1: cc.Vec2;
    private p2: cc.Vec2;
    private totalTime: number = 1;
    private timer: number = 0;

    init(p0, p1, p2) {
        this.p0 = p0;
        this.p1 = p1;
        this.p2 = p2;
        this.timer = 0;
    }

    update(dt) {
        this.timer += dt;
        if (this.timer > 1) this.timer = 1;
        this.node.setPosition(BezierHelper.bezierCurve(this.p0, this.p1, this.p2, this.timer * this.timer / this.totalTime));
    }
}