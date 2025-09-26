import MissionManager from "../../../DataManager/MissionManager";
import { CLICKLOCK } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Mission/MissionLevelName')
export default class MissionLevelName extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    levelName: cc.Label = null;

    @property(cc.Node) nameBgNode: cc.Node = null;

    init(lv: number) {
        const lvTbl = MissionManager.s_instance.getMissionLvTbl(lv);
        this.levelName.string = lvTbl.LevelName;
        Loader.loadLvIconImg(lvTbl.Icon, (img: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = img;
            }
        })

        cc.tween(this.nameBgNode)
            .to(0.25, { x: - this.nameBgNode.width })
            .call(() => {
                this.nameBgNode.opacity = 0;
            })
            .start()
    }

    /**
     * 点击
     */
    @CLICKLOCK(0.5)
    onClick() {
        if (this.nameBgNode.x == 0) {
            cc.tween(this.nameBgNode)
                .to(0.25, { x: - this.nameBgNode.width })
                .call(() => {
                    this.nameBgNode.opacity = 0;
                })
                .start()
        } else {
            cc.tween(this.nameBgNode)
                .call(() => {
                    this.nameBgNode.opacity = 255;
                })
                .to(0.25, { x: 0 })
                .start()
        }
    }
}
