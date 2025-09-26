import KnapsackManager from "../../DataManager/KnapsackManager";
import Loader from "../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ReplaceHeadFrameItem extends cc.Component {
    @property(cc.Node) chooseNode: cc.Node = null;  // 选择
    @property(cc.Node) unlockNode: cc.Node = null;  // 解锁
    @property(cc.Sprite) iconSp: cc.Sprite = null; // 头像

    public id: number = 0;
    public cb: Function;
    init(id: number, chooseId: number, cb: Function) {
        this.id = id;
        this.cb = cb
        Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        })
        this.unlockNode.active = KnapsackManager.s_instance.getGoodsById(id) < 1;
        this.chooseNode.active = id === chooseId
    }

    chooseHandle() {
        if (this.cb) {
            this.cb(this.id)
        }
    }
}
