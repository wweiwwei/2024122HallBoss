import EventName from "../../../Scripts/Config/EventName";
import AncientTreeManager from "../../../Scripts/DataManager/AncientTree/AncientTreeManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import Loader from "../../../Scripts/Utils/Loader";


const { ccclass, property } = cc._decorator;

@ccclass
export default class AncientTreeBubble extends BaseComp {

    @property(cc.Sprite)
    imgSp: cc.Sprite = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

    private key: string

    init(key: string) {
        // this.scheduleOnce(() => {
        //     cc.tween(this.node)
        //         .repeatForever(cc.tween(this.node)
        //             .by(1, { y: 100 })
        //             .by(1, { y: -100 }))
        //         .start()
        // }, ProbabilityTool.getRandomInt(1, 10) / 10)
        this.key = key;
        const data = AncientTreeManager.s_instance.getAfkRewards()[this.key];
        Loader.loadCommonImgWithPromise(data.item.id).then(img => {
            this.imgSp.spriteFrame = img;
        })
        this.refresh();
    }

    @message(EventName.AncientTreeRefreshAfkReward)
    refresh() {
        const data = AncientTreeManager.s_instance.getAfkRewards()[this.key];
        if (!data) {
            this.node.destroy();
            return;
        }
        this.countLabel.string = data.item.count.toString();
    }

    @CLICKLOCK(0.1, false)
    handleClick() {
        AncientTreeManager.s_instance.obtainAfkReward(this.key);
    }
}
