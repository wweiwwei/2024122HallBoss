import PlayerManager from "../../../DataManager/PlayerManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import DiamondItem from "./DiamondItem";
import FreeDiamondItem from "./FreeDiamondItem";
import FreeDiamondItem2 from "./FreeDiamondItem2";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ChargeDiamondItem extends BaseComp {
    @property(cc.Prefab)
    DiamondItemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    FreeDiamondItemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    FreeDiamondItemPrefab2: cc.Prefab = null;

    @property([cc.Node])
    itemList: cc.Node[] = []

    init(index: number[]) {
        const diamondChargeTbls = PlayerManager.s_instance.getDiamondChargeTbl().filter(tbl => tbl.Type === 2);
        for (let i = 0; i < 3; i++) {
            this.itemList[i].removeAllChildren();
            // if (index[i] < 2) {
            //     if (index[i] == 0) {
            //         let item = cc.instantiate(this.FreeDiamondItemPrefab);
            //         item.getComponent(FreeDiamondItem).init();
            //         item.setPosition(cc.v2(0, -76));
            //         this.itemList[i].addChild(item);
            //     } else {
            //         let item = cc.instantiate(this.FreeDiamondItemPrefab2);
            //         item.getComponent(FreeDiamondItem2).init();
            //         item.setPosition(cc.v2(0, -76));
            //         this.itemList[i].addChild(item);
            //     }
            // } else 
            {
                const tbl = diamondChargeTbls[index[i]];
                if (tbl) {
                    let item = cc.instantiate(this.DiamondItemPrefab);
                    item.getComponent(DiamondItem).init(index[i]);
                    item.setPosition(cc.v2(0, -76));
                    this.itemList[i].addChild(item);
                }
            }
        }
    }
}

