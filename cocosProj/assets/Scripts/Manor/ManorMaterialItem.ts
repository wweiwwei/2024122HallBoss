import EventName from "../../Scripts/Config/EventName";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorMaterialItem extends cc.Component {
    @property(cc.Label) numLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;

    init(iconPath: string) {
        Loader.loadRes("Manor/Textures/Icon/plant/" + iconPath, cc.SpriteFrame, (res) => {
            if (res) this.iconSp.spriteFrame = res;
        });
    }

    setNum(i: number) {
        this.numLabel.string = "No." + (i < 10 ? ("0" + i).toString() : i.toString())
    }

    onDestroyHandle(): void {
        Dispatcher.dispatchEvent(EventName.DestroyManorMaterialItem, [this]);
    }

}
